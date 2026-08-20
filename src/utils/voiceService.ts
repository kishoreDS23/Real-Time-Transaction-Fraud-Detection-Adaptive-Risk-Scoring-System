// Voice narration utility supporting Web Speech API with fallback and Gemini TTS

export interface VoiceOptions {
  rate?: number;
  pitch?: number;
  voiceName?: string;
}

class VoiceService {
  private synth: SpeechSynthesis | null = null;
  private currentUtterance: SpeechSynthesisUtterance | null = null;
  private isSpeaking: boolean = false;
  private onStateChangeListeners: Array<(speaking: boolean) => void> = [];

  constructor() {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      this.synth = window.speechSynthesis;
    }
  }

  public subscribe(listener: (speaking: boolean) => void) {
    this.onStateChangeListeners.push(listener);
    return () => {
      this.onStateChangeListeners = this.onStateChangeListeners.filter((l) => l !== listener);
    };
  }

  private notify(speaking: boolean) {
    this.isSpeaking = speaking;
    this.onStateChangeListeners.forEach((l) => l(speaking));
  }

  public getAvailableVoices(): SpeechSynthesisVoice[] {
    if (!this.synth) return [];
    return this.synth.getVoices();
  }

  public stop() {
    if (this.synth) {
      this.synth.cancel();
    }
    this.notify(false);
  }

  public speak(text: string, options: VoiceOptions = {}) {
    if (!this.synth) {
      console.warn("Web Speech API is not supported in this browser.");
      return;
    }

    // Cancel any active speech
    this.stop();

    if (!text.trim()) return;

    // Clean markdown or unwanted quotes from voice text
    const cleanText = text.replace(/[*_#`>]/g, "").replace(/\[.*?\]/g, "").trim();

    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.rate = options.rate ?? 1.0;
    utterance.pitch = options.pitch ?? 1.0;

    const voices = this.synth.getVoices();
    if (options.voiceName) {
      const selected = voices.find((v) => v.name === options.voiceName);
      if (selected) utterance.voice = selected;
    } else {
      // Find high quality English voice (Google US English, Samantha, Daniel, Natural, etc.)
      const naturalVoice = voices.find(
        (v) =>
          v.lang.startsWith("en") &&
          (v.name.includes("Natural") ||
            v.name.includes("Google") ||
            v.name.includes("Samantha") ||
            v.name.includes("Daniel") ||
            v.name.includes("Premium"))
      ) || voices.find((v) => v.lang.startsWith("en"));
      if (naturalVoice) utterance.voice = naturalVoice;
    }

    utterance.onstart = () => this.notify(true);
    utterance.onend = () => this.notify(false);
    utterance.onerror = () => this.notify(false);

    this.currentUtterance = utterance;
    this.synth.speak(utterance);
  }

  public async speakWithGeminiTTS(text: string, voice: string = "Kore"): Promise<boolean> {
    try {
      this.notify(true);
      const res = await fetch("/api/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, voice }),
      });

      if (!res.ok) {
        throw new Error("Gemini TTS unavailable, falling back to Web Speech");
      }

      const data = await res.json();
      if (data.audioData) {
        // Play PCM 24kHz audio via Web Audio API
        const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
        const binary = atob(data.audioData);
        const bytes = new Uint8Array(binary.length);
        for (let i = 0; i < binary.length; i++) {
          bytes[i] = binary.charCodeAt(i);
        }

        const floatData = new Float32Array(bytes.length / 2);
        const dataView = new DataView(bytes.buffer);
        for (let i = 0; i < floatData.length; i++) {
          floatData[i] = dataView.getInt16(i * 2, true) / 32768.0;
        }

        const buffer = audioCtx.createBuffer(1, floatData.length, 24000);
        buffer.getChannelData(0).set(floatData);

        const source = audioCtx.createBufferSource();
        source.buffer = buffer;
        source.connect(audioCtx.destination);
        source.onended = () => {
          this.notify(false);
          audioCtx.close();
        };
        source.start(0);
        return true;
      }
      throw new Error("No audio payload");
    } catch (e) {
      console.warn("Gemini TTS fallback:", e);
      this.speak(text);
      return false;
    }
  }
}

export const voiceService = new VoiceService();
