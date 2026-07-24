import { ChartAnalysisResult, MarketAlert, AssistantSettings, AlertType, AlertSeverity } from '../types';

/**
 * Evaluates the latest scan result against previous scan history and settings
 * to generate actionable real-time market alerts.
 */
export function evaluateMarketAlerts(
  current: ChartAnalysisResult,
  previous: ChartAnalysisResult | null,
  settings: AssistantSettings
): MarketAlert[] {
  const alerts: MarketAlert[] = [];
  const now = new Date().toISOString();
  const pair = current.screenAnalysis.pair || 'Chart';
  const tf = current.screenAnalysis.timeframe || 'M15';

  // Helper to generate unique ID
  const makeId = (prefix: string) => `${prefix}-${Date.now()}-${Math.floor(Math.random() * 1000)}`;

  // 1. SETUP IDENTIFIED ALERT
  if (
    settings.alertOnSetupIdentified &&
    (current.aiDecision === 'BUY' || current.aiDecision === 'SELL') &&
    (!previous || previous.aiDecision !== current.aiDecision)
  ) {
    const isBuy = current.aiDecision === 'BUY';
    const prob = current.breakoutAnalysis.realBreakoutProbability;

    alerts.push({
      id: makeId('setup'),
      timestamp: now,
      type: 'SETUP_IDENTIFIED',
      severity: 'CRITICAL',
      title: `${isBuy ? 'BULLISH' : 'BEARISH'} SETUP IDENTIFIED: ${current.aiDecision} ${pair}`,
      pair,
      timeframe: tf,
      summary: `Confirmed ${current.aiDecision} signal detected on ${pair} (${tf}). Entry Zone: ${current.tradingAdvice.entryZone}.`,
      details: [
        `AI Decision: ${current.aiDecision}`,
        `Real Breakout Probability: ${prob}%`,
        `Entry Zone: ${current.tradingAdvice.entryZone}`,
        `Stop Loss: ${current.tradingAdvice.stopLoss} | Take Profit: ${current.tradingAdvice.takeProfit}`,
        `R:R Ratio: ${current.tradingAdvice.riskRewardRatio}`,
        `Primary Reason: ${current.tradingAdvice.reasons[0] || 'High probability structural confluence.'}`
      ],
      isRead: false,
      newValue: current.aiDecision
    });
  }

  // 2. SETUP INVALIDATED ALERT
  if (
    settings.alertOnSetupInvalidated &&
    previous &&
    (previous.aiDecision === 'BUY' || previous.aiDecision === 'SELL') &&
    (current.aiDecision === 'NO TRADE' || current.aiDecision === 'WAIT' || current.breakoutAnalysis.fakeBreakoutProbability >= 65)
  ) {
    alerts.push({
      id: makeId('inval'),
      timestamp: now,
      type: 'SETUP_INVALIDATED',
      severity: 'HIGH',
      title: `SETUP INVALIDATED: ${pair} (${tf})`,
      pair,
      timeframe: tf,
      summary: `Previous ${previous.aiDecision} setup on ${pair} is no longer valid. Fake breakout probability rose to ${current.breakoutAnalysis.fakeBreakoutProbability}%.`,
      details: [
        `Previous Signal: ${previous.aiDecision} -> New Signal: ${current.aiDecision}`,
        `Fake Breakout Probability: ${current.breakoutAnalysis.fakeBreakoutProbability}%`,
        `Invalidation Reason: ${current.tradingAdvice.reasons[0] || 'Structure invalidated or momentum faded.'}`,
        `Capital Preservation Directive: Do not enter or exit invalid positions immediately.`
      ],
      isRead: false,
      previousValue: previous.aiDecision,
      newValue: current.aiDecision
    });
  }

  // 3. MARKET CONDITION / STRUCTURE CHANGED ALERT
  if (settings.alertOnConditionChange && previous) {
    const trendChanged = previous.screenAnalysis.trend !== current.screenAnalysis.trend;
    const structureChanged =
      previous.screenAnalysis.marketStructure !== current.screenAnalysis.marketStructure &&
      (current.screenAnalysis.marketStructure.toLowerCase().includes('choch') ||
        current.screenAnalysis.marketStructure.toLowerCase().includes('bos') ||
        current.screenAnalysis.marketStructure.toLowerCase().includes('order block') ||
        current.screenAnalysis.marketStructure.toLowerCase().includes('sweep'));

    if (trendChanged || structureChanged) {
      alerts.push({
        id: makeId('cond'),
        timestamp: now,
        type: 'CONDITION_CHANGED',
        severity: 'INFO',
        title: `MARKET STRUCTURE SHIFT: ${pair} (${tf})`,
        pair,
        timeframe: tf,
        summary: trendChanged
          ? `Trend shifted from ${previous.screenAnalysis.trend} to ${current.screenAnalysis.trend}.`
          : `Market Structure event: ${current.screenAnalysis.marketStructure}`,
        details: [
          `New Trend: ${current.screenAnalysis.trend}`,
          `Market Structure: ${current.screenAnalysis.marketStructure}`,
          `Liquidity Sweep: ${current.screenAnalysis.liquiditySweep}`,
          `S/R Zone: Support ${current.screenAnalysis.support} | Resistance ${current.screenAnalysis.resistance}`
        ],
        isRead: false,
        previousValue: previous.screenAnalysis.trend,
        newValue: current.screenAnalysis.trend
      });
    }
  }

  // 4. RISK WARNING ALERT
  if (
    settings.alertOnRiskWarning &&
    (current.screenAnalysis.riskLevel === 'HIGH' ||
      current.screenAnalysis.riskLevel === 'EXTREME' ||
      current.breakoutAnalysis.fakeBreakoutProbability >= 75)
  ) {
    // Prevent spam if previous was already high risk unless fake breakout is extreme
    if (!previous || previous.screenAnalysis.riskLevel !== current.screenAnalysis.riskLevel || current.breakoutAnalysis.fakeBreakoutProbability >= 75) {
      alerts.push({
        id: makeId('risk'),
        timestamp: now,
        type: 'RISK_WARNING',
        severity: current.screenAnalysis.riskLevel === 'EXTREME' ? 'CRITICAL' : 'WARNING',
        title: `HIGH RISK WARNING: ${pair}`,
        pair,
        timeframe: tf,
        summary: `Market condition exhibits ${current.screenAnalysis.riskLevel} risk level. Fake Breakout Probability is ${current.breakoutAnalysis.fakeBreakoutProbability}%.`,
        details: [
          `Risk Level: ${current.screenAnalysis.riskLevel}`,
          `Fake Breakout Probability: ${current.breakoutAnalysis.fakeBreakoutProbability}%`,
          `Condition: ${current.screenAnalysis.currentMarketCondition}`,
          `Capital Safety Advice: Avoid trading in noisy / unpredictable market structure.`
        ],
        isRead: false
      });
    }
  }

  return alerts;
}
