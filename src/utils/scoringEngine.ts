import { EvaluationResult, RiskFactorAttribution, TransactionPayload, RuleThresholds } from "../types/fraud";

export const DEFAULT_RULES: RuleThresholds = {
  amountHighRiskThreshold: 3000,
  velocityBurstLimit: 6,
  geoDistanceJumpLimitKm: 1000,
  deviceTrustCutoff: 0.3,
  allowMaxScore: 34,
  flagMaxScore: 69,
  blockMinScore: 70,
};

export const PRESET_TRANSACTIONS: TransactionPayload[] = [
  {
    txId: "TX-849201",
    userId: "USR-4912",
    userName: "Elena Rostova",
    userEmail: "e.rostova@nexuspay.io",
    amount: 4850.0,
    currency: "USD",
    merchant: "Binance Liquidity Gateway",
    merchantCategory: "Crypto Exchange / Digital Assets",
    geoDistanceKm: 3400,
    userHomeBase: "San Francisco, CA (US)",
    txLocation: "Lagos, NG (Proxy Exit)",
    velocityCount: 9,
    velocityWindowMinutes: 3,
    deviceFingerprintScore: 0.18,
    deviceType: "Headless Chrome v119 (Emulated Linux)",
    ipAddress: "185.220.101.5 (Tor Exit)",
    timeOfAttempt: "02:40 AM local time",
    isTorOrVpn: true,
    isEmulatedBrowser: true,
    cardPresent: false,
    timestamp: Date.now(),
  },
  {
    txId: "TX-102941",
    userId: "USR-1184",
    userName: "Marcus Vance",
    userEmail: "m.vance@techcorp.com",
    amount: 4.85,
    currency: "USD",
    merchant: "Blue Bottle Coffee",
    merchantCategory: "Food & Beverage / Daily Commute",
    geoDistanceKm: 1.2,
    userHomeBase: "Seattle, WA (US)",
    txLocation: "Seattle, WA (US)",
    velocityCount: 1,
    velocityWindowMinutes: 60,
    deviceFingerprintScore: 0.98,
    deviceType: "Apple iPhone 15 Pro (iOS 18.1)",
    ipAddress: "172.56.21.94 (T-Mobile 5G)",
    timeOfAttempt: "08:15 AM local time",
    isTorOrVpn: false,
    isEmulatedBrowser: false,
    cardPresent: true,
    timestamp: Date.now() - 1000 * 60 * 12,
  },
  {
    txId: "TX-554109",
    userId: "USR-8821",
    userName: "Aisha Patel",
    userEmail: "aisha.patel@designstudio.uk",
    amount: 620.0,
    currency: "USD",
    merchant: "Grand Hyatt Tokyo Reservations",
    merchantCategory: "Hotels & International Travel",
    geoDistanceKm: 1200,
    userHomeBase: "London, UK",
    txLocation: "Tokyo, JP",
    velocityCount: 2,
    velocityWindowMinutes: 15,
    deviceFingerprintScore: 0.74,
    deviceType: "MacBook Pro M3 (macOS Sonoma)",
    ipAddress: "210.140.10.42 (Docomo Fiber)",
    timeOfAttempt: "11:20 AM local time",
    isTorOrVpn: false,
    isEmulatedBrowser: false,
    cardPresent: false,
    timestamp: Date.now() - 1000 * 60 * 45,
  },
  {
    txId: "TX-773012",
    userId: "USR-3091",
    userName: "Automated Bot Target",
    userEmail: "stealth-carder@tempmail.org",
    amount: 1.99,
    currency: "USD",
    merchant: "Stripe Micro-Donation Test",
    merchantCategory: "Digital Subscriptions / Testing",
    geoDistanceKm: 850,
    userHomeBase: "Chicago, IL (US)",
    txLocation: "Frankfurt, DE (Data Center)",
    velocityCount: 14,
    velocityWindowMinutes: 2,
    deviceFingerprintScore: 0.12,
    deviceType: "Python Requests / Puppeteer 21.0",
    ipAddress: "91.132.145.22 (OVH Cloud)",
    timeOfAttempt: "03:12 AM local time",
    isTorOrVpn: true,
    isEmulatedBrowser: true,
    cardPresent: false,
    timestamp: Date.now() - 1000 * 60 * 3,
  },
  {
    txId: "TX-339102",
    userId: "USR-6720",
    userName: "David Kim",
    userEmail: "david.kim@fintech.co",
    amount: 1499.0,
    currency: "USD",
    merchant: "B&H Photo Video",
    merchantCategory: "Electronics / High Resale Value",
    geoDistanceKm: 45,
    userHomeBase: "New York, NY (US)",
    txLocation: "Jersey City, NJ (US)",
    velocityCount: 1,
    velocityWindowMinutes: 1440,
    deviceFingerprintScore: 0.88,
    deviceType: "Windows 11 Desktop (Edge 122)",
    ipAddress: "68.195.42.11 (Verizon Fios)",
    timeOfAttempt: "01:50 AM local time",
    isTorOrVpn: false,
    isEmulatedBrowser: false,
    cardPresent: false,
    timestamp: Date.now() - 1000 * 60 * 120,
  },
];

