import React, { useState } from "react";
import { Shield, ShieldAlert, Volume2, HelpCircle, Sliders, Download, Bot, Sparkles, Activity, CheckCircle2 } from "lucide-react";
import { exportProjectAsZip, downloadBlob } from "../utils/exportZip";

interface HeaderProps {
  onOpenGuide: () => void;
  onOpenRules: () => void;
  onOpenVoiceSettings: () => void;
  onToggleChat: () => void;
  isChatOpen: boolean;
  activeTab: "evaluator" | "sandbox" | "stream" | "forensics";
  setActiveTab: (tab: "evaluator" | "sandbox" | "stream" | "forensics") => void;
}

export const Header: React.FC<HeaderProps> = ({
  onOpenGuide,
  onOpenRules,
  onOpenVoiceSettings,
  onToggleChat,
  isChatOpen,
  activeTab,
  setActiveTab,
}) => {
  const [isExporting, setIsExporting] = useState(false);
  const [exportSuccess, setExportSuccess] = useState(false);

  const handleDownloadZip = async () => {
    try {
      setIsExporting(true);
      const blob = await exportProjectAsZip();
      downloadBlob(blob, "sentinelai-risk-copilot.zip");
      setExportSuccess(true);
      setTimeout(() => setExportSuccess(false), 3000);
    } catch (err) {
      console.error("Export zip error:", err);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <header className="border-b border-[#1A1A1A] bg-[#0A0A0C] sticky top-0 z-30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-14 sm:h-16">
          {/* Logo & System Badge */}
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-gradient-to-br from-red-600 to-orange-500 rounded-md flex items-center justify-center shadow-lg shadow-red-900/20">
              <Shield className="w-4 h-4 text-white" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="text-sm font-bold tracking-tight text-white uppercase">
                  SentinelAI{" "}
                  <span className="text-red-500 underline decoration-red-900 underline-offset-4">
                    Risk Copilot
                  </span>
                </span>
                <span className="text-[9px] font-mono font-bold px-1.5 py-0.5 rounded bg-red-950/40 text-red-400 border border-red-800/40">
                  v4.2.0
                </span>
              </div>
              <p className="text-[10px] text-gray-500 font-mono uppercase tracking-wider hidden sm:block">
                Precision Fraud Intelligence System
              </p>
            </div>
          </div>

          {/* Navigation Tabs - High Density */}
          <nav className="hidden md:flex items-center space-x-1 p-1 bg-[#0F0F12] rounded border border-[#222222]">
            <button
              onClick={() => setActiveTab("evaluator")}
              className={`px-3 py-1 text-[11px] font-mono uppercase tracking-wider rounded transition-all ${
                activeTab === "evaluator"
                  ? "bg-[#1A1A1A] text-white border border-[#333333] font-bold shadow-xs"
                  : "text-gray-400 hover:text-white"
              }`}
            >
              Live Assessment
            </button>
            <button
              onClick={() => setActiveTab("sandbox")}
              className={`px-3 py-1 text-[11px] font-mono uppercase tracking-wider rounded transition-all ${
                activeTab === "sandbox"
                  ? "bg-[#1A1A1A] text-white border border-[#333333] font-bold shadow-xs"
                  : "text-gray-400 hover:text-white"
              }`}
            >
              Simulator & Presets
            </button>
            <button
              onClick={() => setActiveTab("stream")}
              className={`px-3 py-1 text-[11px] font-mono uppercase tracking-wider rounded transition-all ${
                activeTab === "stream"
                  ? "bg-[#1A1A1A] text-white border border-[#333333] font-bold shadow-xs"
                  : "text-gray-400 hover:text-white"
              }`}
            >
              Traffic Feed
            </button>
            <button
              onClick={() => setActiveTab("forensics")}
              className={`px-3 py-1 text-[11px] font-mono uppercase tracking-wider rounded transition-all ${
                activeTab === "forensics"
                  ? "bg-[#1A1A1A] text-white border border-[#333333] font-bold shadow-xs"
                  : "text-gray-400 hover:text-white"
              }`}
            >
              XAI Radar
            </button>
          </nav>

          {/* Action Tools */}
          <div className="flex items-center space-x-2">
            {/* System Status Telemetry */}
            <div className="hidden lg:flex items-center space-x-2 px-2.5 py-1 rounded bg-[#0F0F12] border border-[#222222]">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              <span className="text-[10px] font-mono text-gray-400">SYSTEM_LIVE: 99.98%</span>
            </div>

            {/* Guide Button for Beginners */}
            <button
              onClick={onOpenGuide}
              className="inline-flex items-center space-x-1.5 px-2.5 py-1.5 text-[11px] font-mono uppercase text-gray-300 hover:text-white bg-[#0F0F12] hover:bg-[#1A1A1A] border border-[#222222] rounded transition-colors"
              title="How Sentinel Works (Beginner Guide)"
            >
              <HelpCircle className="w-3.5 h-3.5 text-blue-400" />
              <span className="hidden sm:inline">Guide</span>
            </button>

            {/* Rule Config */}
            <button
              onClick={onOpenRules}
              className="p-1.5 text-gray-400 hover:text-white hover:bg-[#1A1A1A] bg-[#0F0F12] border border-[#222222] rounded transition-colors"
              title="Adaptive Threshold Rules"
            >
              <Sliders className="w-3.5 h-3.5" />
            </button>

            {/* Voice Settings */}
            <button
              onClick={onOpenVoiceSettings}
              className="p-1.5 text-gray-400 hover:text-white hover:bg-[#1A1A1A] bg-[#0F0F12] border border-[#222222] rounded transition-colors"
              title="Speech & Voice Configuration"
            >
              <Volume2 className="w-3.5 h-3.5 text-orange-400" />
            </button>

            {/* ZIP Download */}
            <button
              onClick={handleDownloadZip}
              disabled={isExporting}
              className={`inline-flex items-center space-x-1.5 px-2.5 py-1.5 text-[11px] font-mono uppercase rounded border transition-all ${
                exportSuccess
                  ? "bg-emerald-950/40 text-emerald-400 border-emerald-700/50"
                  : "bg-[#0F0F12] text-gray-300 hover:text-white hover:bg-[#1A1A1A] border-[#222222]"
              }`}
              title="Download Project Files as ZIP"
            >
              {exportSuccess ? (
                <>
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="hidden lg:inline font-bold">ZIP Ready</span>
                </>
              ) : (
                <>
                  <Download className="w-3.5 h-3.5 text-gray-400" />
                  <span className="hidden lg:inline">ZIP</span>
                </>
              )}
            </button>

            {/* AI Copilot Assistant Bot Toggle Button */}
            <button
              onClick={onToggleChat}
              className={`inline-flex items-center space-x-1.5 px-3 py-1.5 text-[11px] font-mono font-bold uppercase rounded border transition-all ${
                isChatOpen
                  ? "bg-blue-600 text-white border-blue-500 shadow-sm shadow-blue-900/30"
                  : "bg-gradient-to-r from-red-600 to-orange-500 text-white border-red-500/50 hover:brightness-110"
              }`}
            >
              <Bot className="w-3.5 h-3.5 text-white" />
              <span>Copilot</span>
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Tab Row */}
      <div className="md:hidden border-t border-[#1A1A1A] bg-[#0A0A0C] px-3 py-1.5 flex items-center justify-around text-[11px] font-mono">
        <button
          onClick={() => setActiveTab("evaluator")}
          className={`px-2 py-1 uppercase ${
            activeTab === "evaluator" ? "text-red-400 font-bold" : "text-gray-400"
          }`}
        >
          Assessment
        </button>
        <button
          onClick={() => setActiveTab("sandbox")}
          className={`px-2 py-1 uppercase ${
            activeTab === "sandbox" ? "text-red-400 font-bold" : "text-gray-400"
          }`}
        >
          Sandbox
        </button>
        <button
          onClick={() => setActiveTab("stream")}
          className={`px-2 py-1 uppercase ${
            activeTab === "stream" ? "text-red-400 font-bold" : "text-gray-400"
          }`}
        >
          Stream
        </button>
        <button
          onClick={() => setActiveTab("forensics")}
          className={`px-2 py-1 uppercase ${
            activeTab === "forensics" ? "text-red-400 font-bold" : "text-gray-400"
          }`}
        >
          Radar
        </button>
      </div>
    </header>
  );
};
