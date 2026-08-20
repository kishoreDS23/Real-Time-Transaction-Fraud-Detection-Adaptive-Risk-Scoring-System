import React, { useState, useEffect } from "react";
import { X, Volume2, Check, Sparkles, Sliders } from "lucide-react";
import { voiceService } from "../utils/voiceService";

interface VoiceSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  useGeminiTTS: boolean;
  setUseGeminiTTS: (val: boolean) => void;
}

export const VoiceSettingsModal: React.FC<VoiceSettingsModalProps> = ({
  isOpen,
  onClose,
  useGeminiTTS,
  setUseGeminiTTS,
}) => {
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [selectedVoice, setSelectedVoice] = useState<string>("");
  const [rate, setRate] = useState<number>(1.0);
  const [pitch, setPitch] = useState<number>(1.0);

  useEffect(() => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      const updateVoices = () => {
        const list = window.speechSynthesis.getVoices();
        setVoices(list);
        if (list.length > 0 && !selectedVoice) {
          const defaultEn = list.find((v) => v.lang.startsWith("en"));
          if (defaultEn) setSelectedVoice(defaultEn.name);
        }
      };

      updateVoices();
      window.speechSynthesis.onvoiceschanged = updateVoices;
    }
  }, []);

  if (!isOpen) return null;

  const handleTestVoice = () => {
    voiceService.speak("SentinelAI Risk Copilot is actively monitoring your payment stream with high-precision scoring.", {
      rate,
      pitch,
      voiceName: selectedVoice,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xs font-mono">
      <div className="bg-[#0A0A0C] w-full max-w-md rounded shadow-2xl border border-[#1A1A1A] overflow-hidden flex flex-col">
        <div className="px-5 py-3.5 bg-[#0F0F12] text-white flex items-center justify-between border-b border-[#1A1A1A]">
          <div className="flex items-center space-x-2.5">
            <Volume2 className="w-4 h-4 text-emerald-400" />
            <div>
              <h2 className="text-xs sm:text-sm font-bold uppercase tracking-wider">Voice & Speech Config</h2>
              <p className="text-[10px] text-gray-500">CONFIGURE TTS ENGINE & ACOUSTIC TIMBRE</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1 text-gray-400 hover:text-white rounded hover:bg-[#1A1A1A] transition-colors">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4 bg-[#0A0A0C]">
          {/* TTS Mode Selector */}
          <div className="p-3.5 rounded bg-[#0F0F12] border border-[#222222] space-y-2.5">
            <label className="text-[10px] font-bold uppercase tracking-wider text-gray-400 block">
              AUDIO GENERATION ENGINE
            </label>

            <div className="grid grid-cols-2 gap-2 text-xs">
              <button
                type="button"
                onClick={() => setUseGeminiTTS(false)}
                className={`p-2.5 rounded border text-left transition-all ${
                  !useGeminiTTS
                    ? "bg-emerald-950/40 border-emerald-700/60 text-emerald-300"
                    : "bg-[#0A0A0C] border-[#222222] text-gray-400 hover:text-white"
                }`}
              >
                <div className="font-bold text-[11px]">WEB SPEECH API</div>
                <div className="text-[9px] text-gray-500 mt-0.5">Zero-latency browser native audio</div>
              </button>

              <button
                type="button"
                onClick={() => setUseGeminiTTS(true)}
                className={`p-2.5 rounded border text-left transition-all ${
                  useGeminiTTS
                    ? "bg-red-950/40 border-red-700/60 text-red-300"
                    : "bg-[#0A0A0C] border-[#222222] text-gray-400 hover:text-white"
                }`}
              >
                <div className="font-bold text-[11px] flex items-center space-x-1">
                  <span>GEMINI FLASH TTS</span>
                  <Sparkles className="w-2.5 h-2.5 text-red-400" />
                </div>
                <div className="text-[9px] text-gray-500 mt-0.5">gemini-2.5-flash server audio</div>
              </button>
            </div>
          </div>

          {/* Browser Voice Picker */}
          {!useGeminiTTS && (
            <div className="space-y-3">
              <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">
                  Synthesized Voice Timbre
                </label>
                <select
                  value={selectedVoice}
                  onChange={(e) => setSelectedVoice(e.target.value)}
                  className="w-full px-2.5 py-1.5 text-xs rounded border border-[#222222] bg-[#0F0F12] text-white focus:outline-hidden focus:border-red-500"
                >
                  {voices.map((v, i) => (
                    <option key={i} value={v.name}>
                      {v.name} ({v.lang})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <div className="flex justify-between text-xs text-gray-300 mb-1">
                  <span className="text-[11px]">Playback Rate ({rate}x)</span>
                </div>
                <input
                  type="range"
                  min="0.75"
                  max="1.5"
                  step="0.05"
                  value={rate}
                  onChange={(e) => setRate(Number(e.target.value))}
                  className="w-full h-1.5 bg-[#1A1A1A] rounded appearance-none cursor-pointer accent-emerald-500"
                />
              </div>
            </div>
          )}

          {/* Test Voice Button */}
          <button
            type="button"
            onClick={handleTestVoice}
            className="w-full py-2 px-3 rounded bg-[#0F0F12] hover:bg-[#1A1A1A] border border-[#222222] text-gray-200 text-[11px] font-bold uppercase flex items-center justify-center space-x-1.5 transition-colors"
          >
            <Volume2 className="w-3.5 h-3.5 text-emerald-400" />
            <span>Sample Narration</span>
          </button>
        </div>

        <div className="px-5 py-3 bg-[#0F0F12] border-t border-[#1A1A1A] flex justify-end">
          <button
            onClick={onClose}
            className="px-3 py-1.5 rounded bg-red-600 hover:bg-red-700 text-white text-[11px] font-bold uppercase tracking-wider"
          >
            Confirm
          </button>
        </div>
      </div>
    </div>
  );
};
