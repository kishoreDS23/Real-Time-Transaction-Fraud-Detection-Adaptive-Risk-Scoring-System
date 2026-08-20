import React, { useState, useEffect } from "react";
import { TransactionPayload, EvaluationResult } from "../types/fraud";
import { evaluateTransactionLocally, PRESET_TRANSACTIONS } from "../utils/scoringEngine";
import { Activity, ShieldAlert, ShieldCheck, AlertTriangle, Play, Pause, RefreshCw, Eye, Bell, Mail } from "lucide-react";

interface LiveTransactionFeedProps {
  onSelectTransaction: (tx: TransactionPayload) => void;
  selectedTxId: string;
  onOpenAlertForTx?: (tx: TransactionPayload, result: EvaluationResult) => void;
}

export const LiveTransactionFeed: React.FC<LiveTransactionFeedProps> = ({
  onSelectTransaction,
  selectedTxId,
  onOpenAlertForTx,
}) => {
  const [feed, setFeed] = useState<Array<{ tx: TransactionPayload; result: EvaluationResult }>>([]);
  const [isStreaming, setIsStreaming] = useState(true);
  const [filter, setFilter] = useState<"ALL" | "BLOCK" | "FLAG_2FA" | "ALLOW">("ALL");

  useEffect(() => {
    // Initial feed items
    const initial = PRESET_TRANSACTIONS.map((tx) => ({
      tx,
      result: evaluateTransactionLocally(tx),
    }));
    setFeed(initial);
  }, []);

  // Periodic random incoming transaction simulator
  useEffect(() => {
    if (!isStreaming) return;

    const interval = setInterval(() => {
      const randomPreset = PRESET_TRANSACTIONS[Math.floor(Math.random() * PRESET_TRANSACTIONS.length)];
      const randomId = `TX-${Math.floor(100000 + Math.random() * 900000)}`;
      const randomAmount = Number((Math.random() * (randomPreset.amount > 500 ? 5000 : 120) + 2).toFixed(2));
      const newTx: TransactionPayload = {
        ...randomPreset,
        txId: randomId,
        amount: randomAmount,
        timestamp: Date.now(),
      };
      const newResult = evaluateTransactionLocally(newTx);

      setFeed((prev) => [
        { tx: newTx, result: newResult },
        ...prev.slice(0, 19), // Keep 20 items
      ]);
    }, 4500);

    return () => clearInterval(interval);
  }, [isStreaming]);

  const filteredFeed = feed.filter((item) => {
    if (filter === "ALL") return true;
    return item.result.decision === filter;
  });

  return (
    <div className="bg-[#0A0A0C] rounded border border-[#1A1A1A] shadow-lg overflow-hidden font-mono">
      {/* Header */}
      <div className="p-3 sm:p-4 border-b border-[#1A1A1A] flex flex-wrap items-center justify-between gap-3 bg-[#0F0F12]">
        <div className="flex items-center space-x-2.5">
          <div className="w-7 h-7 rounded bg-[#141418] border border-[#222222] text-white flex items-center justify-center">
            <Activity className="w-4 h-4 text-red-500" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h2 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-white">
                Real-Time Payment Ingestion Feed
              </h2>
              <span className="flex h-2 w-2 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
              </span>
            </div>
            <p className="text-[10px] text-gray-500">
              STREAM EVALUATION: SUB-30MS WITH ML FACTOR ATTRIBUTION
            </p>
          </div>
        </div>

        {/* Stream Controls */}
        <div className="flex items-center space-x-2">
          <div className="flex items-center bg-[#0A0A0C] p-0.5 rounded border border-[#222222] text-[10px] uppercase">
            <button
              onClick={() => setFilter("ALL")}
              className={`px-2 py-1 rounded transition-all ${
                filter === "ALL" ? "bg-[#1A1A1A] text-white font-bold border border-[#333]" : "text-gray-400 hover:text-white"
              }`}
            >
              All
            </button>
            <button
              onClick={() => setFilter("BLOCK")}
              className={`px-2 py-1 rounded transition-all ${
                filter === "BLOCK" ? "bg-red-950 text-red-400 font-bold border border-red-800" : "text-gray-400 hover:text-white"
              }`}
            >
              Block
            </button>
            <button
              onClick={() => setFilter("FLAG_2FA")}
              className={`px-2 py-1 rounded transition-all ${
                filter === "FLAG_2FA" ? "bg-orange-950 text-orange-400 font-bold border border-orange-800" : "text-gray-400 hover:text-white"
              }`}
            >
              2FA
            </button>
            <button
              onClick={() => setFilter("ALLOW")}
              className={`px-2 py-1 rounded transition-all ${
                filter === "ALLOW" ? "bg-emerald-950 text-emerald-400 font-bold border border-emerald-800" : "text-gray-400 hover:text-white"
              }`}
            >
              Allow
            </button>
          </div>

          <button
            onClick={() => setIsStreaming(!isStreaming)}
            className={`px-2.5 py-1 rounded border text-[10px] font-bold uppercase flex items-center space-x-1 transition-colors ${
              isStreaming
                ? "bg-[#0F0F12] hover:bg-[#1A1A1A] text-gray-300 border-[#222222]"
                : "bg-emerald-950/40 text-emerald-400 border-emerald-700/50"
            }`}
            title={isStreaming ? "Pause Live Stream" : "Resume Live Stream"}
          >
            {isStreaming ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
            <span className="hidden sm:inline">{isStreaming ? "PAUSE" : "RESUME"}</span>
          </button>
        </div>
      </div>

      {/* Transaction List */}
      <div className="divide-y divide-[#1A1A1A] max-h-[500px] overflow-y-auto">
        {filteredFeed.map(({ tx, result }) => {
          const isSelected = selectedTxId === tx.txId;
          return (
            <div
              key={tx.txId}
              onClick={() => onSelectTransaction(tx)}
              className={`p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 hover:bg-[#0F0F12] cursor-pointer transition-colors ${
                isSelected ? "bg-[#141418] border-l-2 border-red-500" : ""
              }`}
            >
              <div className="flex items-center space-x-2.5">
                <div
                  className={`w-7 h-7 rounded flex items-center justify-center shrink-0 border ${
                    result.decision === "BLOCK"
                      ? "bg-red-950/40 border-red-800/50 text-red-400"
                      : result.decision === "FLAG_2FA"
                      ? "bg-orange-950/40 border-orange-800/50 text-orange-400"
                      : "bg-emerald-950/40 border-emerald-800/50 text-emerald-400"
                  }`}
                >
                  {result.decision === "BLOCK" ? (
                    <ShieldAlert className="w-3.5 h-3.5" />
                  ) : result.decision === "FLAG_2FA" ? (
                    <AlertTriangle className="w-3.5 h-3.5" />
                  ) : (
                    <ShieldCheck className="w-3.5 h-3.5" />
                  )}
                </div>

                <div>
                  <div className="flex items-center space-x-1.5 text-xs">
                    <span className="font-bold text-white">{tx.txId}</span>
                    <span className="text-gray-600">•</span>
                    <span className="font-bold text-gray-200">
                      ${tx.amount.toLocaleString("en-US", { minimumFractionDigits: 2 })}
                    </span>
                    <span className="text-gray-600">•</span>
                    <span className="text-gray-400 text-[11px] truncate max-w-[120px]">{tx.merchantCategory.split("/")[0]}</span>
                  </div>
                  <p className="text-[10px] text-gray-500 mt-0.5">
                    UID: {tx.userId} | DIST: {tx.geoDistanceKm}km | BURST: {tx.velocityCount}tx
                  </p>
                </div>
              </div>

              <div className="flex items-center space-x-2.5 self-end sm:self-center">
                <div className="text-right">
                  <span
                    className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                      result.riskScore >= 70
                        ? "bg-red-950 text-red-400 border border-red-800/60"
                        : result.riskScore >= 35
                        ? "bg-orange-950 text-orange-400 border border-orange-800/60"
                        : "bg-emerald-950 text-emerald-400 border border-emerald-800/60"
                    }`}
                  >
                    RISK {result.riskScore}/100
                  </span>
                  <span className="block text-[9px] text-gray-500 mt-0.5 uppercase">{result.decision}</span>
                </div>

                <div className="flex items-center space-x-1.5">
                  {result.decision === "BLOCK" && onOpenAlertForTx && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onOpenAlertForTx(tx, result);
                      }}
                      className="px-2 py-1 text-[10px] uppercase font-bold rounded bg-red-950/80 border border-red-800/80 text-red-400 hover:bg-red-900 hover:text-white transition-colors flex items-center space-x-1 animate-pulse"
                      title="Dispatch simulated incident email alert to Security Manager"
                    >
                      <ShieldAlert className="w-3 h-3 text-red-400" />
                      <span>Alert</span>
                    </button>
                  )}

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectTransaction(tx);
                    }}
                    className="px-2 py-1 text-[10px] uppercase font-bold rounded bg-[#0F0F12] border border-[#222222] text-gray-300 hover:text-white hover:bg-[#1A1A1A] transition-colors flex items-center space-x-1"
                  >
                    <Eye className="w-3 h-3 text-gray-400" />
                    <span>Inspect</span>
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
