import React from 'react';
import {
  ShieldAlert,
  TrendingUp,
  TrendingDown,
  MinusCircle,
  AlertCircle,
  BarChart3,
  CheckCircle2,
  XCircle,
  ArrowRight,
  Sparkles,
  Zap,
  Target,
  Clock,
  Layers,
  Crosshair,
  Activity,
  AlertTriangle,
  Volume2,
} from 'lucide-react';
import { ChartAnalysisResult, AIDecision } from '../types';
import { soundEngine } from '../utils/audioAlerts';
import { ChartOverlayView } from './ChartOverlayView';

interface AnalysisDashboardProps {
  analysis: ChartAnalysisResult | null;
  isAnalyzing: boolean;
}

export const AnalysisDashboard: React.FC<AnalysisDashboardProps> = ({
  analysis,
  isAnalyzing,
}) => {
  if (isAnalyzing) {
    return (
      <div className="glass rounded-2xl p-8 text-center text-zinc-400 flex flex-col items-center justify-center gap-4 min-h-[420px]">
        <div className="relative">
          <div className="w-16 h-16 rounded-full border-4 border-blue-500/20 border-t-blue-500 animate-spin" />
          <Sparkles className="w-6 h-6 text-blue-400 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 animate-pulse" />
        </div>
        <div>
          <h3 className="text-lg font-bold text-white tracking-tight">Analyzing Chart Screen...</h3>
          <p className="text-xs text-zinc-400 mt-1 max-w-sm">
            Evaluating Market Structure (BOS, ChoCh, Order Blocks), S/R liquidity levels, and Breakout probability...
          </p>
        </div>
      </div>
    );
  }

  if (!analysis) {
    return (
      <div className="glass rounded-2xl p-8 text-center text-zinc-500 flex flex-col items-center justify-center gap-3 min-h-[420px]">
        <div className="w-16 h-16 rounded-2xl bg-zinc-950 border border-zinc-800 flex items-center justify-center text-zinc-600">
          <BarChart3 className="w-8 h-8" />
        </div>
        <div>
          <h3 className="text-base font-semibold text-zinc-300">Ready for Live Analysis</h3>
          <p className="text-xs text-zinc-500 max-w-sm mt-1">
            Start screen sharing or select a sample preset to trigger real-time AI decision analysis and alert detection.
          </p>
        </div>
      </div>
    );
  }

  const {
    screenAnalysis,
    aiDecision,
    breakoutAnalysis,
    tradingAdvice,
    isInsufficientData,
    timestamp,
  } = analysis;

  const getDecisionColor = (dec: AIDecision) => {
    switch (dec) {
      case 'BUY':
        return 'text-emerald-500 drop-shadow-[0_0_30px_rgba(16,185,129,0.4)]';
      case 'SELL':
        return 'text-rose-500 drop-shadow-[0_0_30px_rgba(244,63,94,0.4)]';
      case 'WAIT':
        return 'text-blue-500 drop-shadow-[0_0_30px_rgba(59,130,246,0.4)]';
      case 'NO TRADE':
      default:
        return 'text-zinc-500 drop-shadow-[0_0_20px_rgba(113,113,122,0.3)]';
    }
  };

  return (
    <div className="flex flex-col gap-4 text-zinc-100">
      {/* Insufficient Data Banner */}
      {isInsufficientData && (
        <div className="p-4 bg-amber-500/10 border border-amber-500/30 rounded-xl flex items-center gap-3 text-amber-300">
          <AlertCircle className="w-6 h-6 flex-shrink-0 text-amber-400" />
          <div className="text-xs">
            <p className="font-bold text-amber-200 uppercase tracking-wider">INSUFFICIENT DATA DETECTED</p>
            <p className="mt-0.5 text-amber-300/80">
              Visible chart screen is unclear or missing key details. Capital preservation mode enforced: NO TRADE.
            </p>
          </div>
        </div>
      )}

      {/* CENTRAL AI DECISION HERO BLOCK (Sleek Theme) */}
      <div className="glass rounded-2xl p-6 sm:p-8 flex flex-col items-center justify-center relative overflow-hidden bg-gradient-to-br from-zinc-900 to-black">
        <div
          className="absolute inset-0 opacity-10 pointer-events-none"
          style={{
            backgroundImage: 'radial-gradient(#3b82f6 1px, transparent 1px)',
            backgroundSize: '20px 20px',
          }}
        />

        <div className="z-10 text-center">
          <h2 className="stat-label mb-3 text-xs tracking-widest text-zinc-400">AI DECISION</h2>
          <div className={`text-[70px] sm:text-[100px] font-black tracking-tighter leading-none font-sans ${getDecisionColor(aiDecision)}`}>
            {aiDecision}
          </div>
          <p className="mt-4 text-zinc-400 text-xs font-light tracking-wide max-w-sm mx-auto leading-relaxed">
            {tradingAdvice.reasons[0] || 'Market analysis completed with capital preservation rule active.'}
          </p>
        </div>

        {/* Hero Footer Stats */}
        <div className="w-full mt-6 pt-5 border-t border-zinc-800 flex items-center justify-around text-center">
          <div>
            <p className="stat-label">Risk-Reward</p>
            <p className="stat-value text-base text-white">{tradingAdvice.riskRewardRatio || 'N/A'}</p>
          </div>
          <div>
            <p className="stat-label">Breakout Prob.</p>
            <p className="stat-value text-base text-emerald-400">{breakoutAnalysis.realBreakoutProbability}%</p>
          </div>
          <div>
            <p className="stat-label">Risk Level</p>
            <p className={`stat-value text-base ${
              screenAnalysis.riskLevel === 'HIGH' || screenAnalysis.riskLevel === 'EXTREME'
                ? 'text-orange-500'
                : 'text-zinc-200'
            }`}>
              {screenAnalysis.riskLevel || 'MEDIUM'}
            </p>
          </div>
        </div>
      </div>

      {/* BANGLA VOICE READOUT CARD (বাংলায় বিশ্লেষণ শুনুন) */}
      <div className="glass rounded-xl p-4 bg-gradient-to-r from-blue-950/40 via-zinc-900 to-zinc-950 border border-blue-500/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-xl bg-blue-600/20 border border-blue-500/40 flex items-center justify-center text-blue-400 shrink-0 mt-0.5 sm:mt-0">
            <Volume2 className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-blue-300">বাংলা ভয়েস বিবরণ (Bangla Voice)</span>
              <span className="px-1.5 py-0.5 rounded bg-blue-500/10 text-blue-400 border border-blue-500/20 text-[10px] font-mono">
                স্বয়ংক্রিয়
              </span>
            </div>
            <p className="text-xs text-zinc-200 mt-1 leading-relaxed">
              {analysis.bengaliSummary ||
                `${screenAnalysis.pair} চার্ট স্ক্যান সম্পন্ন। এআই সিদ্ধান্ত: ${aiDecision}। ${
                  tradingAdvice.reasons[0] || ''
                }`}
            </p>
          </div>
        </div>

        <button
          onClick={() => {
            soundEngine.speakDecision(
              screenAnalysis.pair,
              aiDecision,
              tradingAdvice.reasons[0] || '',
              analysis.bengaliSummary,
              'BN'
            );
          }}
          className="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold flex items-center gap-2 shrink-0 transition-all shadow-md shadow-blue-500/20"
        >
          <Volume2 className="w-4 h-4" />
          <span>কথা শুনুন (Play)</span>
        </button>
      </div>

      {/* SVG TECHNICAL ANALYSIS OVERLAY */}
      <ChartOverlayView
        imageUri={analysis.imageUri}
        screenAnalysis={screenAnalysis}
        tradingAdvice={tradingAdvice}
        aiDecision={aiDecision}
        breakoutAnalysis={breakoutAnalysis}
      />
      <div className="glass rounded-xl p-5 grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="flex flex-col justify-between gap-2">
          <div>
            <div className="flex justify-between items-center mb-1.5">
              <h2 className="stat-label">Breakout Probability</h2>
              <span className="text-[11px] font-mono text-emerald-400 font-bold">REAL: {breakoutAnalysis.realBreakoutProbability}%</span>
            </div>
            <div className="w-full bg-zinc-800 h-2 rounded-full overflow-hidden flex">
              <div
                className="bg-emerald-500 h-full transition-all duration-500"
                style={{ width: `${breakoutAnalysis.realBreakoutProbability}%` }}
              />
              <div
                className="bg-rose-500 h-full transition-all duration-500"
                style={{ width: `${breakoutAnalysis.fakeBreakoutProbability}%` }}
              />
            </div>
          </div>
          <div className="flex justify-between text-[11px] font-medium font-mono">
            <span className="text-emerald-400">REAL: {breakoutAnalysis.realBreakoutProbability}%</span>
            <span className="text-rose-400">FAKE: {breakoutAnalysis.fakeBreakoutProbability}%</span>
          </div>
        </div>

        <div className="flex flex-col justify-between gap-2">
          <div>
            <div className="flex justify-between items-center mb-1.5">
              <h2 className="stat-label">Fake Breakout Exposure</h2>
              <span className="text-[11px] font-mono text-rose-400 font-bold">{breakoutAnalysis.fakeBreakoutProbability}%</span>
            </div>
            <div className="w-full bg-zinc-800 h-2 rounded-full overflow-hidden">
              <div
                className="bg-orange-500 h-full transition-all duration-500"
                style={{ width: `${breakoutAnalysis.fakeBreakoutProbability}%` }}
              />
            </div>
          </div>
          <div className="flex justify-between text-[11px] font-medium">
            <span className="text-zinc-400">STATUS: {breakoutAnalysis.fakeBreakoutProbability > 60 ? 'HIGH RISK' : 'NORMAL'}</span>
          </div>
        </div>
      </div>

      {/* DETAILED STRUCTURE & TRADING ADVICE GRID */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
        {/* Left Column: Market Structure */}
        <div className="md:col-span-5 flex flex-col gap-4">
          <div className="glass p-4 rounded-xl flex-1 border-accent">
            <h2 className="stat-label mb-4 flex items-center gap-2 text-zinc-300">
              <Activity className="w-3.5 h-3.5 text-blue-400" />
              Market Structure
            </h2>

            <div className="space-y-3.5">
              <div>
                <p className="stat-label">Condition</p>
                <p className="text-white font-medium text-xs mt-0.5">{screenAnalysis.currentMarketCondition}</p>
              </div>

              <div>
                <p className="stat-label">Trend</p>
                <div className="flex gap-2 mt-1">
                  <span className={`px-2 py-0.5 text-[10px] rounded border font-mono font-bold ${
                    screenAnalysis.trend?.toUpperCase().includes('BULL')
                      ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                      : 'bg-zinc-800 text-zinc-400 border-zinc-700'
                  }`}>
                    BULLISH
                  </span>
                  <span className={`px-2 py-0.5 text-[10px] rounded border font-mono font-bold ${
                    screenAnalysis.trend?.toUpperCase().includes('BEAR')
                      ? 'bg-rose-500/10 text-rose-400 border-rose-500/30'
                      : 'bg-zinc-800 text-zinc-400 border-zinc-700'
                  }`}>
                    BEARISH
                  </span>
                </div>
              </div>

              <div>
                <p className="stat-label">Support Level</p>
                <p className="stat-value text-emerald-400">{screenAnalysis.support || 'N/A'}</p>
              </div>

              <div>
                <p className="stat-label">Resistance Level</p>
                <p className="stat-value text-rose-400">{screenAnalysis.resistance || 'N/A'}</p>
              </div>

              <div>
                <p className="stat-label">Liquidity Sweep / Order Block</p>
                <p className="text-zinc-300 text-xs mt-0.5 leading-relaxed">{screenAnalysis.liquiditySweep}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Trading Parameters & Reasons */}
        <div className="md:col-span-7 flex flex-col gap-4">
          <div className="glass p-4 rounded-xl flex-1">
            <h2 className="stat-label mb-4 text-zinc-300">Trading Advice & Entry Setup</h2>

            <div className="space-y-4">
              <div className="bg-zinc-900/60 p-3 rounded-lg border border-zinc-800">
                <p className="stat-label mb-1">Entry Zone</p>
                <p className="text-base font-mono text-white font-bold">{tradingAdvice.entryZone || 'N/A'}</p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="bg-rose-900/10 p-3 rounded-lg border border-rose-900/30">
                  <p className="stat-label mb-1 text-rose-400">Stop Loss</p>
                  <p className="font-mono text-rose-400 font-bold text-sm">{tradingAdvice.stopLoss || 'N/A'}</p>
                </div>
                <div className="bg-emerald-900/10 p-3 rounded-lg border border-emerald-900/30">
                  <p className="stat-label mb-1 text-emerald-400">Take Profit</p>
                  <p className="font-mono text-emerald-400 font-bold text-sm">{tradingAdvice.takeProfit || 'N/A'}</p>
                </div>
              </div>

              <div className="space-y-2">
                <p className="stat-label">Confluence & Reasoning</p>
                <ul className="text-xs text-zinc-300 space-y-1.5 list-disc pl-4 leading-relaxed">
                  {tradingAdvice.reasons.map((reason, i) => (
                    <li key={i}>{reason}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* Risk Warning Box */}
          <div className="glass p-3.5 rounded-xl bg-orange-500/5 border-orange-500/20">
            <h2 className="stat-label text-orange-400 flex items-center gap-2 mb-1">
              <AlertTriangle className="w-4 h-4 text-orange-400" />
              CAPITAL PRESERVATION DIRECTIVE
            </h2>
            <p className="text-[11px] leading-relaxed text-zinc-300">
              Always verify position sizing against account leverage. Do not enter trades during high-impact news releases or when breakout probability is below 60%.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

