export type DecisionType = "ALLOW" | "FLAG_2FA" | "BLOCK";

export interface RiskFactorAttribution {
  factor: string;
  scoreDelta: number;
  category: "geo" | "velocity" | "device" | "amount" | "merchant" | "timing" | "network" | "behavior";
  description: string;
  severity: "critical" | "high" | "medium" | "low" | "neutral";
}

export interface TransactionPayload {
  txId: string;
  userId: string;
  userEmail?: string;
  userName?: string;
  amount: number;
  currency: string;
  merchant: string;
  merchantCategory: string;
  geoDistanceKm: number;
  userHomeBase?: string;
  txLocation?: string;
  velocityCount: number;
  velocityWindowMinutes: number;
  deviceFingerprintScore: number; // 0.0 - 1.0
  deviceType?: string;
  ipAddress?: string;
  timeOfAttempt: string;
  isTorOrVpn?: boolean;
  isEmulatedBrowser?: boolean;
  cardPresent?: boolean;
  timestamp?: number;
}

export interface TelemetryBenchmark {
  normalUserBaselineScore: number;
  merchantAvgRiskScore: number;
}

export interface EvaluationTelemetry {
  evaluatedAt: string;
  mlModelVersion: string;
  ruleSetVersion: string;
  rulesFired: string[];
  confidenceScore: string;
  benchmarkComparison: TelemetryBenchmark;
}

export interface EvaluationResult {
  txId: string;
  userId: string;
  amount: number;
  currency: string;
  merchantCategory: string;
  geoDistanceKm: number;
  velocityCount: number;
  velocityWindowMinutes: number;
  deviceFingerprintScore: number;
  timeOfAttempt: string;
  riskScore: number; // 0 to 100
  decision: DecisionType;
  latencyOverhead: string;
  topFactors: RiskFactorAttribution[];
  copilotExplanation: string;
  voiceScript: string;
  threatSummary?: string;
  timestamp: number;
  telemetry: EvaluationTelemetry;
}

export interface ChatMessage {
  id: string;
  sender: "user" | "copilot" | "system";
  text: string;
  voiceScript?: string;
  timestamp: number;
  suggestedPrompts?: string[];
}

export interface RuleThresholds {
  amountHighRiskThreshold: number; // e.g. 3000
  velocityBurstLimit: number; // e.g. 5
  geoDistanceJumpLimitKm: number; // e.g. 1000
  deviceTrustCutoff: number; // e.g. 0.3
  allowMaxScore: number; // 34
  flagMaxScore: number; // 69
  blockMinScore: number; // 70
}

export interface SecurityAlert {
  id: string;
  txId: string;
  incidentId: string;
  recipientEmail: string;
  subject: string;
  riskScore: number;
  decision: DecisionType;
  amount: number;
  currency: string;
  timestamp: string;
  status: "QUEUED" | "SENDING" | "DISPATCHED" | "FAILED";
  messageId: string;
  digest: string;
  notes?: string;
  factorsCount: number;
}
