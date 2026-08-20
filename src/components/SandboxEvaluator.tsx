import React from "react";
import { TransactionPayload } from "../types/fraud";
import { PRESET_TRANSACTIONS } from "../utils/scoringEngine";
import {
  Sliders,
  Sparkles,
  Zap,
  RotateCcw,
  Coffee,
  Plane,
  AlertOctagon,
  CreditCard,
  ShoppingBag,
  Shield,
} from "lucide-react";

interface SandboxEvaluatorProps {
  payload: TransactionPayload;
  onChangePayload: (newPayload: TransactionPayload) => void;
  onRunEvaluate: () => void;
  isEvaluating: boolean;
}

export const SandboxEvaluator: React.FC<SandboxEvaluatorProps> = ({
  payload,
  onChangePayload,
  onRunEvaluate,
  isEvaluating,
}) => {
  const handlePresetSelect = (preset: TransactionPayload) => {
    onChangePayload({
      ...preset,
      timestamp: Date.now(),
    });
  };

  return (
    <div className="space-y-4 font-mono">
      {/* Preset Selector Bar */}
      <div className="bg-[#0A0A0C] rounded border border-[#1A1A1A] p-4 shadow-lg">
        <div className="flex items-center space-x-2 mb-3">
          <Sparkles className="w-3.5 h-3.5 text-red-500" />
          <h3 className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
            Fraud Vector Scenario Presets
          </h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2">
          {PRESET_TRANSACTIONS.map((preset) => {
            const isSelected = payload.txId === preset.txId;
            return (
              <button
                key={preset.txId}
                onClick={() => handlePresetSelect(preset)}
                className={`p-2.5 rounded border text-left transition-all ${
                  isSelected
                    ? "bg-[#141418] border-red-500 shadow-sm"
                    : "bg-[#0F0F12] hover:bg-[#1A1A1A] border-[#222222]"
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-[10px] font-bold text-white">{preset.txId}</span>
                  {preset.amount > 3000 ? (
                    <AlertOctagon className="w-3.5 h-3.5 text-red-500" />
                  ) : preset.amount < 10 ? (
                    <Coffee className="w-3.5 h-3.5 text-emerald-500" />
                  ) : (
                    <Plane className="w-3.5 h-3.5 text-orange-400" />
                  )}
                </div>
                <p className="text-xs font-bold text-gray-200 truncate">
                  ${preset.amount.toLocaleString()} • {preset.merchantCategory.split("/")[0]}
                </p>
                <p className="text-[10px] text-gray-500 truncate mt-0.5">
                  {preset.geoDistanceKm}km • {preset.velocityCount} tx/burst
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Interactive Controls Grid */}
      <div className="bg-[#0A0A0C] rounded border border-[#1A1A1A] p-4 sm:p-5 shadow-lg space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-[#1A1A1A]">
          <div className="flex items-center space-x-2.5">
            <div className="w-7 h-7 rounded bg-[#0F0F12] border border-[#222222] flex items-center justify-center">
              <Sliders className="w-4 h-4 text-red-500" />
            </div>
            <div>
              <h2 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-white">Custom Payload Simulator</h2>
              <p className="text-[11px] text-gray-500">
                ADJUST TELEMETRY VECTORS IN REAL-TIME TO OBSERVE MULTI-FACTOR SCORE SHIFTS
              </p>
            </div>
          </div>

          <button
            onClick={onRunEvaluate}
            disabled={isEvaluating}
            className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded bg-red-600 hover:bg-red-700 text-white text-[11px] font-bold uppercase tracking-wider disabled:opacity-50 transition-colors"
          >
            <Zap className={`w-3 h-3 ${isEvaluating ? "animate-spin" : ""}`} />
            <span>{isEvaluating ? "EVALUATING..." : "RUN EVALUATION"}</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {/* Amount Slider */}
          <div className="p-3 rounded bg-[#0F0F12] border border-[#222222] space-y-1.5">
            <div className="flex justify-between items-center text-xs">
              <label className="text-[11px] text-gray-400 font-bold uppercase">Transaction Amount ($ USD)</label>
              <span className="font-bold text-red-400 text-xs sm:text-sm">
                ${payload.amount.toLocaleString("en-US", { minimumFractionDigits: 2 })}
              </span>
            </div>
            <input
              type="range"
              min="1"
              max="15000"
              step="50"
              value={payload.amount}
              onChange={(e) => onChangePayload({ ...payload, amount: Number(e.target.value) })}
              className="w-full h-1.5 bg-[#1A1A1A] rounded-lg appearance-none cursor-pointer accent-red-500"
            />
            <div className="flex justify-between text-[9px] text-gray-500">
              <span>$1.00</span>
              <span>$5,000.00</span>
              <span>$15,000.00</span>
            </div>
          </div>

          {/* Geo Distance Jump */}
          <div className="p-3 rounded bg-[#0F0F12] border border-[#222222] space-y-1.5">
            <div className="flex justify-between items-center text-xs">
              <label className="text-[11px] text-gray-400 font-bold uppercase">Geo Distance Jump (km)</label>
              <span className="font-bold text-red-400 text-xs sm:text-sm">
                {payload.geoDistanceKm.toLocaleString()} km
              </span>
            </div>
            <input
              type="range"
              min="0"
              max="12000"
              step="100"
              value={payload.geoDistanceKm}
              onChange={(e) => onChangePayload({ ...payload, geoDistanceKm: Number(e.target.value) })}
              className="w-full h-1.5 bg-[#1A1A1A] rounded-lg appearance-none cursor-pointer accent-red-500"
            />
            <div className="flex justify-between text-[9px] text-gray-500">
              <span>0 km (Home)</span>
              <span>3,400 km (Cross-Continent)</span>
              <span>12,000 km</span>
            </div>
          </div>

          {/* Velocity Burst */}
          <div className="p-3 rounded bg-[#0F0F12] border border-[#222222] space-y-1.5">
            <div className="flex justify-between items-center text-xs">
              <label className="text-[11px] text-gray-400 font-bold uppercase">Burst Velocity (Tx / 3 mins)</label>
              <span className="font-bold text-orange-400 text-xs sm:text-sm">
                {payload.velocityCount} attempts
              </span>
            </div>
            <input
              type="range"
              min="1"
              max="20"
              step="1"
              value={payload.velocityCount}
              onChange={(e) => onChangePayload({ ...payload, velocityCount: Number(e.target.value) })}
              className="w-full h-1.5 bg-[#1A1A1A] rounded-lg appearance-none cursor-pointer accent-orange-500"
            />
            <div className="flex justify-between text-[9px] text-gray-500">
              <span>1 (Normal)</span>
              <span>5 (Spike)</span>
              <span>20 (Bot attack)</span>
            </div>
          </div>

          {/* Device Fingerprint Trust */}
          <div className="p-3 rounded bg-[#0F0F12] border border-[#222222] space-y-1.5">
            <div className="flex justify-between items-center text-xs">
              <label className="text-[11px] text-gray-400 font-bold uppercase">Device Trust Metric (0.00 to 1.00)</label>
              <span className="font-bold text-purple-400 text-xs sm:text-sm">
                {payload.deviceFingerprintScore.toFixed(2)}
              </span>
            </div>
            <input
              type="range"
              min="0"
              max="1"
              step="0.02"
              value={payload.deviceFingerprintScore}
              onChange={(e) =>
                onChangePayload({ ...payload, deviceFingerprintScore: Number(e.target.value) })
              }
              className="w-full h-1.5 bg-[#1A1A1A] rounded-lg appearance-none cursor-pointer accent-purple-500"
            />
            <div className="flex justify-between text-[9px] text-gray-500">
              <span>0.00 (Bot/Emulated)</span>
              <span>0.50 (New Device)</span>
              <span>1.00 (Trusted HW)</span>
            </div>
          </div>
        </div>

        {/* Categorical & Boolean Toggles */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
          <div>
            <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Merchant Category</label>
            <select
              value={payload.merchantCategory}
              onChange={(e) => onChangePayload({ ...payload, merchantCategory: e.target.value })}
              className="w-full px-2.5 py-1.5 text-xs rounded border border-[#222222] bg-[#0F0F12] text-white focus:outline-hidden focus:border-red-500"
            >
              <option value="Crypto Exchange / Digital Assets">Crypto Exchange / Digital Assets (High Risk)</option>
              <option value="Hotels & International Travel">Hotels & International Travel</option>
              <option value="Electronics / High Resale Value">Electronics / High Resale Value</option>
              <option value="Digital Subscriptions / Testing">Digital Subscriptions / Testing</option>
              <option value="Food & Beverage / Daily Commute">Food & Beverage / Daily Commute</option>
              <option value="Gaming / Virtual Items">Gaming / Virtual Items</option>
            </select>
          </div>

          <div>
            <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Time of Attempt</label>
            <select
              value={payload.timeOfAttempt}
              onChange={(e) => onChangePayload({ ...payload, timeOfAttempt: e.target.value })}
              className="w-full px-2.5 py-1.5 text-xs rounded border border-[#222222] bg-[#0F0F12] text-white focus:outline-hidden focus:border-red-500"
            >
              <option value="02:40 AM local time">02:40 AM (Midnight Off-Hours)</option>
              <option value="08:15 AM local time">08:15 AM (Morning Regular)</option>
              <option value="01:30 PM local time">01:30 PM (Midday Standard)</option>
              <option value="11:45 PM local time">11:45 PM (Late Evening)</option>
            </select>
          </div>

          <div className="flex flex-col justify-end space-y-1.5 text-xs">
            <label className="flex items-center space-x-2 text-gray-300 cursor-pointer">
              <input
                type="checkbox"
                checked={payload.isEmulatedBrowser}
                onChange={(e) => onChangePayload({ ...payload, isEmulatedBrowser: e.target.checked })}
                className="w-3.5 h-3.5 rounded bg-[#1A1A1A] border-[#333] text-red-600 focus:ring-0"
              />
              <span className="text-[11px]">Headless / Emulated Browser</span>
            </label>

            <label className="flex items-center space-x-2 text-gray-300 cursor-pointer">
              <input
                type="checkbox"
                checked={payload.isTorOrVpn}
                onChange={(e) => onChangePayload({ ...payload, isTorOrVpn: e.target.checked })}
                className="w-3.5 h-3.5 rounded bg-[#1A1A1A] border-[#333] text-red-600 focus:ring-0"
              />
              <span className="text-[11px]">Tor Exit Node / Anonymizing VPN</span>
            </label>
          </div>
        </div>
      </div>
    </div>
  );
};

