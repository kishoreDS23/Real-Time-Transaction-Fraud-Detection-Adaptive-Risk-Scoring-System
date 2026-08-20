import React from "react";
import { X, Sliders, Check, RotateCcw, Shield } from "lucide-react";
import { RuleThresholds } from "../types/fraud";
import { DEFAULT_RULES } from "../utils/scoringEngine";

interface RulesConfigModalProps {
  isOpen: boolean;
  onClose: () => void;
  rules: RuleThresholds;
  onSaveRules: (newRules: RuleThresholds) => void;
}

export const RulesConfigModal: React.FC<RulesConfigModalProps> = ({
  isOpen,
  onClose,
  rules,
  onSaveRules,
}) => {
  const [localRules, setLocalRules] = React.useState<RuleThresholds>(rules);

  React.useEffect(() => {
    setLocalRules(rules);
  }, [rules]);

  if (!isOpen) return null;

  const handleSave = () => {
    onSaveRules(localRules);
    onClose();
  };

  const handleReset = () => {
    setLocalRules(DEFAULT_RULES);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xs font-mono">
      <div className="bg-[#0A0A0C] w-full max-w-lg rounded shadow-2xl border border-[#1A1A1A] overflow-hidden flex flex-col max-h-[90vh]">
        <div className="px-5 py-3.5 bg-[#0F0F12] text-white flex items-center justify-between border-b border-[#1A1A1A]">
          <div className="flex items-center space-x-2.5">
            <Sliders className="w-4 h-4 text-red-500" />
            <div>
              <h2 className="text-xs sm:text-sm font-bold uppercase tracking-wider">Adaptive Risk Threshold Config</h2>
              <p className="text-[10px] text-gray-500">CUSTOMIZE SCORING BOUNDARIES & ANOMALY SENSITIVITY</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1 text-gray-400 hover:text-white rounded hover:bg-[#1A1A1A] transition-colors">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto space-y-4 bg-[#0A0A0C]">
          {/* Decision Cut-offs */}
          <div className="p-3.5 rounded bg-[#0F0F12] border border-[#222222] space-y-3">
            <h3 className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
              Classification Score Boundaries (0–100)
            </h3>

            <div>
              <div className="flex justify-between text-xs text-gray-300 mb-1">
                <span className="text-[11px]">ALLOW Upper Bound (0 to {localRules.allowMaxScore}):</span>
                <span className="font-bold text-emerald-400">{localRules.allowMaxScore} pts</span>
              </div>
              <input
                type="range"
                min="20"
                max="45"
                value={localRules.allowMaxScore}
                onChange={(e) => setLocalRules({ ...localRules, allowMaxScore: Number(e.target.value) })}
                className="w-full h-1.5 bg-[#1A1A1A] rounded appearance-none cursor-pointer accent-emerald-500"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs text-gray-300 mb-1">
                <span className="text-[11px]">BLOCK Minimum Score ({localRules.blockMinScore} to 100):</span>
                <span className="font-bold text-red-400">{localRules.blockMinScore} pts</span>
              </div>
              <input
                type="range"
                min="55"
                max="85"
                value={localRules.blockMinScore}
                onChange={(e) => setLocalRules({ ...localRules, blockMinScore: Number(e.target.value) })}
                className="w-full h-1.5 bg-[#1A1A1A] rounded appearance-none cursor-pointer accent-red-500"
              />
              <p className="text-[10px] text-gray-500 mt-1">
                Transactions between {localRules.allowMaxScore + 1} and {localRules.blockMinScore - 1} trigger FLAG_2FA.
              </p>
            </div>
          </div>

          {/* Anomaly Triggers */}
          <div className="p-3.5 rounded bg-[#0F0F12] border border-[#222222] space-y-3">
            <h3 className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
              Anomaly Sensitivity Limits
            </h3>

            <div>
              <div className="flex justify-between text-xs text-gray-300 mb-1">
                <span className="text-[11px]">High Amount Risk Threshold ($):</span>
                <span className="font-bold text-red-400">${localRules.amountHighRiskThreshold}</span>
              </div>
              <input
                type="range"
                min="1000"
                max="8000"
                step="500"
                value={localRules.amountHighRiskThreshold}
                onChange={(e) =>
                  setLocalRules({ ...localRules, amountHighRiskThreshold: Number(e.target.value) })
                }
                className="w-full h-1.5 bg-[#1A1A1A] rounded appearance-none cursor-pointer accent-red-500"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs text-gray-300 mb-1">
                <span className="text-[11px]">Velocity Burst Limit (attempts / 3 min):</span>
                <span className="font-bold text-orange-400">{localRules.velocityBurstLimit} attempts</span>
              </div>
              <input
                type="range"
                min="3"
                max="10"
                value={localRules.velocityBurstLimit}
                onChange={(e) =>
                  setLocalRules({ ...localRules, velocityBurstLimit: Number(e.target.value) })
                }
                className="w-full h-1.5 bg-[#1A1A1A] rounded appearance-none cursor-pointer accent-orange-500"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs text-gray-300 mb-1">
                <span className="text-[11px]">Geo Jump Limit (km):</span>
                <span className="font-bold text-red-400">{localRules.geoDistanceJumpLimitKm} km</span>
              </div>
              <input
                type="range"
                min="500"
                max="3000"
                step="250"
                value={localRules.geoDistanceJumpLimitKm}
                onChange={(e) =>
                  setLocalRules({ ...localRules, geoDistanceJumpLimitKm: Number(e.target.value) })
                }
                className="w-full h-1.5 bg-[#1A1A1A] rounded appearance-none cursor-pointer accent-red-500"
              />
            </div>
          </div>
        </div>

        <div className="px-5 py-3 bg-[#0F0F12] border-t border-[#1A1A1A] flex items-center justify-between">
          <button
            onClick={handleReset}
            className="inline-flex items-center space-x-1 text-[11px] font-bold uppercase text-gray-400 hover:text-white transition-colors"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Reset Defaults</span>
          </button>

          <div className="flex items-center space-x-2">
            <button
              onClick={onClose}
              className="px-3 py-1.5 text-[11px] font-bold uppercase rounded border border-[#222222] bg-[#0A0A0C] hover:bg-[#1A1A1A] text-gray-300 hover:text-white"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              className="inline-flex items-center space-x-1 px-3 py-1.5 text-[11px] font-bold uppercase rounded bg-red-600 hover:bg-red-700 text-white"
            >
              <Check className="w-3 h-3" />
              <span>Apply Rules</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
