import React from "react";
import { EvaluationResult, TransactionPayload } from "../types/fraud";
import { BarChart3, Activity, ShieldAlert, Cpu, Compass, Timer, DollarSign, Smartphone } from "lucide-react";

interface FactorAttributionChartProps {
  evaluation: EvaluationResult;
  payload: TransactionPayload;
}

export const FactorAttributionChart: React.FC<FactorAttributionChartProps> = ({ evaluation, payload }) => {
  // Vector breakdown (normalized 0 to 100 for visual comparison)
  const vectors = [
    {
      name: "Geo Distance Jump",
      score: Math.min(100, (payload.geoDistanceKm / 4000) * 100),
      raw: `${payload.geoDistanceKm.toLocaleString()} km`,
      delta: evaluation.topFactors.find((f) => f.category === "geo")?.scoreDelta || 0,
      icon: <Compass className="w-3.5 h-3.5 text-red-500" />,
      color: "bg-red-500",
      desc: "Physical impossibility vs speed of sound threshold",
    },
    {
      name: "Velocity Burst",
      score: Math.min(100, (payload.velocityCount / 10) * 100),
      raw: `${payload.velocityCount} tx / ${payload.velocityWindowMinutes}m`,
      delta: evaluation.topFactors.find((f) => f.category === "velocity")?.scoreDelta || 0,
      icon: <Timer className="w-3.5 h-3.5 text-orange-400" />,
      color: "bg-orange-500",
      desc: "Burst frequency exceeds human interaction rate",
    },
    {
      name: "Device Untrusted / Emulation",
      score: Math.min(100, (1 - payload.deviceFingerprintScore) * 100),
      raw: `Trust: ${payload.deviceFingerprintScore}`,
      delta: evaluation.topFactors.find((f) => f.category === "device")?.scoreDelta || 0,
      icon: <Smartphone className="w-3.5 h-3.5 text-purple-400" />,
      color: "bg-purple-500",
      desc: "Headless browser / automated headless environment",
    },
    {
      name: "Amount Anomaly",
      score: Math.min(100, (payload.amount / 5000) * 100),
      raw: `$${payload.amount.toLocaleString()}`,
      delta: evaluation.topFactors.find((f) => f.category === "amount")?.scoreDelta || 0,
      icon: <DollarSign className="w-3.5 h-3.5 text-blue-400" />,
      color: "bg-blue-500",
      desc: "Divergence from user 30-day median ticket size",
    },
    {
      name: "Merchant Liquidity Risk",
      score: payload.merchantCategory.toLowerCase().includes("crypto") ? 85 : 30,
      raw: payload.merchantCategory,
      delta: evaluation.topFactors.find((f) => f.category === "merchant")?.scoreDelta || 0,
      icon: <Activity className="w-3.5 h-3.5 text-emerald-400" />,
      color: "bg-emerald-500",
      desc: "Irreversible high cash-out volatility sector",
    },
  ];

  return (
    <div className="space-y-4">
      {/* Title & Introduction */}
      <div className="bg-[#0A0A0C] rounded border border-[#1A1A1A] p-4 sm:p-5 shadow-lg">
        <div className="flex items-center justify-between pb-3 border-b border-[#1A1A1A]">
          <div className="flex items-center space-x-2.5">
            <div className="w-7 h-7 rounded bg-[#0F0F12] border border-[#222222] flex items-center justify-center">
              <BarChart3 className="w-4 h-4 text-red-500" />
            </div>
            <div>
              <h2 className="text-xs sm:text-sm font-bold font-mono uppercase tracking-wider text-white">
                Explainable AI (XAI) Attribution Breakdown
              </h2>
              <p className="text-[11px] text-gray-500">
                Mathematical contribution of individual threat vectors to final Risk Score {evaluation.riskScore}/100
              </p>
            </div>
          </div>
          <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#0F0F12] border border-[#222222] text-gray-400 font-bold uppercase">
            BASELINE: 5.0 PTS
          </span>
        </div>

        {/* Waterfall Contribution Chart */}
        <div className="mt-4 space-y-2">
          <div className="flex items-center justify-between text-[10px] font-mono font-bold text-gray-500 uppercase tracking-wider px-1">
            <span>Threat Vector</span>
            <span className="hidden sm:inline">Raw Observation</span>
            <span>Score Attribution</span>
          </div>

          <div className="space-y-2">
            {vectors.map((vec, idx) => (
              <div key={idx} className="p-3 rounded bg-[#0F0F12] border border-[#222222] space-y-1.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    {vec.icon}
                    <span className="text-xs font-bold text-white">{vec.name}</span>
                  </div>
                  <span className="font-mono text-[11px] text-gray-400 hidden sm:inline">{vec.raw}</span>
                  <span className="font-mono text-[11px] font-bold px-1.5 py-0.5 rounded bg-red-950/40 text-red-400 border border-red-800/40">
                    +{vec.delta} pts
                  </span>
                </div>

                {/* Bar */}
                <div className="w-full bg-[#1A1A1A] h-1.5 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full ${vec.color} transition-all duration-500`}
                    style={{ width: `${Math.max(5, vec.score)}%` }}
                  ></div>
                </div>

                <div className="flex justify-between items-center text-[10px] text-gray-500">
                  <span className="truncate max-w-[280px] sm:max-w-md">{vec.desc}</span>
                  <span className="font-mono font-bold text-gray-400">{vec.score.toFixed(0)}% INTENSITY</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Comparison Baseline */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 font-mono">
        <div className="bg-[#0A0A0C] rounded border border-[#1A1A1A] p-4">
          <h3 className="text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-2.5">
            USER HISTORICAL BASELINE COMPARISON
          </h3>
          <div className="space-y-2 text-xs">
            <div className="flex justify-between items-center p-1.5 rounded bg-[#0F0F12] border border-[#222222]">
              <span className="text-gray-400">User 90-Day Avg:</span>
              <span className="font-bold text-emerald-400">12 / 100 (Safe)</span>
            </div>
            <div className="flex justify-between items-center p-1.5 rounded bg-[#0F0F12] border border-[#222222]">
              <span className="text-gray-400">Current Inbound:</span>
              <span className="font-bold text-red-400">{evaluation.riskScore} / 100 (Anomalous)</span>
            </div>
            <div className="flex justify-between items-center p-1.5 rounded bg-[#0F0F12] border border-[#222222]">
              <span className="text-gray-400">Deviation Ratio:</span>
              <span className="font-bold text-red-400">
                +{(evaluation.riskScore / 12).toFixed(1)}x Normal Limit
              </span>
            </div>
          </div>
        </div>

        <div className="bg-[#0A0A0C] rounded border border-[#1A1A1A] p-4">
          <h3 className="text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-2.5">
            MERCHANT CATEGORY RISK LEVEL
          </h3>
          <div className="space-y-2 text-xs">
            <div className="flex justify-between items-center p-1.5 rounded bg-[#0F0F12] border border-[#222222]">
              <span className="text-gray-400">Category:</span>
              <span className="font-bold text-white truncate max-w-[150px] sm:max-w-xs">{payload.merchantCategory}</span>
            </div>
            <div className="flex justify-between items-center p-1.5 rounded bg-[#0F0F12] border border-[#222222]">
              <span className="text-gray-400">Chargeback Rate:</span>
              <span className="font-bold text-orange-400">2.84% (Elevated)</span>
            </div>
            <div className="flex justify-between items-center p-1.5 rounded bg-[#0F0F12] border border-[#222222]">
              <span className="text-gray-400">3D-Secure Protocol:</span>
              <span className="font-bold text-blue-400">Step-Up Enforced</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

