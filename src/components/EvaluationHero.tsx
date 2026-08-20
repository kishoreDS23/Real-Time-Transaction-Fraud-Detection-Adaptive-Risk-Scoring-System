import React, { useState } from "react";
import {
  ShieldAlert,
  ShieldCheck,
  AlertTriangle,
  Volume2,
  VolumeX,
  Play,
  RotateCcw,
  Sparkles,
  Zap,
  Clock,
  MapPin,
  Smartphone,
  CreditCard,
  Layers,
  Copy,
  Check,
  Bot,
  ExternalLink,
  Info,
  Radio,
  Mail,
  Bell,
  Send,
} from "lucide-react";
import { EvaluationResult, TransactionPayload } from "../types/fraud";
import { voiceService } from "../utils/voiceService";

interface EvaluationHeroProps {
  evaluation: EvaluationResult;
  payload: TransactionPayload;
  onReEvaluate: () => void;
  isEvaluating: boolean;
  onAskCopilot: (prompt: string) => void;
  isSpeaking: boolean;
  useGeminiTTS: boolean;
  onOpenAlertModal?: () => void;
}

export const EvaluationHero: React.FC<EvaluationHeroProps> = ({
  evaluation,
  payload,
  onReEvaluate,
  isEvaluating,
  onAskCopilot,
  isSpeaking,
  useGeminiTTS,
  onOpenAlertModal,
}) => {
  const [copiedSection, setCopiedSection] = useState<string | null>(null);

  const getDecisionBadge = (decision: string) => {
    switch (decision) {
      case "BLOCK":
        return {
          bg: "bg-red-950/40 border-red-800/60 text-red-400",
          icon: <ShieldAlert className="w-5 h-5 text-red-500" />,
          pill: "bg-red-600 text-white",
          sub: "Intercepted High-Risk / Malicious Attempt",
          colorHex: "#EF4444",
          label: "CRITICAL THREAT",
        };
      case "FLAG_2FA":
        return {
          bg: "bg-orange-950/40 border-orange-800/60 text-orange-400",
          icon: <AlertTriangle className="w-5 h-5 text-orange-400" />,
          pill: "bg-orange-600 text-white",
          sub: "Step-Up Two-Factor Verification Required",
          colorHex: "#F59E0B",
          label: "CHALLENGE 2FA",
        };
      default:
        return {
          bg: "bg-emerald-950/40 border-emerald-800/60 text-emerald-400",
          icon: <ShieldCheck className="w-5 h-5 text-emerald-400" />,
          pill: "bg-emerald-600 text-white",
          sub: "Legitimate Verified Transaction",
          colorHex: "#10B981",
          label: "VERIFIED CLEAR",
        };
    }
  };

  const decisionMeta = getDecisionBadge(evaluation.decision);

  const handleSpeakVoiceScript = () => {
    if (isSpeaking) {
      voiceService.stop();
    } else {
      if (useGeminiTTS) {
        voiceService.speakWithGeminiTTS(evaluation.voiceScript);
      } else {
        voiceService.speak(evaluation.voiceScript);
      }
    }
  };

  const handleCopy = (text: string, sectionKey: string) => {
    navigator.clipboard.writeText(text);
    setCopiedSection(sectionKey);
    setTimeout(() => setCopiedSection(null), 2000);
  };

  const fullReportText = `### 1. RAW ANALYTICS & DECISION (FINTECH TELEMETRY)
- Transaction ID: ${evaluation.txId}
- Risk Score: ${evaluation.riskScore} / 100
- Final Decision: ${evaluation.decision}
- Latency Overhead: ${evaluation.latencyOverhead}
- Top Contributing Factors (XAI):
${evaluation.topFactors.map((f) => `  * ${f.factor} (+${f.scoreDelta} pts)`).join("\n")}

### 2. COPILOT PLAIN-LANGUAGE EXPLANATION
${evaluation.copilotExplanation}

### 3. VOICE SCRIPT (FOR WEB SPEECH TTS)
> "${evaluation.voiceScript}"`;

  // Circular gauge calculations
  const strokeDashoffset = 380 - (380 * evaluation.riskScore) / 100;

  return (
    <div className="space-y-4">
      {/* High Density Radial Radar Centerpiece */}
      <div className="bg-[#0A0A0C] rounded border border-[#1A1A1A] p-4 sm:p-5 relative overflow-hidden shadow-lg">
        {/* Subtle grid background accent */}
        <div className="absolute inset-0 bg-[radial-gradient(#222222_1px,transparent_1px)] [background-size:16px_16px] opacity-25 pointer-events-none"></div>

        {/* Top Ingestion Header */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-4 border-b border-[#1A1A1A] relative z-10">
          <div className="flex items-start sm:items-center space-x-3">
            <div
              className={`w-10 h-10 rounded flex items-center justify-center border shrink-0 ${
                evaluation.decision === "BLOCK"
                  ? "bg-red-950/40 border-red-800/60 text-red-500"
                  : evaluation.decision === "FLAG_2FA"
                  ? "bg-orange-950/40 border-orange-800/60 text-orange-400"
                  : "bg-emerald-950/40 border-emerald-800/60 text-emerald-400"
              }`}
            >
              {decisionMeta.icon}
            </div>

            <div>
              <div className="flex flex-wrap items-center gap-1.5 font-mono text-[10px] text-gray-400 uppercase">
                <span className="text-gray-500">TARGET_TX:</span>
                <span className="font-bold text-white px-1.5 py-0.5 rounded bg-[#141418] border border-[#2A2A2A]">
                  {evaluation.txId}
                </span>
                <span>•</span>
                <span>ACCOUNT: {payload.userId}</span>
              </div>
              <div className="flex items-baseline space-x-2 mt-0.5">
                <h1 className="text-xl sm:text-2xl font-black font-mono text-white tracking-tight">
                  ${payload.amount.toLocaleString("en-US", { minimumFractionDigits: 2 })} {payload.currency}
                </h1>
                <span className="text-xs text-gray-400 font-mono">
                  ({payload.merchantCategory})
                </span>
              </div>
            </div>
          </div>

          {/* Action Bar */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="px-2.5 py-1 rounded bg-[#0F0F12] border border-[#222222] text-right font-mono">
              <div className="flex items-center space-x-1 text-[10px] text-gray-500 uppercase">
                <Zap className="w-3 h-3 text-orange-400" />
                <span>LATENCY</span>
              </div>
              <p className="text-xs font-bold text-white">{evaluation.latencyOverhead}</p>
            </div>

            {evaluation.decision === "BLOCK" && (
              <button
                onClick={onOpenAlertModal}
                className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded bg-red-600 hover:bg-red-700 text-white text-[11px] font-mono font-bold uppercase transition-all shadow-md shadow-red-950/60 animate-pulse border border-red-500"
                title="Dispatch simulated incident email alert to Security Manager"
              >
                <ShieldAlert className="w-3.5 h-3.5" />
                <span>SEND ALERT</span>
              </button>
            )}

            <button
              onClick={onReEvaluate}
              disabled={isEvaluating}
              className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded bg-white text-black hover:bg-gray-200 text-[11px] font-mono font-bold uppercase transition-all disabled:opacity-50"
            >
              <RotateCcw className={`w-3.5 h-3.5 ${isEvaluating ? "animate-spin" : ""}`} />
              <span>{isEvaluating ? "SCORING..." : "RE-SCORE"}</span>
            </button>

            <button
              onClick={() => handleCopy(fullReportText, "full")}
              className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded bg-[#0F0F12] hover:bg-[#1A1A1A] border border-[#222222] text-gray-300 hover:text-white text-[11px] font-mono uppercase transition-colors"
              title="Copy formatted 3-section output"
            >
              {copiedSection === "full" ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-gray-400" />}
              <span>{copiedSection === "full" ? "COPIED" : "COPY REPORT"}</span>
            </button>
          </div>
        </div>

        {/* High Density Radial Score & Metrics Grid */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 pt-4 relative z-10">
          {/* Circular Radial Gauge */}
          <div className="md:col-span-5 p-4 rounded bg-[#0F0F12] border border-[#222222] flex flex-col items-center justify-center text-center relative">
            <div className="flex items-center justify-between w-full mb-1">
              <span className="text-[10px] font-mono font-bold text-gray-500 uppercase tracking-wider">
                ADAPTIVE RISK RADAR
              </span>
              <span className="text-[10px] font-mono text-gray-500">SCALE 0–100</span>
            </div>

            <div className="relative w-36 h-36 my-2 flex items-center justify-center">
              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 140 140">
                {/* Background track */}
                <circle
                  cx="70"
                  cy="70"
                  r="60"
                  stroke="#1A1A1A"
                  strokeWidth="8"
                  fill="transparent"
                />
                {/* Progress arc */}
                <circle
                  cx="70"
                  cy="70"
                  r="60"
                  stroke={decisionMeta.colorHex}
                  strokeWidth="8"
                  fill="transparent"
                  strokeDasharray="380"
                  strokeDashoffset={strokeDashoffset}
                  strokeLinecap="round"
                  className="transition-all duration-700 ease-out"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-4xl font-black font-mono tracking-tighter text-white">
                  {evaluation.riskScore}
                </span>
                <span className="text-[10px] font-mono text-gray-500 uppercase">/ 100</span>
              </div>
            </div>

            <div className="w-full flex items-center justify-between px-2 pt-2 border-t border-[#1A1A1A]">
              <span className="text-[10px] font-mono text-gray-400 uppercase">CLASSIFICATION:</span>
              <span
                className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded uppercase ${
                  evaluation.decision === "BLOCK"
                    ? "bg-red-950/60 text-red-400 border border-red-800/60"
                    : evaluation.decision === "FLAG_2FA"
                    ? "bg-orange-950/60 text-orange-400 border border-orange-800/60"
                    : "bg-emerald-950/60 text-emerald-400 border border-emerald-800/60"
                }`}
              >
                {decisionMeta.label}
              </span>
            </div>
          </div>

          {/* Telemetry Metrics & Decision Detail */}
          <div className="md:col-span-7 flex flex-col justify-between space-y-3">
            {/* System Action Banner */}
            <div className={`p-3.5 rounded border ${decisionMeta.bg}`}>
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-gray-400">
                  SYSTEM ACTION DECISION
                </span>
                <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded uppercase ${decisionMeta.pill}`}>
                  {evaluation.decision}
                </span>
              </div>
              <p className="text-sm font-bold text-white mt-1.5">{decisionMeta.sub}</p>
              <p className="text-xs text-gray-300 mt-0.5 font-sans">
                {evaluation.decision === "BLOCK"
                  ? "Automatic settlement hold placed. Inbound payload quarantined and security team notified."
                  : evaluation.decision === "FLAG_2FA"
                  ? "Step-up OTP authentication challenge dispatched to verified user device."
                  : "Zero-friction instant authorization verified via baseline behavioral heuristics."}
              </p>

              {evaluation.decision === "BLOCK" && (
                <div className="mt-3 pt-2.5 border-t border-red-900/50 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center space-x-1.5 text-[11px] text-red-300 font-mono">
                    <Bell className="w-3.5 h-3.5 text-red-400 animate-bounce shrink-0" />
                    <span>CRITICAL INCIDENT ALERT PENDING DISPATCH</span>
                  </div>
                  <button
                    onClick={onOpenAlertModal}
                    className="inline-flex items-center justify-center space-x-1.5 px-3 py-1.5 rounded bg-red-600 hover:bg-red-500 text-white text-[10px] font-mono font-bold uppercase tracking-wider transition-colors shadow-xs"
                  >
                    <Mail className="w-3 h-3" />
                    <span>Send Security Manager Email Alert</span>
                  </button>
                </div>
              )}
            </div>

            {/* Sub-grid of Telemetry Confidence & Threat Pattern */}
            <div className="grid grid-cols-2 gap-2 font-mono">
              <div className="p-2.5 rounded bg-[#0F0F12] border border-[#222222]">
                <span className="text-[9px] text-gray-500 block uppercase">CONFIDENCE</span>
                <span className="text-sm font-bold text-white">
                  {evaluation.telemetry.confidenceScore}
                </span>
                <span className="text-[9px] text-emerald-400 block mt-0.5">HIGH PRECISION</span>
              </div>

              <div className="p-2.5 rounded bg-[#0F0F12] border border-[#222222]">
                <span className="text-[9px] text-gray-500 block uppercase">ENGINE RUNTIME</span>
                <span className="text-xs font-bold text-white truncate block">
                  {evaluation.telemetry.mlModelVersion}
                </span>
                <span className="text-[9px] text-gray-400 block mt-0.5">HYBRID LOCAL+GEMINI</span>
              </div>
            </div>

            {/* Quick Voice Play Trigger in Hero Header */}
            <div className="p-2.5 rounded bg-[#0F0F12] border border-[#222222] flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Volume2 className="w-3.5 h-3.5 text-orange-400" />
                <span className="text-xs text-gray-300 font-serif italic truncate max-w-[260px] sm:max-w-md">
                  "{evaluation.voiceScript}"
                </span>
              </div>
              <button
                onClick={handleSpeakVoiceScript}
                className="shrink-0 ml-2 px-2.5 py-1 rounded bg-white text-black hover:bg-gray-200 text-[10px] font-mono font-bold uppercase transition-all"
              >
                {isSpeaking ? "STOP" : "PLAY TTS"}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 3 STRICT OUTPUT SECTIONS ACCORDING TO FORMATTING DIRECTIVE */}

      {/* SECTION 1: RAW ANALYTICS & DECISION (FINTECH TELEMETRY) */}
      <div className="bg-[#0A0A0C] rounded border border-[#1A1A1A] overflow-hidden shadow-md">
        <div className="px-4 py-2.5 bg-[#0F0F12] border-b border-[#1A1A1A] flex items-center justify-between text-white font-mono">
          <div className="flex items-center space-x-2">
            <Layers className="w-3.5 h-3.5 text-red-500" />
            <h2 className="text-xs font-bold tracking-wide uppercase">
              1. RAW ANALYTICS & DECISION (FINTECH TELEMETRY)
            </h2>
          </div>
          <button
            onClick={() =>
              handleCopy(
                `- Transaction ID: ${evaluation.txId}\n- Risk Score: ${evaluation.riskScore} / 100\n- Final Decision: ${evaluation.decision}\n- Latency Overhead: ${evaluation.latencyOverhead}\n- Top Contributing Factors (XAI):\n${evaluation.topFactors.map((f) => `  * ${f.factor} (+${f.scoreDelta} pts)`).join("\n")}`,
                "sec1"
              )
            }
            className="text-[10px] text-gray-400 hover:text-white flex items-center space-x-1 uppercase"
          >
            {copiedSection === "sec1" ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
            <span>{copiedSection === "sec1" ? "Copied" : "Copy"}</span>
          </button>
        </div>

        <div className="p-4 space-y-3 font-mono text-xs text-gray-300">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pb-3 border-b border-[#1A1A1A]">
            <div className="p-2 rounded bg-[#0F0F12] border border-[#222222]">
              <span className="text-gray-500 block text-[10px]">TX_ID:</span>
              <span className="font-bold text-white">{evaluation.txId}</span>
            </div>
            <div className="p-2 rounded bg-[#0F0F12] border border-[#222222]">
              <span className="text-gray-500 block text-[10px]">RISK_SCORE:</span>
              <span
                className={`font-bold ${
                  evaluation.riskScore >= 70
                    ? "text-red-400"
                    : evaluation.riskScore >= 35
                    ? "text-orange-400"
                    : "text-emerald-400"
                }`}
              >
                {evaluation.riskScore} / 100
              </span>
            </div>
            <div className="p-2 rounded bg-[#0F0F12] border border-[#222222]">
              <span className="text-gray-500 block text-[10px]">FINAL_DECISION:</span>
              <span
                className={`font-bold px-1.5 py-0.5 rounded text-[10px] ${
                  evaluation.decision === "BLOCK"
                    ? "bg-red-950 text-red-300"
                    : evaluation.decision === "FLAG_2FA"
                    ? "bg-orange-950 text-orange-300"
                    : "bg-emerald-950 text-emerald-300"
                }`}
              >
                {evaluation.decision}
              </span>
            </div>
            <div className="p-2 rounded bg-[#0F0F12] border border-[#222222]">
              <span className="text-gray-500 block text-[10px]">LATENCY_OVERHEAD:</span>
              <span className="font-bold text-white">{evaluation.latencyOverhead}</span>
            </div>
          </div>

          {/* Top Contributing Factors (XAI) */}
          <div>
            <span className="text-gray-400 font-bold block mb-2 text-[11px] uppercase tracking-wider">
              Top Contributing Factors (Explainable AI - XAI):
            </span>
            <div className="space-y-1.5">
              {evaluation.topFactors.map((factor, idx) => (
                <div
                  key={idx}
                  className="flex items-start justify-between p-2.5 rounded bg-[#0F0F12] border border-[#222222] font-sans"
                >
                  <div className="space-y-0.5">
                    <div className="flex items-center space-x-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-red-500"></span>
                      <span className="text-xs font-semibold text-white">{factor.factor}</span>
                    </div>
                    <p className="text-[11px] text-gray-400 pl-3.5">{factor.description}</p>
                  </div>
                  <span className="ml-2 shrink-0 font-mono text-[11px] font-bold px-1.5 py-0.5 rounded bg-red-950/40 text-red-400 border border-red-800/40">
                    +{factor.scoreDelta} pts
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* SECTION 2: COPILOT PLAIN-LANGUAGE EXPLANATION */}
      <div className="bg-[#0A0A0C] rounded border border-[#1A1A1A] overflow-hidden shadow-md">
        <div className="px-4 py-2.5 bg-[#0F0F12] border-b border-[#1A1A1A] flex items-center justify-between text-white font-mono">
          <div className="flex items-center space-x-2">
            <Sparkles className="w-3.5 h-3.5 text-blue-400" />
            <h2 className="text-xs font-bold tracking-wide uppercase">
              2. COPILOT PLAIN-LANGUAGE EXPLANATION
            </h2>
          </div>
          <button
            onClick={() => onAskCopilot("Can you explain this risk in even simpler terms?")}
            className="text-[10px] text-blue-300 hover:text-white flex items-center space-x-1 uppercase font-mono"
          >
            <Bot className="w-3 h-3" />
            <span>Ask Copilot</span>
          </button>
        </div>

        <div className="p-4 space-y-3">
          <div className="p-3.5 rounded bg-blue-950/20 border border-blue-900/40 text-blue-200 text-xs sm:text-sm leading-relaxed font-sans">
            <p>{evaluation.copilotExplanation}</p>
          </div>

          {evaluation.threatSummary && (
            <div className="flex items-center space-x-2 text-xs font-mono">
              <span className="text-gray-400 uppercase">FORENSIC_THREAT_PATTERN:</span>
              <span className="px-2 py-0.5 rounded bg-[#141418] text-white border border-[#2A2A2A]">
                {evaluation.threatSummary}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* SECTION 3: VOICE SCRIPT (FOR WEB SPEECH TTS) */}
      <div className="bg-[#0A0A0C] rounded border border-[#1A1A1A] overflow-hidden shadow-md">
        <div className="px-4 py-2.5 bg-[#0F0F12] border-b border-[#1A1A1A] flex items-center justify-between text-white font-mono">
          <div className="flex items-center space-x-2">
            <Volume2 className="w-3.5 h-3.5 text-emerald-400" />
            <h2 className="text-xs font-bold tracking-wide uppercase">
              3. VOICE SCRIPT (FOR WEB SPEECH TTS)
            </h2>
          </div>
          <span className="text-[10px] text-gray-500 font-mono">Under 30 words • Natural speech</span>
        </div>

        <div className="p-4 space-y-3">
          <blockquote className="p-3.5 rounded bg-[#0F0F12] border-l-2 border-emerald-500 text-gray-200 text-xs sm:text-sm italic font-serif leading-relaxed">
            "{evaluation.voiceScript}"
          </blockquote>

          {/* Interactive Voice Player Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1 font-mono">
            <div className="flex items-center space-x-2">
              <button
                onClick={handleSpeakVoiceScript}
                className={`inline-flex items-center space-x-1.5 px-3 py-1.5 rounded font-bold text-xs uppercase transition-all ${
                  isSpeaking
                    ? "bg-red-600 hover:bg-red-700 text-white animate-pulse"
                    : "bg-white text-black hover:bg-gray-200"
                }`}
              >
                {isSpeaking ? (
                  <>
                    <VolumeX className="w-3.5 h-3.5" />
                    <span>Stop Narration</span>
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5 fill-black" />
                    <span>Play Voice Script</span>
                  </>
                )}
              </button>

              {isSpeaking && (
                <div className="flex items-center space-x-1 pl-2">
                  <span className="w-1 h-3 bg-emerald-400 rounded-full animate-bounce"></span>
                  <span className="w-1 h-4 bg-emerald-400 rounded-full animate-bounce [animation-delay:0.1s]"></span>
                  <span className="w-1 h-3 bg-emerald-400 rounded-full animate-bounce [animation-delay:0.2s]"></span>
                  <span className="text-[10px] font-bold text-emerald-400 ml-1">AUDIO_STREAM_ACTIVE</span>
                </div>
              )}
            </div>

            <div className="text-[10px] text-gray-500">
              ENGINE: {useGeminiTTS ? "GEMINI TTS" : "WEB SPEECH SYNTHESIS"}
            </div>
          </div>
        </div>
      </div>

      {/* Raw Payload Inspector Accordion */}
      <div className="bg-[#0A0A0C] rounded border border-[#1A1A1A] p-3 text-xs font-mono">
        <div className="flex items-center justify-between text-gray-400 font-semibold mb-2">
          <span className="flex items-center space-x-1.5">
            <Info className="w-3.5 h-3.5 text-gray-500" />
            <span className="uppercase text-[10px]">RAW INBOUND TRANSACTION PAYLOAD</span>
          </span>
          <span className="text-gray-500 text-[10px]">{payload.txId}</span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          <div className="p-2 rounded bg-[#0F0F12] border border-[#222222]">
            <span className="text-gray-500 block text-[9px]">GEO DISTANCE</span>
            <span className="font-bold text-white">{payload.geoDistanceKm.toLocaleString()} km</span>
          </div>
          <div className="p-2 rounded bg-[#0F0F12] border border-[#222222]">
            <span className="text-gray-500 block text-[9px]">VELOCITY BURST</span>
            <span className="font-bold text-white">{payload.velocityCount} tx / {payload.velocityWindowMinutes}m</span>
          </div>
          <div className="p-2 rounded bg-[#0F0F12] border border-[#222222]">
            <span className="text-gray-500 block text-[9px]">DEVICE TRUST</span>
            <span className="font-bold text-white">{payload.deviceFingerprintScore} / 100</span>
          </div>
          <div className="p-2 rounded bg-[#0F0F12] border border-[#222222]">
            <span className="text-gray-500 block text-[9px]">ENVIRONMENT</span>
            <span className="font-bold text-white truncate block">{payload.deviceType}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