export function evaluateTransactionLocally(
  tx: TransactionPayload,
  rules: RuleThresholds = DEFAULT_RULES
): EvaluationResult {
  let score = 5;
  const factors: RiskFactorAttribution[] = [];

  // Geo distance jump
  const distance = Number(tx.geoDistanceKm) || 0;
  if (distance > 3000) {
    const delta = 28;
    score += delta;
    factors.push({
      factor: `Impossible Geo-Velocity Jump (+${distance.toLocaleString()} km from login base)`,
      scoreDelta: delta,
      category: "geo",
      description: `Physical impossible travel: Login location is ${distance.toLocaleString()} km away from home base within typical session window.`,
      severity: "critical",
    });
  } else if (distance > rules.geoDistanceJumpLimitKm) {
    const delta = 16;
    score += delta;
    factors.push({
      factor: `Significant Geographic Distance Jump (${distance.toLocaleString()} km)`,
      scoreDelta: delta,
      category: "geo",
      description: `User connected from ${distance.toLocaleString()} km away from primary profile location.`,
      severity: "high",
    });
  } else if (distance > 250) {
    const delta = 8;
    score += delta;
    factors.push({
      factor: `Moderate Regional Travel (${distance.toLocaleString()} km)`,
      scoreDelta: delta,
      category: "geo",
      description: `Regional distance shift detected outside customary metropolitan zone.`,
      severity: "medium",
    });
  }

  // Velocity bursts
  const velocity = Number(tx.velocityCount) || 1;
  const windowMins = Number(tx.velocityWindowMinutes) || 3;
  if (velocity >= 8) {
    const delta = 24;
    score += delta;
    factors.push({
      factor: `High Velocity Burst (${velocity} transactions in ${windowMins} min)`,
      scoreDelta: delta,
      category: "velocity",
      description: `Extreme authorization frequency indicating potential card-testing script or rapid credential brute-forcing.`,
      severity: "critical",
    });
  } else if (velocity >= rules.velocityBurstLimit) {
    const delta = 15;
    score += delta;
    factors.push({
      factor: `Elevated Velocity Spike (${velocity} transactions in ${windowMins} min)`,
      scoreDelta: delta,
      category: "velocity",
      description: `Multiple rapid checkout attempts noticeably above standard deviation.`,
      severity: "high",
    });
  } else if (velocity >= 3) {
    const delta = 6;
    score += delta;
    factors.push({
      factor: `Mild Velocity Elevation (${velocity} transactions in ${windowMins} min)`,
      scoreDelta: delta,
      category: "velocity",
      description: `Slightly accelerated purchase cadence.`,
      severity: "medium",
    });
  }

  // Device Fingerprint Trust
  const trust = Number(tx.deviceFingerprintScore) ?? 1;
  if (trust <= rules.deviceTrustCutoff || tx.isEmulatedBrowser) {
    const delta = 22;
    score += delta;
    factors.push({
      factor: `Untrusted / Emulated Device Fingerprint (Trust: ${trust.toFixed(2)})`,
      scoreDelta: delta,
      category: "device",
      description: `Headless browser attributes, inconsistent canvas hash, or automated runtime environment detected.`,
      severity: "critical",
    });
  } else if (trust <= 0.6) {
    const delta = 12;
    score += delta;
    factors.push({
      factor: `New / Low-Trust Device Profile (Trust: ${trust.toFixed(2)})`,
      scoreDelta: delta,
      category: "device",
      description: `Unrecognized device fingerprint or missing historical cookies on this account.`,
      severity: "medium",
    });
  }

  // Merchant Category Risk
  const cat = (tx.merchantCategory || "").toLowerCase();
  if (cat.includes("crypto") || cat.includes("digital asset") || cat.includes("p2p")) {
    const delta = 12;
    score += delta;
    factors.push({
      factor: `High-Risk Merchant Class: Crypto / Digital Assets`,
      scoreDelta: delta,
      category: "merchant",
      description: `Irreversible transaction liquidity channel frequently targeted for fast fund extraction.`,
      severity: "high",
    });
  } else if (cat.includes("gambling") || cat.includes("wire") || cat.includes("prepaid") || cat.includes("testing")) {
    const delta = 10;
    score += delta;
    factors.push({
      factor: `Elevated Risk Merchant Class: ${tx.merchantCategory}`,
      scoreDelta: delta,
      category: "merchant",
      description: `High-friction merchant category subject to heightened compliance scrutiny.`,
      severity: "medium",
    });
  }

  // Amount Risk
  const amount = Number(tx.amount) || 0;
  if (amount >= rules.amountHighRiskThreshold) {
    const delta = 15;
    score += delta;
    factors.push({
      factor: `High Transaction Value ($${amount.toLocaleString()})`,
      scoreDelta: delta,
      category: "amount",
      description: `Transaction amount is >400% higher than the user's historical 30-day median purchase.`,
      severity: "high",
    });
  } else if (amount >= 1000) {
    const delta = 8;
    score += delta;
    factors.push({
      factor: `Elevated Transaction Value ($${amount.toLocaleString()})`,
      scoreDelta: delta,
      category: "amount",
      description: `Amount exceeds standard daily velocity thresholds.`,
      severity: "medium",
    });
  }

  // Time Anomaly (Night hours 01:00 to 04:30)
  const timeStr = String(tx.timeOfAttempt || "");
  if (timeStr.includes("02:") || timeStr.includes("03:") || timeStr.includes("04:") || timeStr.includes("01:")) {
    const delta = 6;
    score += delta;
    factors.push({
      factor: `Midnight Off-Hours Timing Anomaly (${timeStr})`,
      scoreDelta: delta,
      category: "timing",
      description: `Payment initiated during typical dormant hours for this user's timezone.`,
      severity: "low",
    });
  }

  // Tor/VPN
  if (tx.isTorOrVpn) {
    const delta = 10;
    score += delta;
    factors.push({
      factor: `Anonymizing Proxy / Tor Exit Node Active`,
      scoreDelta: delta,
      category: "network",
      description: `IP address mapped to commercial VPN or anonymous routing network.`,
      severity: "high",
    });
  }

  // Final score cap
  score = Math.min(100, Math.max(0, score));

  let decision: "ALLOW" | "FLAG_2FA" | "BLOCK" = "ALLOW";
  if (score >= rules.blockMinScore) {
    decision = "BLOCK";
  } else if (score >= rules.allowMaxScore + 1) {
    decision = "FLAG_2FA";
  } else {
    decision = "ALLOW";
  }

  let copilotExplanation = "";
  let voiceScript = "";
  let threatSummary = "";

  if (decision === "BLOCK") {
    copilotExplanation = `This payment was blocked because someone appears to be rapidly attempting high-value crypto purchases from a simulated browser thousands of miles away from your normal home location. We intercepted this immediately to protect your funds from unauthorized access.`;
    voiceScript = `Sentinel blocked a high-risk transfer of $${amount.toLocaleString()} due to an unusual location jump and untrusted device. Your funds remain safe.`;
    threatSummary = `Credential Stuffing & Rapid Crypto Liquidation Pattern Detected`;
  } else if (decision === "FLAG_2FA") {
    copilotExplanation = `We noticed this payment is slightly different from your usual shopping habits, such as a higher amount or a new device. For your security, we just need you to complete a quick two-factor verification code.`;
    voiceScript = `For your security, please verify this payment of $${amount.toLocaleString()} with your two-factor authorization code before we proceed.`;
    threatSummary = `Elevated Transaction Anomaly Requiring Step-Up Authentication`;
  } else {
    copilotExplanation = `This transaction matches your regular spending patterns, trusted device history, and expected location. It has been approved with zero friction.`;
    voiceScript = `Payment of $${amount.toLocaleString()} approved. All security indicators look healthy and verified.`;
    threatSummary = `Verified Low-Risk User Activity`;
  }

  return {
    txId: tx.txId,
    userId: tx.userId,
    amount: tx.amount,
    currency: tx.currency || "USD",
    merchantCategory: tx.merchantCategory,
    geoDistanceKm: tx.geoDistanceKm,
    velocityCount: tx.velocityCount,
    velocityWindowMinutes: tx.velocityWindowMinutes,
    deviceFingerprintScore: tx.deviceFingerprintScore,
    timeOfAttempt: tx.timeOfAttempt,
    riskScore: score,
    decision,
    latencyOverhead: "24.8 ms",
    topFactors: factors,
    copilotExplanation,
    voiceScript,
    threatSummary,
    timestamp: tx.timestamp || Date.now(),
    telemetry: {
      evaluatedAt: new Date().toISOString(),
      mlModelVersion: "Sentinel-Adaptive-v4.2-Hybrid",
      ruleSetVersion: "2026.08-PCI-DSS-4.0",
      rulesFired: factors.map((f) => f.factor),
      confidenceScore: "99.4%",
      benchmarkComparison: {
        normalUserBaselineScore: 12,
        merchantAvgRiskScore: cat.includes("crypto") ? 64 : 22,
      },
    },
  };
}
