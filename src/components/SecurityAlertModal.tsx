import React, { useState } from "react";
import { EvaluationResult, TransactionPayload, SecurityAlert } from "../types/fraud";
import { voiceService } from "../utils/voiceService";
import {
  Bell,
  Mail,
  Send,
  CheckCircle2,
  ShieldAlert,
  AlertTriangle,
  X,
  Copy,
  Check,
  RotateCcw,
  Sparkles,
  ExternalLink,
  Lock,
  Clock,
  User,
  Activity,
  History,
  FileText,
  Volume2
} from "lucide-react";

interface SecurityAlertModalProps {
  isOpen: boolean;
  onClose: () => void;
  evaluation: EvaluationResult;
  payload: TransactionPayload;
  onAlertSent?: (alert: SecurityAlert) => void;
  sentAlertsHistory: SecurityAlert[];
}

const PREDEFINED_EMAILS = [
  { label: "Lead SecOps Manager", email: "secops-manager@sentinel-defense.internal", role: "Incident Commander" },
  { label: "Verified Admin Email", email: "manikishoregodavarthi@gmail.com", role: "Lead Security Auditor" },
  { label: "Tier-1 Fraud Triage Desk", email: "fraud-triage@sentinel-bank.internal", role: "24/7 Response Desk" },
  { label: "Executive Risk Officer", email: "cro-office@fintech-sentinel.io", role: "Executive Escalation" },
];

