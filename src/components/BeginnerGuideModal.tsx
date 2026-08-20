import React, { useState } from "react";
import {
  X,
  Sparkles,
  Volume2,
  Play,
  ArrowRight,
  ArrowLeft,
  Shield,
  Layers,
  Cpu,
  Compass,
  Lock,
  Bot,
  CheckCircle2,
} from "lucide-react";
import { voiceService } from "../utils/voiceService";

interface BeginnerGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenCopilotChat: () => void;
  isSpeaking: boolean;
}

export const BeginnerGuideModal: React.FC<BeginnerGuideModalProps> = ({
  isOpen,
  onClose,
  onOpenCopilotChat,
  isSpeaking,
}) => {
  const [currentStep, setCurrentStep] = useState(0);

  if (!isOpen) return null;

  const steps = [
    {
      title: "1. Payload Ingestion & Feature Capture",
      tagline: "What happens the moment you click 'Buy' or 'Send Money'",
      icon: <Layers className="w-6 h-6 text-indigo-600" />,
      description:
        "When a transaction occurs, Sentinel instantly reads key signals without slowing down checkout: the amount, the store type, the geographic distance from your customary login city, how many purchases were attempted in the last few minutes, and your device fingerprint.",
      plainAnalogy:
        "💡 Simple Analogy: Like a security guard at a building entrance checking your ID card, luggage size, and whether you just walked through another door 3,000 miles away.",
      voiceText:
        "First, Sentinel gathers key payment signals in milliseconds, such as purchase amount, location distance, and device trust, without slowing down your checkout experience.",
    },
    {
      title: "2. Velocity & Impossible Travel Check",
      tagline: "Spotting automated bots and impossible physical jumps",
      icon: <Compass className="w-6 h-6 text-rose-600" />,
      description:
        "If a user logs in from San Francisco and attempts 9 transactions in 3 minutes from Lagos or Eastern Europe, no human can fly that fast. Sentinel calculates the physical travel speed and flags high-frequency bursts as automated bot scripts.",
      plainAnalogy:
        "💡 Simple Analogy: If someone is seen buying coffee in New York, and 10 minutes later buying gold in Tokyo, physics proves it cannot be the same person.",
      voiceText:
        "Next, Sentinel checks physics and speed. If an account is used across continents in minutes or attempts rapid repeat charges, it is flagged as bot activity.",
    },
    {
      title: "3. Explainable Risk Attribution (XAI)",
      tagline: "Exact math points instead of a mystery black box",
      icon: <Cpu className="w-6 h-6 text-amber-600" />,
      description:
        "Instead of giving a mysterious 'Yes' or 'No', Sentinel assigns transparent points: Baseline starts at 5 pts. +28 pts for the 3,400km jump, +24 pts for 9 rapid attempts, +22 pts for an emulated bot browser, +12 pts for crypto, totaling 92 / 100.",
      plainAnalogy:
        "💡 Simple Analogy: Like an exam where you see exactly which questions earned or lost points, so everyone knows why the grade was given.",
      voiceText:
        "Sentinel uses Explainable AI to assign exact points for each risk factor, so you always know why a score went up or down.",
    },
    {
      title: "4. Adaptive Decision Routing",
      tagline: "ALLOW, FLAG for 2FA, or BLOCK",
      icon: <Lock className="w-6 h-6 text-emerald-600" />,
      description:
        "Scores 0–34 are ALLOWED instantly with zero friction. Scores 35–69 trigger a 2-factor text message (FLAG_2FA) to keep you safe. Scores 70–100 are automatically BLOCKED to prevent fund drain.",
      plainAnalogy:
        "💡 Simple Analogy: Green light for normal spending, Yellow light for extra verification, Red light to stop thieves cold.",
      voiceText:
        "Finally, Sentinel makes the call: green light for safe purchases, two factor verification for mild anomalies, and immediate block for serious fraud attempts.",
    },
    {
      title: "5. Empathetic AI Voice Copilot",
      tagline: "Plain-English guidance for everyone",
      icon: <Bot className="w-6 h-6 text-purple-600" />,
      description:
        "You don't need a degree in cybersecurity! The Sentinel Copilot explains everything in crystal-clear voice or text, helps you appeal decisions, and answers any questions you have in plain conversational English.",
      plainAnalogy:
        "💡 Simple Analogy: Having a friendly fintech expert sitting right next to you, explaining complex security data in simple everyday words.",
      voiceText:
        "Our built-in AI Copilot is always ready to translate complex fraud telemetry into reassuring, plain-English voice and text guidance.",
    },
  ];

  const step = steps[currentStep];

  const handleSpeakStep = () => {
    if (isSpeaking) {
      voiceService.stop();
    } else {
      voiceService.speak(step.voiceText);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xs animate-in fade-in duration-200 font-mono">
      <div className="bg-[#0A0A0C] w-full max-w-2xl rounded shadow-2xl border border-[#1A1A1A] overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="px-5 py-3.5 bg-[#0F0F12] text-white flex items-center justify-between border-b border-[#1A1A1A]">
          <div className="flex items-center space-x-2.5">
            <div className="w-7 h-7 rounded bg-[#141418] border border-[#222222] flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-red-500" />
            </div>
            <div>
              <h2 className="text-xs sm:text-sm font-bold uppercase tracking-wider">How Sentinel Works: Primer</h2>
              <p className="text-[10px] text-gray-500">STEP-BY-STEP FORENSICS EXPLAINER</p>
            </div>
          </div>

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

        {/* Stepper Progress Indicator */}
        <div className="px-5 py-2.5 bg-[#050505] border-b border-[#1A1A1A] flex items-center justify-between">
          <div className="flex items-center space-x-1.5 sm:space-x-2">
            {steps.map((_, idx) => (
              <button
                key={idx}
                onClick={() => {
                  voiceService.stop();
                  setCurrentStep(idx);
                }}
                className={`h-1.5 rounded transition-all ${
                  idx === currentStep
                    ? "w-8 bg-red-500"
                    : idx < currentStep
                    ? "w-4 bg-emerald-500"
                    : "w-4 bg-[#222222]"
                }`}
                title={`Step ${idx + 1}`}
              />
            ))}
          </div>

          <span className="text-[10px] font-bold text-gray-400 uppercase">
            STEP {currentStep + 1} OF {steps.length}
          </span>
        </div>

        {/* Content Body */}
        <div className="p-5 overflow-y-auto space-y-4 bg-[#0A0A0C]">
          <div className="flex items-start space-x-3">
            <div className="w-10 h-10 rounded bg-[#0F0F12] border border-[#222222] flex items-center justify-center shrink-0">
              {step.icon}
            </div>
            <div>
              <h3 className="text-sm font-bold text-white uppercase">{step.title}</h3>
              <p className="text-[11px] font-bold text-red-400">{step.tagline}</p>
            </div>
          </div>

          <p className="text-xs text-gray-300 leading-relaxed font-sans sm:font-mono">{step.description}</p>

          <div className="p-3.5 rounded bg-[#0F0F12] border border-[#222222] text-[11px] text-orange-300/90 font-medium leading-relaxed">
            {step.plainAnalogy}
          </div>

          {/* Voice Narration Option */}
          <div className="p-3 rounded bg-[#0F0F12] border border-[#222222] flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Volume2 className="w-4 h-4 text-emerald-400" />
              <span className="text-[11px] text-gray-300">Listen to audio narration for this step</span>
            </div>
            <button
              onClick={handleSpeakStep}
              className={`px-2.5 py-1 text-[10px] font-bold uppercase rounded text-white transition-all flex items-center space-x-1 ${
                isSpeaking ? "bg-red-600" : "bg-emerald-700 hover:bg-emerald-600"
              }`}
            >
              <Play className="w-2.5 h-2.5 fill-white" />
              <span>{isSpeaking ? "STOP" : "NARRATE"}</span>
            </button>
          </div>
        </div>

        {/* Footer Navigation */}
        <div className="px-5 py-3 bg-[#0F0F12] border-t border-[#1A1A1A] flex items-center justify-between">
          <button
            onClick={() => {
              voiceService.stop();
              setCurrentStep(Math.max(0, currentStep - 1));
            }}
            disabled={currentStep === 0}
            className="inline-flex items-center space-x-1 px-3 py-1.5 rounded border border-[#222222] bg-[#0A0A0C] text-gray-300 text-[11px] font-bold uppercase hover:text-white hover:bg-[#1A1A1A] disabled:opacity-30 disabled:pointer-events-none"
          >
            <ArrowLeft className="w-3 h-3" />
            <span>Prev</span>
          </button>

          <div className="flex items-center space-x-2">
            {currentStep === steps.length - 1 ? (
              <button
                onClick={() => {
                  voiceService.stop();
                  onClose();
                  onOpenCopilotChat();
                }}
                className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded bg-red-600 hover:bg-red-700 text-white text-[11px] font-bold uppercase tracking-wider"
              >
                <Bot className="w-3.5 h-3.5" />
                <span>Open Copilot Chat</span>
              </button>
            ) : (
              <button
                onClick={() => {
                  voiceService.stop();
                  setCurrentStep(Math.min(steps.length - 1, currentStep + 1));
                }}
                className="inline-flex items-center space-x-1 px-3 py-1.5 rounded bg-[#1A1A1A] hover:bg-[#252525] border border-[#333] text-white text-[11px] font-bold uppercase tracking-wider"
              >
                <span>Next</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
