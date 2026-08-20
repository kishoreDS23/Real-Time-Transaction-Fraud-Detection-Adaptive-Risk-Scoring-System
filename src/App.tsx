import React, { useState, useEffect } from "react";
import { Header } from "./components/Header";
import { EvaluationHero } from "./components/EvaluationHero";
import { FactorAttributionChart } from "./components/FactorAttributionChart";
import { SandboxEvaluator } from "./components/SandboxEvaluator";
import { LiveTransactionFeed } from "./components/LiveTransactionFeed";
import { BeginnerGuideModal } from "./components/BeginnerGuideModal";
import { CopilotChatDrawer } from "./components/CopilotChatDrawer";
import { RulesConfigModal } from "./components/RulesConfigModal";
import { VoiceSettingsModal } from "./components/VoiceSettingsModal";
import { SecurityAlertModal } from "./components/SecurityAlertModal";
import { TransactionPayload, EvaluationResult, RuleThresholds, SecurityAlert } from "./types/fraud";
import { evaluateTransactionLocally, DEFAULT_RULES, PRESET_TRANSACTIONS } from "./utils/scoringEngine";
import { voiceService } from "./utils/voiceService";
import { Sparkles, Bot, Shield, HelpCircle, Activity, ArrowRight, ShieldAlert, CheckCircle2, X } from "lucide-react";