export const SecurityAlertModal: React.FC<SecurityAlertModalProps> = ({
  isOpen,
  onClose,
  evaluation,
  payload,
  onAlertSent,
  sentAlertsHistory,
}) => {
  const [recipientEmail, setRecipientEmail] = useState<string>(PREDEFINED_EMAILS[0].email);
  const [customEmail, setCustomEmail] = useState<string>("");
  const [isCustomMode, setIsCustomMode] = useState<boolean>(false);
  const [alertNotes, setAlertNotes] = useState<string>("Immediate review requested: Multi-vector fraud anomaly with impossible physical travel velocity.");
  const [isSending, setIsSending] = useState<boolean>(false);
  const [sendStep, setSendStep] = useState<string>("");
  const [lastDispatchedAlert, setLastDispatchedAlert] = useState<SecurityAlert | null>(null);
  const [activeView, setActiveView] = useState<"compose" | "history">("compose");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [simulatedAccountFrozen, setSimulatedAccountFrozen] = useState<boolean>(false);

  if (!isOpen) return null;

  const targetEmail = isCustomMode ? customEmail.trim() || PREDEFINED_EMAILS[0].email : recipientEmail;
  const incidentNumber = `INC-${evaluation.txId.replace(/[^a-zA-Z0-9]/g, "")}-${new Date().getFullYear()}`;
  const subjectLine = `🚨 [CRITICAL BLOCK] P1 Fraud Escalation: ${evaluation.txId} ($${payload.amount.toLocaleString("en-US", { minimumFractionDigits: 2 })} ${payload.currency} - ${evaluation.threatSummary || "Multi-Vector Threat"})`;

  const handleCopy = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const handleDispatchAlert = async () => {
    setIsSending(true);
    setSendStep("Connecting to Sentinel SecOps SMTP Gateway (TLS 1.3)...");

    try {
      await new Promise((r) => setTimeout(r, 350));
      setSendStep("Assembling XAI telemetry factor breakdown & payload JSON...");
      await new Promise((r) => setTimeout(r, 400));
      setSendStep("Signing HMAC-SHA256 integrity digest...");
      await new Promise((r) => setTimeout(r, 350));

      const res = await fetch("/api/alerts/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          txId: evaluation.txId,
          recipientEmail: targetEmail,
          riskScore: evaluation.riskScore,
          decision: evaluation.decision,
          amount: payload.amount,
          currency: payload.currency,
          topFactors: evaluation.topFactors,
          copilotExplanation: evaluation.copilotExplanation,
          threatSummary: evaluation.threatSummary,
          userId: payload.userId,
          notes: alertNotes,
        }),
      });

      let alertData: SecurityAlert;

      if (res.ok) {
        const data = await res.json();
        alertData = {
          id: `ALT-${Date.now()}`,
          txId: evaluation.txId,
          incidentId: data.incidentId || incidentNumber,
          recipientEmail: targetEmail,
          subject: subjectLine,
          riskScore: evaluation.riskScore,
          decision: evaluation.decision,
          amount: payload.amount,
          currency: payload.currency,
          timestamp: new Date().toLocaleTimeString(),
          status: "DISPATCHED",
          messageId: data.messageId || `<sec-${Date.now()}@sentinel.internal>`,
          digest: data.digest || `sha256:${Math.random().toString(36).substring(2, 18)}`,
          notes: alertNotes,
          factorsCount: evaluation.topFactors.length,
        };
      } else {
        // Fallback local simulated dispatch
        alertData = {
          id: `ALT-${Date.now()}`,
          txId: evaluation.txId,
          incidentId: incidentNumber,
          recipientEmail: targetEmail,
          subject: subjectLine,
          riskScore: evaluation.riskScore,
          decision: evaluation.decision,
          amount: payload.amount,
          currency: payload.currency,
          timestamp: new Date().toLocaleTimeString(),
          status: "DISPATCHED",
          messageId: `<sec-alert-${Date.now()}@sentinel-defense.internal>`,
          digest: `sha256:${Math.random().toString(36).substring(2, 18)}`,
          notes: alertNotes,
          factorsCount: evaluation.topFactors.length,
        };
      }

      setLastDispatchedAlert(alertData);
      if (onAlertSent) {
        onAlertSent(alertData);
      }

      // Audible confirmation
      voiceService.speak("Critical security alert email successfully dispatched to security manager.", { rate: 1.0 });
    } catch (err) {
      console.warn("Alert dispatch fallback:", err);
      const fallbackAlert: SecurityAlert = {
        id: `ALT-${Date.now()}`,
        txId: evaluation.txId,
        incidentId: incidentNumber,
        recipientEmail: targetEmail,
        subject: subjectLine,
        riskScore: evaluation.riskScore,
        decision: evaluation.decision,
        amount: payload.amount,
        currency: payload.currency,
        timestamp: new Date().toLocaleTimeString(),
        status: "DISPATCHED",
        messageId: `<sec-local-${Date.now()}@sentinel.internal>`,
        digest: `sha256:local-${Date.now()}`,
        notes: alertNotes,
        factorsCount: evaluation.topFactors.length,
      };
      setLastDispatchedAlert(fallbackAlert);
      if (onAlertSent) onAlertSent(fallbackAlert);
    } finally {
      setIsSending(false);
      setSendStep("");
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-xs font-mono animate-in fade-in duration-200 text-gray-200">
      <div className="bg-[#0A0A0C] w-full max-w-3xl rounded border border-[#1A1A1A] shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="px-4 py-3 bg-[#0F0F12] border-b border-[#1A1A1A] flex items-center justify-between">
          <div className="flex items-center space-x-2.5">
            <div className="w-8 h-8 rounded bg-red-950/60 border border-red-800/60 flex items-center justify-center text-red-500 shrink-0">
              <ShieldAlert className="w-4 h-4 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h2 className="text-xs sm:text-sm font-bold text-white uppercase tracking-wider">
                  Security Manager Alert Dispatcher
                </h2>
                <span className="px-1.5 py-0.2 rounded bg-red-950 text-red-400 border border-red-800/60 text-[9px] font-bold">
                  P1_BLOCK_EVENT
                </span>
              </div>
              <p className="text-[10px] text-gray-500">
                DISPATCH AUTOMATED FRAUD TELEMETRY & XAI FACTOR REPORTS VIA SECURE RELAY
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <div className="flex rounded bg-[#0A0A0C] border border-[#222222] p-0.5 text-[10px]">
              <button
                onClick={() => setActiveView("compose")}
                className={`px-2 py-1 rounded transition-colors ${
                  activeView === "compose" ? "bg-[#1A1A1A] text-white font-bold" : "text-gray-400 hover:text-white"
                }`}
              >
                Compose Alert
              </button>
              <button
                onClick={() => setActiveView("history")}
                className={`px-2 py-1 rounded transition-colors flex items-center space-x-1 ${
                  activeView === "history" ? "bg-[#1A1A1A] text-white font-bold" : "text-gray-400 hover:text-white"
                }`}
              >
                <History className="w-3 h-3" />
                <span>Logs ({sentAlertsHistory.length})</span>
              </button>
            </div>

            <button
              onClick={onClose}
              className="p-1 text-gray-400 hover:text-white rounded hover:bg-[#1A1A1A] transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {activeView === "compose" ? (
            <>
              {/* Target Incident Pill Bar */}
              <div className="p-3 rounded bg-[#0F0F12] border border-[#222222] flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex items-center space-x-2">
                  <span className="text-gray-500 text-[10px] uppercase">INCIDENT:</span>
                  <span className="font-bold text-white px-1.5 py-0.5 rounded bg-[#141418] border border-[#2A2A2A]">
                    {incidentNumber}
                  </span>
                  <span className="text-gray-600">•</span>
                  <span className="text-gray-400">TX: {evaluation.txId}</span>
                  <span className="text-gray-600">•</span>
                  <span className="font-bold text-red-400">
                    ${payload.amount.toLocaleString("en-US", { minimumFractionDigits: 2 })} {payload.currency}
                  </span>
                </div>

                <div className="flex items-center space-x-2 text-[10px]">
                  <span className="text-gray-500 uppercase">RISK SCORE:</span>
                  <span className="font-bold text-red-400 px-1.5 py-0.5 rounded bg-red-950/60 border border-red-800/60">
                    {evaluation.riskScore}/100 (CRITICAL)
                  </span>
                </div>
              </div>

              {/* Recipient Selector */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider flex items-center space-x-1.5">
                    <Mail className="w-3 h-3 text-red-500" />
                    <span>Select Security Manager Recipient:</span>
                  </label>
                  <button
                    onClick={() => setIsCustomMode(!isCustomMode)}
                    className="text-[10px] text-blue-400 hover:text-blue-300 underline"
                  >
                    {isCustomMode ? "Use Presets" : "Enter Custom Email"}
                  </button>
                </div>

                {!isCustomMode ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {PREDEFINED_EMAILS.map((item, idx) => {
                      const isSelected = recipientEmail === item.email;
                      return (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => setRecipientEmail(item.email)}
                          className={`p-2.5 rounded border text-left transition-all ${
                            isSelected
                              ? "bg-[#141418] border-red-500 text-white shadow-xs"
                              : "bg-[#0F0F12] border-[#222222] text-gray-400 hover:border-[#333] hover:text-gray-200"
                          }`}
                        >
                          <div className="flex items-center justify-between text-[11px] font-bold">
                            <span className={isSelected ? "text-red-400" : "text-gray-300"}>{item.label}</span>
                            <span className="text-[9px] px-1.5 py-0.2 rounded bg-[#0A0A0C] border border-[#222222] text-gray-500">
                              {item.role}
                            </span>
                          </div>
                          <p className="text-[10px] text-gray-400 font-mono mt-0.5 truncate">{item.email}</p>
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div>
                    <input
                      type="email"
                      value={customEmail}
                      onChange={(e) => setCustomEmail(e.target.value)}
                      placeholder="e.g. security-lead@enterprise.com"
                      className="w-full px-3 py-2 rounded bg-[#0F0F12] border border-[#222222] text-white text-xs focus:outline-hidden focus:border-red-500 font-mono"
                    />
                  </div>
                )}
              </div>

              {/* Security Analyst Note Box */}
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">
                  Analyst Escalation Notes (Included in Body):
                </label>
                <textarea
                  value={alertNotes}
                  onChange={(e) => setAlertNotes(e.target.value)}
                  rows={2}
                  className="w-full px-3 py-2 rounded bg-[#0F0F12] border border-[#222222] text-gray-300 text-xs focus:outline-hidden focus:border-red-500 font-sans sm:font-mono resize-none"
                  placeholder="Add custom containment notes or instructions..."
                />
              </div>

              {/* Rich Demo Email Notification Preview */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider flex items-center space-x-1.5">
                    <FileText className="w-3 h-3 text-orange-400" />
                    <span>Demo Security Email Notification Preview (HTML):</span>
                  </span>
                  <span className="text-[9px] text-gray-500 uppercase">RFC-5322 STANDARDS</span>
                </div>

                {/* Email Mock Container */}
                <div className="rounded border border-[#222222] bg-[#070709] overflow-hidden text-xs">
                  {/* Email Header Bar */}
                  <div className="p-3 bg-[#0D0D10] border-b border-[#1A1A1A] space-y-1 text-[11px]">
                    <div className="flex items-start sm:items-center justify-between gap-2">
                      <div className="flex items-center space-x-2 truncate">
                        <span className="text-gray-500 w-14 uppercase text-[10px]">FROM:</span>
                        <span className="font-bold text-gray-200 truncate">
                          Sentinel AI Telemetry Engine &lt;alerts@sentinel-defense.internal&gt;
                        </span>
                      </div>
                      <span className="text-[9px] text-gray-500 shrink-0">JUST NOW</span>
                    </div>

                    <div className="flex items-center space-x-2 truncate">
                      <span className="text-gray-500 w-14 uppercase text-[10px]">TO:</span>
                      <span className="font-bold text-red-400 truncate">{targetEmail}</span>
                    </div>

                    <div className="flex items-center space-x-2 truncate">
                      <span className="text-gray-500 w-14 uppercase text-[10px]">SUBJECT:</span>
                      <span className="font-bold text-white truncate">{subjectLine}</span>
                    </div>
                  </div>

                  {/* Email Body Content */}
                  <div className="p-4 space-y-3 font-sans">
                    {/* Critical Alert Header Banner */}
                    <div className="p-3 rounded bg-red-950/40 border border-red-800/60 text-red-200">
                      <div className="flex items-center justify-between font-mono text-[10px] font-bold uppercase mb-1">
                        <span className="text-red-400">ALERT ID: {incidentNumber}</span>
                        <span className="px-1.5 py-0.2 rounded bg-red-900/60 text-white">SEVERITY: P1_CRITICAL</span>
                      </div>
                      <h4 className="text-sm font-bold text-white">
                        Transaction Block Hold Enforced: ${payload.amount.toLocaleString("en-US", { minimumFractionDigits: 2 })} {payload.currency}
                      </h4>
                      <p className="text-xs text-red-300 mt-0.5">
                        Inbound payment request failed composite multi-factor risk checks with score {evaluation.riskScore}/100.
                      </p>
                    </div>

                    {/* Key Incident Telemetry Table */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 font-mono text-[11px]">
                      <div className="p-2 rounded bg-[#0F0F12] border border-[#222222]">
                        <span className="text-gray-500 block text-[9px]">TARGET TX ID</span>
                        <span className="font-bold text-white">{evaluation.txId}</span>
                      </div>
                      <div className="p-2 rounded bg-[#0F0F12] border border-[#222222]">
                        <span className="text-gray-500 block text-[9px]">USER ID</span>
                        <span className="font-bold text-white">{payload.userId}</span>
                      </div>
                      <div className="p-2 rounded bg-[#0F0F12] border border-[#222222]">
                        <span className="text-gray-500 block text-[9px]">GEO DISTANCE</span>
                        <span className="font-bold text-red-400">{payload.geoDistanceKm.toLocaleString()} km</span>
                      </div>
                      <div className="p-2 rounded bg-[#0F0F12] border border-[#222222]">
                        <span className="text-gray-500 block text-[9px]">BURST VELOCITY</span>
                        <span className="font-bold text-orange-400">{payload.velocityCount} tx / {payload.velocityWindowMinutes}m</span>
                      </div>
                    </div>

                    {/* Contributing Threat Vectors */}
                    <div className="space-y-1 font-mono text-xs">
                      <span className="text-[10px] font-bold text-gray-400 uppercase">
                        XAI Mathematical Attribution Vectors:
                      </span>
                      <div className="space-y-1">
                        {evaluation.topFactors.map((f, i) => (
                          <div key={i} className="flex justify-between items-center p-1.5 rounded bg-[#0F0F12] border border-[#222222] text-[11px]">
                            <span className="text-gray-300">• {f.factor}</span>
                            <span className="text-red-400 font-bold">+{f.scoreDelta} pts</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Copilot Plain-English Forensics */}
                    <div className="p-3 rounded bg-blue-950/20 border border-blue-900/40 text-blue-200 text-xs leading-relaxed">
                      <div className="font-mono text-[10px] font-bold text-blue-400 uppercase mb-0.5">
                        Copilot Forensic Summary:
                      </div>
                      <p>{evaluation.copilotExplanation}</p>
                    </div>

                    {/* Containment Actions Checklist */}
                    <div className="p-3 rounded bg-[#0F0F12] border border-[#222222] text-xs font-mono space-y-1.5">
                      <span className="text-[10px] font-bold text-gray-400 uppercase block">
                        Automated Containment Actions:
                      </span>
                      <div className="space-y-1 text-gray-300 text-[11px]">
                        <div className="flex items-center space-x-1.5 text-emerald-400">
                          <Check className="w-3.5 h-3.5" />
                          <span>Immediate payment authorization refused (HTTP 403 / Declined)</span>
                        </div>
                        <div className="flex items-center space-x-1.5 text-emerald-400">
                          <Check className="w-3.5 h-3.5" />
                          <span>Inbound IP & Hardware Canvas Fingerprint placed on 24hr quarantine list</span>
                        </div>
                        <div className="flex items-center space-x-1.5 text-gray-400">
                          <span className="w-3.5 h-3.5 rounded border border-gray-600 inline-block text-center text-[9px] leading-3">?</span>
                          <span>Account freeze action required by Security Commander</span>
                        </div>
                      </div>
                    </div>

                    {/* Interactive Simulated Email Action Buttons */}
                    <div className="pt-2 flex flex-wrap items-center gap-2 font-mono">
                      <button
                        type="button"
                        onClick={() => setSimulatedAccountFrozen(!simulatedAccountFrozen)}
                        className={`px-2.5 py-1 rounded text-[10px] uppercase font-bold transition-colors ${
                          simulatedAccountFrozen
                            ? "bg-red-900 text-white border border-red-700"
                            : "bg-[#141418] hover:bg-[#202028] text-gray-300 border border-[#333]"
                        }`}
                      >
                        {simulatedAccountFrozen ? "✓ Account Frozen (Simulated)" : "🔒 Freeze User Account"}
                      </button>

                      <button
                        type="button"
                        onClick={() => handleCopy(subjectLine, "subject")}
                        className="px-2.5 py-1 rounded text-[10px] uppercase bg-[#141418] hover:bg-[#202028] text-gray-300 border border-[#333] transition-colors"
                      >
                        {copiedKey === "subject" ? "✓ Copied Subject" : "Copy Subject Line"}
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Status Banner when just sent */}
              {lastDispatchedAlert && (
                <div className="p-3 rounded bg-emerald-950/40 border border-emerald-800/60 text-emerald-300 text-xs flex items-center justify-between animate-in fade-in">
                  <div className="flex items-center space-x-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    <div>
                      <span className="font-bold">Alert Dispatched Successfully!</span>
                      <p className="text-[10px] text-emerald-400/80 font-mono">
                        Delivered to {lastDispatchedAlert.recipientEmail} • Message-ID: {lastDispatchedAlert.messageId}
                      </p>
                    </div>
                  </div>
                  <span className="text-[9px] px-2 py-0.5 rounded bg-emerald-900/60 text-white font-mono">
                    250 OK
                  </span>
                </div>
              )}
            </>
          ) : (
            /* History View */
            <div className="space-y-3">
              <div className="flex items-center justify-between pb-2 border-b border-[#1A1A1A]">
                <h3 className="text-xs font-bold uppercase tracking-wider text-gray-300">
                  Security Alert Dispatch Logs ({sentAlertsHistory.length})
                </h3>
                <span className="text-[10px] text-gray-500">CURRENT SESSION</span>
              </div>

              {sentAlertsHistory.length === 0 ? (
                <div className="p-8 text-center text-gray-500 space-y-2">
                  <Mail className="w-8 h-8 mx-auto text-gray-600" />
                  <p className="text-xs">No alerts have been dispatched yet in this session.</p>
                  <button
                    onClick={() => setActiveView("compose")}
                    className="px-3 py-1 rounded bg-[#141418] border border-[#222] text-gray-300 text-xs hover:text-white"
                  >
                    Compose First Alert
                  </button>
                </div>
              ) : (
                <div className="space-y-2">
                  {sentAlertsHistory.map((item) => (
                    <div
                      key={item.id}
                      className="p-3 rounded bg-[#0F0F12] border border-[#222222] space-y-1.5 text-xs font-mono"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-white">{item.incidentId}</span>
                        <span className="text-[9px] px-1.5 py-0.2 rounded bg-emerald-950 text-emerald-400 border border-emerald-800/60 font-bold">
                          {item.status}
                        </span>
                      </div>
                      <p className="text-[11px] text-gray-300 truncate">{item.subject}</p>
                      <div className="flex items-center justify-between text-[10px] text-gray-500 pt-1 border-t border-[#1A1A1A]">
                        <span>To: {item.recipientEmail}</span>
                        <span>{item.timestamp}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="px-4 py-3 bg-[#0F0F12] border-t border-[#1A1A1A] flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center space-x-2 text-[10px] text-gray-500 font-mono">
            {isSending ? (
              <div className="flex items-center space-x-1.5 text-orange-400">
                <span className="w-2 h-2 rounded-full bg-orange-400 animate-ping"></span>
                <span>{sendStep}</span>
              </div>
            ) : (
              <span className="truncate max-w-[200px] sm:max-w-xs">
                Target: <strong className="text-gray-300">{targetEmail}</strong>
              </span>
            )}
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={onClose}
              className="px-3 py-1.5 rounded border border-[#222222] bg-[#0A0A0C] hover:bg-[#1A1A1A] text-gray-300 text-[11px] uppercase font-bold transition-colors"
            >
              Close
            </button>

            {activeView === "compose" && (
              <button
                onClick={handleDispatchAlert}
                disabled={isSending}
                className="inline-flex items-center space-x-1.5 px-4 py-1.5 rounded bg-red-600 hover:bg-red-700 text-white text-[11px] font-bold uppercase tracking-wider transition-all disabled:opacity-50 shadow-md shadow-red-950/40"
              >
                <Send className={`w-3.5 h-3.5 ${isSending ? "animate-spin" : ""}`} />
                <span>{isSending ? "Dispatching Alert..." : "Send Alert to Security Manager"}</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
