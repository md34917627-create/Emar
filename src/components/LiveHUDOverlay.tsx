import React, { useState } from 'react';
import {
  Activity,
  Maximize2,
  Minimize2,
  TrendingUp,
  TrendingDown,
  Clock,
  MinusCircle,
  Volume2,
  Shield,
  Zap,
} from 'lucide-react';
import { ChartAnalysisResult } from '../types';

interface LiveHUDOverlayProps {
  analysis: ChartAnalysisResult | null;
  isAnalyzing: boolean;
  isMonitoring: boolean;
  voiceAlerts: boolean;
  onToggleVoice: () => void;
}

export const LiveHUDOverlay: React.FC<LiveHUDOverlayProps> = ({
  analysis,
  isAnalyzing,
  isMonitoring,
  voiceAlerts,
  onToggleVoice,
}) => {
  const [isMinimized, setIsMinimized] = useState<boolean>(false);

  if (!isMonitoring && !analysis) return null;

  const decision = analysis?.aiDecision || 'STANDBY';

  const getDecisionColor = () => {
    switch (decision) {
      case 'BUY':
        return 'bg-emerald-500/20 text-emerald-400 border-emerald-500/50 shadow-emerald-500/20';
      case 'SELL':
        return 'bg-rose-500/20 text-rose-400 border-rose-500/50 shadow-rose-500/20';
      case 'WAIT':
        return 'bg-amber-500/20 text-amber-400 border-amber-500/50 shadow-amber-500/20';
      default:
        return 'bg-slate-900/90 text-slate-300 border-slate-700';
    }
  };

  return (
    <div className="fixed bottom-4 right-4 z-50 max-w-sm w-full p-1 transition-all duration-300">
      <div
        className={`rounded-2xl border backdrop-blur-xl shadow-2xl p-3.5 transition-all ${getDecisionColor()}`}
      >
        {/* HUD Top Bar */}
        <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-2">
          <div className="flex items-center gap-2">
            <span className="relative flex h-2.5 w-2.5">
              <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${
                isAnalyzing ? 'bg-cyan-400' : 'bg-emerald-400'
              }`} />
              <span className={`relative inline-flex rounded-full h-2.5 w-2.5 ${
                isAnalyzing ? 'bg-cyan-500' : 'bg-emerald-500'
              }`} />
            </span>
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-200">
              HUD MONITOR · {analysis?.screenAnalysis.pair || 'LIVE'}
            </span>
          </div>

          <div className="flex items-center gap-1">
            <button
              onClick={onToggleVoice}
              className={`p-1 rounded-md text-xs transition-colors ${
                voiceAlerts ? 'text-indigo-400 bg-indigo-500/20' : 'text-slate-400 hover:text-white'
              }`}
            >
              <Volume2 className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setIsMinimized(!isMinimized)}
              className="p-1 rounded-md text-slate-400 hover:text-white transition-colors"
            >
              {isMinimized ? <Maximize2 className="w-3.5 h-3.5" /> : <Minimize2 className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>

        {/* Expanded View */}
        {!isMinimized && (
          <div className="mt-2.5 space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-bold text-base uppercase text-white tracking-wide">
                {decision}
              </span>
              <span className="font-mono text-[11px] text-cyan-300">
                {analysis?.screenAnalysis.timeframe || 'M15'}
              </span>
            </div>

            {analysis?.tradingAdvice && (
              <div className="grid grid-cols-3 gap-1.5 text-[11px] font-mono bg-black/40 p-2 rounded-xl border border-white/10">
                <div>
                  <span className="text-[9px] text-slate-400 block uppercase">ENTRY</span>
                  <span className="font-semibold text-cyan-300">{analysis.tradingAdvice.entryZone || 'N/A'}</span>
                </div>
                <div>
                  <span className="text-[9px] text-rose-400 block uppercase">SL</span>
                  <span className="font-semibold text-rose-400">{analysis.tradingAdvice.stopLoss || 'N/A'}</span>
                </div>
                <div>
                  <span className="text-[9px] text-emerald-400 block uppercase">TP</span>
                  <span className="font-semibold text-emerald-400">{analysis.tradingAdvice.takeProfit || 'N/A'}</span>
                </div>
              </div>
            )}

            {analysis?.tradingAdvice.reasons?.[0] && (
              <p className="text-[11px] text-slate-300 line-clamp-2 italic bg-black/20 p-1.5 rounded-lg border border-white/5">
                "{analysis.tradingAdvice.reasons[0]}"
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