export default function App() {
  // Primary target from prompt: TX-849201
  const [currentPayload, setCurrentPayload] = useState<TransactionPayload>(PRESET_TRANSACTIONS[0]);
  const [rules, setRules] = useState<RuleThresholds>(DEFAULT_RULES);
  const [evaluation, setEvaluation] = useState<EvaluationResult>(() =>
    evaluateTransactionLocally(PRESET_TRANSACTIONS[0], DEFAULT_RULES)
  );
  const [isEvaluating, setIsEvaluating] = useState<boolean>(false);

  // Navigation & Modals
  const [activeTab, setActiveTab] = useState<"evaluator" | "sandbox" | "stream" | "forensics">("evaluator");
  const [isChatOpen, setIsChatOpen] = useState<boolean>(false);
  const [isGuideOpen, setIsGuideOpen] = useState<boolean>(false);
  const [isRulesOpen, setIsRulesOpen] = useState<boolean>(false);
  const [isVoiceSettingsOpen, setIsVoiceSettingsOpen] = useState<boolean>(false);
  const [isAlertModalOpen, setIsAlertModalOpen] = useState<boolean>(false);
  const [sentAlertsHistory, setSentAlertsHistory] = useState<SecurityAlert[]>([]);
  const [alertToast, setAlertToast] = useState<{ id: string; message: string; recipient: string } | null>(null);

  // Audio State
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const [useGeminiTTS, setUseGeminiTTS] = useState<boolean>(false);

  // Listen to speech state changes
  useEffect(() => {
    const unsubscribe = voiceService.subscribe((speaking) => {
      setIsSpeaking(speaking);
    });
    return () => unsubscribe();
  }, []);

  // Run evaluation (calls server /api/evaluate with fallback to local rule engine)
  const runEvaluation = async (payloadToEvaluate: TransactionPayload = currentPayload) => {
    setIsEvaluating(true);
    try {
      const res = await fetch("/api/evaluate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payloadToEvaluate),
      });

      if (res.ok) {
        const data = await res.json();
        setEvaluation(data);
      } else {
        throw new Error("Server evaluation failed, using deterministic engine");
      }
    } catch (err) {
      console.warn("Evaluation fallback:", err);
      const local = evaluateTransactionLocally(payloadToEvaluate, rules);
      setEvaluation(local);
    } finally {
      setIsEvaluating(false);
    }
  };

  const handleSelectFromFeed = (tx: TransactionPayload) => {
    setCurrentPayload(tx);
    const local = evaluateTransactionLocally(tx, rules);
    setEvaluation(local);
    setActiveTab("evaluator");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleAskCopilot = (prompt: string) => {
    setIsChatOpen(true);
  };

  const handleAlertSent = (alert: SecurityAlert) => {
    setSentAlertsHistory((prev) => [alert, ...prev]);
    setAlertToast({
      id: alert.incidentId,
      message: `Critical Incident ${alert.incidentId} Dispatched`,
      recipient: alert.recipientEmail,
    });
    setTimeout(() => {
      setAlertToast(null);
    }, 5000);
  };

  return (
    <div className="min-h-screen bg-[#050505] text-[#E0E0E0] font-sans flex flex-col selection:bg-red-950 selection:text-red-200">
      {/* Header */}
      <Header
        onOpenGuide={() => setIsGuideOpen(true)}
        onOpenRules={() => setIsRulesOpen(true)}
        onOpenVoiceSettings={() => setIsVoiceSettingsOpen(true)}
        onToggleChat={() => setIsChatOpen(!isChatOpen)}
        isChatOpen={isChatOpen}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-6 space-y-4">
        {/* Dispatched Notification Toast / Banner */}
        {alertToast && (
          <div className="p-3 rounded bg-red-950/80 border border-red-700 text-white flex items-center justify-between font-mono text-xs shadow-lg animate-in slide-in-from-top duration-300">
            <div className="flex items-center space-x-2.5">
              <ShieldAlert className="w-4 h-4 text-red-400 shrink-0 animate-pulse" />
              <div>
                <span className="font-bold text-red-200 uppercase">{alertToast.message}</span>
                <span className="text-gray-400 block text-[10px]">
                  Demo incident alert delivered to Security Manager ({alertToast.recipient})
                </span>
              </div>
            </div>
            <button
              onClick={() => setAlertToast(null)}
              className="p-1 text-gray-400 hover:text-white rounded hover:bg-red-900/40"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Beginner Welcome Banner in High Density Dark Terminal Style */}
        <div className="bg-[#0A0A0C] border border-[#1A1A1A] rounded p-3 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-md">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 rounded bg-gradient-to-br from-red-600 to-orange-500 flex items-center justify-center shrink-0">
              <Bot className="w-4 h-4 text-white" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h2 className="text-xs sm:text-sm font-bold text-white uppercase font-mono tracking-wider">
                  Adaptive Fraud Intelligence Terminal
                </h2>
                <span className="px-1.5 py-0.5 rounded bg-blue-950/40 border border-blue-800/40 text-blue-400 text-[9px] font-mono font-bold uppercase">
                  AI Forensics v4.2
                </span>
              </div>
              <p className="text-[11px] text-gray-400 font-sans mt-0.5">
                Translates sub-30ms raw telemetry and ML factor attributions into crystal-clear plain English and natural voice narration.
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2 shrink-0">
            <button
              onClick={() => setIsGuideOpen(true)}
              className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded bg-[#0F0F12] hover:bg-[#1A1A1A] text-gray-300 hover:text-white text-[11px] font-mono uppercase border border-[#222222] transition-colors"
            >
              <HelpCircle className="w-3.5 h-3.5 text-blue-400" />
              <span>How It Works</span>
            </button>
            <button
              onClick={() => setIsChatOpen(true)}
              className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded bg-gradient-to-r from-red-600 to-orange-500 hover:brightness-110 text-white text-[11px] font-mono font-bold uppercase shadow-sm shadow-red-900/20 transition-all"
            >
              <Sparkles className="w-3.5 h-3.5 text-white" />
              <span>Launch Copilot</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>
        </div>

        {/* Tab Views */}
        {activeTab === "evaluator" && (
          <div className="space-y-4">
            <EvaluationHero
              evaluation={evaluation}
              payload={currentPayload}
              onReEvaluate={() => runEvaluation(currentPayload)}
              isEvaluating={isEvaluating}
              onAskCopilot={handleAskCopilot}
              isSpeaking={isSpeaking}
              useGeminiTTS={useGeminiTTS}
              onOpenAlertModal={() => setIsAlertModalOpen(true)}
            />

            <FactorAttributionChart evaluation={evaluation} payload={currentPayload} />
          </div>
        )}

        {activeTab === "sandbox" && (
          <div className="space-y-4">
            <SandboxEvaluator
              payload={currentPayload}
              onChangePayload={(newPayload) => {
                setCurrentPayload(newPayload);
                const local = evaluateTransactionLocally(newPayload, rules);
                setEvaluation(local);
              }}
              onRunEvaluate={() => runEvaluation(currentPayload)}
              isEvaluating={isEvaluating}
            />

            <EvaluationHero
              evaluation={evaluation}
              payload={currentPayload}
              onReEvaluate={() => runEvaluation(currentPayload)}
              isEvaluating={isEvaluating}
              onAskCopilot={handleAskCopilot}
              isSpeaking={isSpeaking}
              useGeminiTTS={useGeminiTTS}
              onOpenAlertModal={() => setIsAlertModalOpen(true)}
            />
          </div>
        )}

        {activeTab === "stream" && (
          <div className="space-y-4">
            <LiveTransactionFeed
              onSelectTransaction={handleSelectFromFeed}
              selectedTxId={currentPayload.txId}
              onOpenAlertForTx={(tx, res) => {
                setCurrentPayload(tx);
                setEvaluation(res);
                setIsAlertModalOpen(true);
              }}
            />

            <EvaluationHero
              evaluation={evaluation}
              payload={currentPayload}
              onReEvaluate={() => runEvaluation(currentPayload)}
              isEvaluating={isEvaluating}
              onAskCopilot={handleAskCopilot}
              isSpeaking={isSpeaking}
              useGeminiTTS={useGeminiTTS}
              onOpenAlertModal={() => setIsAlertModalOpen(true)}
            />
          </div>
        )}

        {activeTab === "forensics" && (
          <div className="space-y-4">
            <FactorAttributionChart evaluation={evaluation} payload={currentPayload} />

            <EvaluationHero
              evaluation={evaluation}
              payload={currentPayload}
              onReEvaluate={() => runEvaluation(currentPayload)}
              isEvaluating={isEvaluating}
              onAskCopilot={handleAskCopilot}
              isSpeaking={isSpeaking}
              useGeminiTTS={useGeminiTTS}
              onOpenAlertModal={() => setIsAlertModalOpen(true)}
            />
          </div>
        )}
      </main>

      {/* Footer - High Density Style */}
      <footer className="bg-[#050505] border-t border-[#1A1A1A] py-3 text-[9px] font-mono text-gray-500 uppercase mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-2">
          <div className="flex items-center space-x-3">
            <Shield className="w-3.5 h-3.5 text-red-500" />
            <span className="font-bold text-gray-300">SENTINELAI GLOBAL RISK MANAGEMENT</span>
            <span>• PCI-DSS 4.0 COMPLIANT</span>
          </div>
          <div className="flex items-center space-x-4">
            <span>AES-256 ENCRYPTED</span>
            <span>SHA-512 VERIFIED</span>
            <span className="text-gray-400 font-bold">NODE_ID: AS-904-ALPHA</span>
            <button
              onClick={() => setIsGuideOpen(true)}
              className="text-blue-400 hover:text-blue-300 transition-colors"
            >
              [GUIDE]
            </button>
          </div>
        </div>
      </footer>

      {/* Floating AI Assistant Bot Launcher Button (Bottom Right) */}
      {!isChatOpen && (
        <button
          onClick={() => setIsChatOpen(true)}
          className="fixed bottom-5 right-5 z-40 flex items-center space-x-2 px-3.5 py-2.5 bg-[#0A0A0C] hover:bg-[#141418] text-white rounded border border-[#2A2A2A] shadow-xl transition-all hover:scale-105 group"
        >
          <div className="relative">
            <Bot className="w-4 h-4 text-orange-400" />
            <span className="w-2 h-2 rounded-full bg-emerald-400 absolute -top-1 -right-1 animate-pulse"></span>
          </div>
          <span className="text-xs font-mono font-bold uppercase tracking-wider">AI Copilot</span>
          <Sparkles className="w-3 h-3 text-red-400 group-hover:rotate-12 transition-transform" />
        </button>
      )}

      {/* Modals & Drawers */}
      <SecurityAlertModal
        isOpen={isAlertModalOpen}
        onClose={() => setIsAlertModalOpen(false)}
        evaluation={evaluation}
        payload={currentPayload}
        onAlertSent={handleAlertSent}
        sentAlertsHistory={sentAlertsHistory}
      />

      <CopilotChatDrawer
        isOpen={isChatOpen}
        onClose={() => setIsChatOpen(false)}
        currentEvaluation={evaluation}
        currentPayload={currentPayload}
        isSpeaking={isSpeaking}
      />

      <BeginnerGuideModal
        isOpen={isGuideOpen}
        onClose={() => setIsGuideOpen(false)}
        onOpenCopilotChat={() => setIsChatOpen(true)}
        isSpeaking={isSpeaking}
      />

      <RulesConfigModal
        isOpen={isRulesOpen}
        onClose={() => setIsRulesOpen(false)}
        rules={rules}
        onSaveRules={(newRules) => {
          setRules(newRules);
          const local = evaluateTransactionLocally(currentPayload, newRules);
          setEvaluation(local);
        }}
      />

      <VoiceSettingsModal
        isOpen={isVoiceSettingsOpen}
        onClose={() => setIsVoiceSettingsOpen(false)}
        useGeminiTTS={useGeminiTTS}
        setUseGeminiTTS={setUseGeminiTTS}
      />
    </div>
  );
}
