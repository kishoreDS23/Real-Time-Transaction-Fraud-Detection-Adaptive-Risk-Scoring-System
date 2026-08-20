import React, { useState, useRef, useEffect } from "react";
import {
  Bot,
  X,
  Send,
  Volume2,
  VolumeX,
  Sparkles,
  User,
  Shield,
  RotateCcw,
  MessageSquare,
  Play,
  HelpCircle,
} from "lucide-react";
import { ChatMessage, EvaluationResult, TransactionPayload } from "../types/fraud";
import { voiceService } from "../utils/voiceService";

interface CopilotChatDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  currentEvaluation: EvaluationResult;
  currentPayload: TransactionPayload;
  isSpeaking: boolean;
}

const DEFAULT_SUGGESTIONS = [
  "Why was this payment blocked?",
  "What is an 'emulated browser' in simple words?",
  "How does the geo-distance jump calculate?",
  "What should a legitimate user do if blocked?",
  "Explain 2FA step-up authentication",
];

export const CopilotChatDrawer: React.FC<CopilotChatDrawerProps> = ({
  isOpen,
  onClose,
  currentEvaluation,
  currentPayload,
  isSpeaking,
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome-1",
      sender: "copilot",
      text: `👋 Hello! I am **SentinelAI Risk Copilot**, your friendly fraud forensics guide.

I evaluated transaction **${currentEvaluation.txId}** (${currentPayload.merchantCategory}) with a Risk Score of **${currentEvaluation.riskScore} / 100** (**${currentEvaluation.decision}**).

Feel free to ask me anything in plain English — whether you're a fintech engineer or new to technology!`,
      voiceScript: "Hello! I am Sentinel Copilot. I'm here to explain your risk analytics and fraud scoring in clear, simple English.",
      timestamp: Date.now(),
      suggestedPrompts: DEFAULT_SUGGESTIONS,
    },
  ]);

  const [inputValue, setInputValue] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [autoSpeakReplies, setAutoSpeakReplies] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
    }
  }, [messages, isOpen]);

  if (!isOpen) return null;

  const handleSendMessage = async (textToSend?: string) => {
    const text = (textToSend || inputValue).trim();
    if (!text || isLoading) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: "user",
      text,
      timestamp: Date.now(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputValue("");
    setIsLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: text,
          conversationHistory: messages.map((m) => ({ role: m.sender === "user" ? "user" : "model", text: m.text })),
          currentTx: {
            ...currentPayload,
            riskScore: currentEvaluation.riskScore,
            decision: currentEvaluation.decision,
          },
        }),
      });

      let botReply = "";
      let botVoice = "";

      if (response.ok) {
        const data = await response.json();
        botReply = data.reply || "";
        botVoice = data.voiceScript || "";
      } else {
        throw new Error("Chat server error");
      }

      const copilotMsg: ChatMessage = {
        id: `copilot-${Date.now()}`,
        sender: "copilot",
        text: botReply,
        voiceScript: botVoice,
        timestamp: Date.now(),
        suggestedPrompts: [
          "How can I adjust the risk rules?",
          "Explain the difference between 2FA and Block",
          "What is velocity fraud?",
        ],
      };

      setMessages((prev) => [...prev, copilotMsg]);

      if (autoSpeakReplies && botVoice) {
        voiceService.speak(botVoice);
      }
    } catch (err) {
      console.warn("Chat fallback:", err);
      const fallbackMsg: ChatMessage = {
        id: `copilot-${Date.now()}`,
        sender: "copilot",
        text: `Transaction **${currentEvaluation.txId}** has a risk score of **${currentEvaluation.riskScore}/100**. The main reasons are the **${currentPayload.geoDistanceKm.toLocaleString()} km** location jump, **${currentPayload.velocityCount} rapid checkout attempts**, and an untrusted browser environment.`,
        voiceScript: `The transaction was flagged for unusual location jumps and rapid checkout attempts.`,
        timestamp: Date.now(),
      };
      setMessages((prev) => [...prev, fallbackMsg]);
      if (autoSpeakReplies) {
        voiceService.speak(fallbackMsg.voiceScript!);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleSpeakText = (script: string) => {
    if (isSpeaking) {
      voiceService.stop();
    } else {
      voiceService.speak(script);
    }
  };

  return (
    <div className="fixed inset-y-0 right-0 z-50 w-full sm:w-[480px] bg-[#0A0A0C] shadow-2xl border-l border-[#1A1A1A] flex flex-col font-mono animate-in slide-in-from-right duration-300 text-gray-200">
      {/* Header */}
      <div className="px-4 py-3 bg-[#0F0F12] text-white flex items-center justify-between border-b border-[#1A1A1A]">
        <div className="flex items-center space-x-2.5">
          <div className="w-7 h-7 rounded bg-[#141418] border border-[#222222] flex items-center justify-center">
            <Bot className="w-4 h-4 text-red-500" />
          </div>
          <div>
            <div className="flex items-center space-x-1.5">
              <h2 className="text-xs sm:text-sm font-bold uppercase tracking-wider">Sentinel Copilot</h2>
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
            </div>
            <p className="text-[10px] text-gray-500">VOICE & TEXT FORENSICS GUIDE</p>
          </div>
        </div>

        <div className="flex items-center space-x-1.5">
          <button
            onClick={() => setAutoSpeakReplies(!autoSpeakReplies)}
            className={`p-1.5 rounded text-xs transition-colors border ${
              autoSpeakReplies
                ? "bg-emerald-950/50 text-emerald-400 border-emerald-700/50"
                : "text-gray-500 hover:text-white border-[#222222] bg-[#0A0A0C]"
            }`}
            title={autoSpeakReplies ? "Auto-Voice Narration Enabled" : "Auto-Voice Narration Muted"}
          >
            {autoSpeakReplies ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
          </button>

          <button
            onClick={() => {
              voiceService.stop();
              onClose();
            }}
            className="p-1 text-gray-400 hover:text-white rounded hover:bg-[#1A1A1A] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Target Transaction Pill */}
      <div className="px-4 py-2 bg-[#050505] border-b border-[#1A1A1A] text-[11px] flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <span className="text-gray-500 uppercase">Target:</span>
          <span className="font-bold text-white">{currentEvaluation.txId}</span>
          <span
            className={`px-1.5 py-0.5 rounded text-[10px] font-bold border ${
              currentEvaluation.decision === "BLOCK"
                ? "bg-red-950/50 text-red-400 border-red-800/60"
                : currentEvaluation.decision === "FLAG_2FA"
                ? "bg-orange-950/50 text-orange-400 border-orange-800/60"
                : "bg-emerald-950/50 text-emerald-400 border-emerald-800/60"
            }`}
          >
            {currentEvaluation.decision} ({currentEvaluation.riskScore}/100)
          </span>
        </div>
      </div>

      {/* Messages List */}
      <div className="flex-1 p-4 overflow-y-auto space-y-3 bg-[#050505]">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex flex-col ${msg.sender === "user" ? "items-end" : "items-start"}`}
          >
            <div
              className={`max-w-[90%] rounded p-3 text-xs leading-relaxed ${
                msg.sender === "user"
                  ? "bg-red-600 text-white rounded-br-none"
                  : "bg-[#0A0A0C] text-gray-200 border border-[#1A1A1A] rounded-bl-none shadow-md"
              }`}
            >
              <div className="whitespace-pre-line font-sans sm:font-mono text-xs">{msg.text}</div>

              {/* Spoken Narration Button */}
              {msg.voiceScript && (
                <div className="mt-2.5 pt-2 border-t border-[#222222] flex items-center justify-between text-[10px]">
                  <span className="text-gray-500 italic">Voice script ready</span>
                  <button
                    onClick={() => handleSpeakText(msg.voiceScript!)}
                    className="inline-flex items-center space-x-1 px-2 py-0.5 rounded bg-[#141418] hover:bg-[#1F1F24] border border-[#333] text-gray-300 text-[10px] uppercase font-bold transition-colors"
                  >
                    <Play className="w-2.5 h-2.5 fill-gray-300" />
                    <span>Speak</span>
                  </button>
                </div>
              )}
            </div>

            {/* Suggested Prompts */}
            {msg.suggestedPrompts && (
              <div className="mt-2 flex flex-wrap gap-1 max-w-[92%]">
                {msg.suggestedPrompts.map((prompt, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleSendMessage(prompt)}
                    className="text-[10px] px-2 py-1 rounded bg-[#0F0F12] hover:bg-[#1A1A1A] text-gray-300 hover:text-white border border-[#222222] transition-colors text-left font-mono"
                  >
                    › {prompt}
                  </button>
                ))}
              </div>
            )}
          </div>
        ))}

        {isLoading && (
          <div className="flex items-center space-x-2 text-xs text-gray-400 bg-[#0A0A0C] p-2.5 rounded border border-[#1A1A1A] max-w-[70%]">
            <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse"></span>
            <span className="text-[11px]">COPILOT REASONING...</span>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input Form */}
      <div className="p-3 bg-[#0A0A0C] border-t border-[#1A1A1A]">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSendMessage();
          }}
          className="flex items-center space-x-2"
        >
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="Ask anything (e.g., 'Why was this blocked?')..."
            className="flex-1 px-3 py-2 text-xs rounded border border-[#222222] bg-[#0F0F12] focus:bg-[#141418] focus:outline-hidden focus:border-red-500 text-white placeholder-gray-600 font-sans sm:font-mono"
          />
          <button
            type="submit"
            disabled={!inputValue.trim() || isLoading}
            className="p-2 rounded bg-red-600 hover:bg-red-700 text-white disabled:opacity-40 disabled:pointer-events-none transition-colors"
          >
            <Send className="w-3.5 h-3.5" />
          </button>
        </form>
      </div>
    </div>
  );
};
