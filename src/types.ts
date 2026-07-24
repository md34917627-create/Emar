export type AIDecision = 'BUY' | 'SELL' | 'WAIT' | 'NO TRADE';

export type RiskLevel = 'LOW' | 'MEDIUM' | 'HIGH' | 'EXTREME';

export type TrendType = 'BULLISH' | 'BEARISH' | 'SIDEWAYS' | 'UNCLEAR';

export type AlertType = 'SETUP_IDENTIFIED' | 'CONDITION_CHANGED' | 'SETUP_INVALIDATED' | 'RISK_WARNING';
export type AlertSeverity = 'CRITICAL' | 'HIGH' | 'INFO' | 'WARNING';

export interface MarketAlert {
  id: string;
  timestamp: string;
  type: AlertType;
  severity: AlertSeverity;
  title: string;
  pair: string;
  timeframe: string;
  summary: string;
  details: string[];
  isRead: boolean;
  previousValue?: string;
  newValue?: string;
}

export interface ScreenAnalysis {
  pair: string;
  timeframe: string;
  currentMarketCondition: string;
  trend: TrendType | string;
  support: string;
  resistance: string;
  marketStructure: string;
  liquiditySweep: string;
  breakoutStatus: string;
  retestConfirmation: string;
  riskLevel: RiskLevel | string;
}

export interface BreakoutAnalysis {
  realBreakoutProbability: number;
  fakeBreakoutProbability: number;
}

export interface TradingAdvice {
  entryZone: string;
  stopLoss: string;
  takeProfit: string;
  riskRewardRatio: string;
  reasons: string[];
}

export interface ChartAnalysisResult {
  id: string;
  timestamp: string;
  screenAnalysis: ScreenAnalysis;
  aiDecision: AIDecision;
  breakoutAnalysis: BreakoutAnalysis;
  tradingAdvice: TradingAdvice;
  isInsufficientData: boolean;
  bengaliSummary?: string;
  imageUri?: string;
  rawResponse?: string;
  confidenceScore?: number;
}

export interface AssistantSettings {
  monitoringInterval: number; // in seconds
  voiceAlerts: boolean;
  soundAlerts: boolean;
  voiceLanguage: 'BN' | 'EN';
  desktopNotifications: boolean;
  alertOnSetupIdentified: boolean;
  alertOnSetupInvalidated: boolean;
  alertOnConditionChange: boolean;
  alertOnRiskWarning: boolean;
  riskTolerance: 'CONSERVATIVE' | 'BALANCED' | 'AGGRESSIVE';
  autoAnalyzeOnScreenChange: boolean;
  minConfidenceThreshold: number; // e.g. 70
  minBreakoutProbability: number; // e.g. 65
}

export interface SampleChartPreset {
  id: string;
  title: string;
  platform: 'TradingView' | 'MT5' | 'Binance' | 'Bybit';
  pair: string;
  timeframe: string;
  description: string;
  imageUrl: string;
  expectedDecision: AIDecision;
}
