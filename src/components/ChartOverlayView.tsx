import React, { useState, useMemo } from 'react';
import {
  Eye,
  EyeOff,
  Maximize2,
  X,
  Layers,
  Sparkles,
  TrendingUp,
  TrendingDown,
  ShieldAlert,
  Target,
  Crosshair,
  Zap,
} from 'lucide-react';
import { ScreenAnalysis, TradingAdvice, AIDecision, BreakoutAnalysis } from '../types';

interface ChartOverlayViewProps {
  imageUri?: string;
  screenAnalysis: ScreenAnalysis;
  tradingAdvice: TradingAdvice;
  aiDecision: AIDecision;
  breakoutAnalysis: BreakoutAnalysis;
}

// Helper to extract numeric values from price strings like "$65,200", "1.0850", "1.0850 - 1.0870"
function parseFirstNumber(str: string | undefined): number | null {
  if (!str) return null;
  // Match floating numbers or integers with optional commas
  const match = str.replace(/,/g, '').match(/\d+(\.\d+)?/);
  if (match) {
    const val = parseFloat(match[0]);
    return isNaN(val) ? null : val;
  }
  return null;
}

export const ChartOverlayView: React.FC<ChartOverlayViewProps> = ({
  imageUri,
  screenAnalysis,
  tradingAdvice,
  aiDecision,
  breakoutAnalysis,
}) => {
  const [showOverlay, setShowOverlay] = useState<boolean>(true);
  const [showSetupLevels, setShowSetupLevels] = useState<boolean>(true);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);

  // Extract prices
  const supportVal = parseFirstNumber(screenAnalysis.support);
  const resistanceVal = parseFirstNumber(screenAnalysis.resistance);
  const entryVal = parseFirstNumber(tradingAdvice.entryZone);
  const stopLossVal = parseFirstNumber(tradingAdvice.stopLoss);
  const takeProfitVal = parseFirstNumber(tradingAdvice.takeProfit);

  // Calculate relative Y percentages (0 to 100%)
  const yPositions = useMemo(() => {
    const values: number[] = [];
    if (supportVal !== null) values.push(supportVal);
    if (resistanceVal !== null) values.push(resistanceVal);
    if (entryVal !== null) values.push(entryVal);
    if (stopLossVal !== null) values.push(stopLossVal);
    if (takeProfitVal !== null) values.push(takeProfitVal);

    // If we have at least 2 valid distinct numbers, scale dynamically
    if (values.length >= 2) {
      const minP = Math.min(...values);
      const maxP = Math.max(...values);
      const range = maxP - minP;

      if (range > 0) {
        // Add 12% padding top and bottom
        const paddedMin = minP - range * 0.12;
        const paddedMax = maxP + range * 0.12;
        const paddedRange = paddedMax - paddedMin;

        const getY = (val: number | null, defaultPct: number) => {
          if (val === null) return defaultPct;
          // In SVG, Y=0 is top (max price), Y=100 is bottom (min price)
          const pct = ((paddedMax - val) / paddedRange) * 100;
          return Math.max(5, Math.min(95, pct));
        };

        return {
          resistance: getY(resistanceVal, 22),
          takeProfit: getY(takeProfitVal, aiDecision === 'BUY' ? 15 : 85),
          entry: getY(entryVal, 48),
          support: getY(supportVal, 75),
          stopLoss: getY(stopLossVal, aiDecision === 'BUY' ? 88 : 12),
        };
      }
    }

    // Default heuristic positions based on trade direction
    const isBuy = aiDecision === 'BUY';
    const isSell = aiDecision === 'SELL';

    return {
      resistance: 20,
      takeProfit: isBuy ? 15 : isSell ? 82 : 18,
      entry: 46,
      support: 76,
      stopLoss: isBuy ? 88 : isSell ? 12 : 84,
    };
  }, [supportVal, resistanceVal, entryVal, stopLossVal, takeProfitVal, aiDecision]);

  const isBullish =
    screenAnalysis.trend?.toUpperCase().includes('BULL') || aiDecision === 'BUY';
  const isBearish =
    screenAnalysis.trend?.toUpperCase().includes('BEAR') || aiDecision === 'SELL';

  const overlaySVG = (
    <svg
      className="absolute inset-0 w-full h-full pointer-events-none select-none z-10"
      viewBox="0 0 1000 600"
      preserveAspectRatio="none"
    >
      <defs>
        {/* Glow Filters */}
        <filter id="glow-green" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="4" result="blur" />
          <feComposite in="SourceGraphic" in2="blur" operator="over" />
        </filter>
        <filter id="glow-red" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="4" result="blur" />
          <feComposite in="SourceGraphic" in2="blur" operator="over" />
        </filter>
        <filter id="glow-blue" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="3" result="blur" />
          <feComposite in="SourceGraphic" in2="blur" operator="over" />
        </filter>

        {/* Linear Gradients for Bands */}
        <linearGradient id="resistance-gradient" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#f43f5e" stopOpacity="0.25" />
          <stop offset="100%" stopColor="#f43f5e" stopOpacity="0.0" />
        </linearGradient>

        <linearGradient id="support-gradient" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#10b981" stopOpacity="0.0" />
          <stop offset="100%" stopColor="#10b981" stopOpacity="0.25" />
        </linearGradient>

        <linearGradient id="entry-gradient" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.1" />
          <stop offset="50%" stopColor="#3b82f6" stopOpacity="0.3" />
          <stop offset="100%" stopColor="#3b82f6" stopOpacity="0.1" />
        </linearGradient>
      </defs>

      {/* Grid crosshairs background effect */}
      <g stroke="#ffffff" strokeOpacity="0.04" strokeWidth="1">
        <line x1="200" y1="0" x2="200" y2="600" strokeDasharray="4 4" />
        <line x1="500" y1="0" x2="500" y2="600" strokeDasharray="4 4" />
        <line x1="800" y1="0" x2="800" y2="600" strokeDasharray="4 4" />
      </g>

      {/* Resistance Zone / Line */}
      {showOverlay && (
        <g>
          {/* Shaded Zone above Resistance */}
          <rect
            x="0"
            y={Math.max(0, (yPositions.resistance * 6) - 30)}
            width="1000"
            height="30"
            fill="url(#resistance-gradient)"
          />
          {/* Main Resistance Line */}
          <line
            x1="0"
            y1={yPositions.resistance * 6}
            x2="1000"
            y2={yPositions.resistance * 6}
            stroke="#f43f5e"
            strokeWidth="3"
            strokeDasharray="8 4"
            filter="url(#glow-red)"
          />
          {/* Label Badge Left */}
          <rect
            x="20"
            y={(yPositions.resistance * 6) - 14}
            width="170"
            height="26"
            rx="6"
            fill="#18181b"
            stroke="#f43f5e"
            strokeWidth="1.5"
          />
          <text
            x="30"
            y={(yPositions.resistance * 6) + 3}
            fill="#fecdd3"
            fontSize="12"
            fontWeight="bold"
            fontFamily="sans-serif"
          >
            RESISTANCE: {screenAnalysis.resistance || 'Key Level'}
          </text>
        </g>
      )}

      {/* Support Zone / Line */}
      {showOverlay && (
        <g>
          {/* Shaded Zone below Support */}
          <rect
            x="0"
            y={yPositions.support * 6}
            width="1000"
            height="30"
            fill="url(#support-gradient)"
          />
          {/* Main Support Line */}
          <line
            x1="0"
            y1={yPositions.support * 6}
            x2="1000"
            y2={yPositions.support * 6}
            stroke="#10b981"
            strokeWidth="3"
            strokeDasharray="8 4"
            filter="url(#glow-green)"
          />
          {/* Label Badge Left */}
          <rect
            x="20"
            y={(yPositions.support * 6) - 14}
            width="170"
            height="26"
            rx="6"
            fill="#18181b"
            stroke="#10b981"
            strokeWidth="1.5"
          />
          <text
            x="30"
            y={(yPositions.support * 6) + 3}
            fill="#a7f3d0"
            fontSize="12"
            fontWeight="bold"
            fontFamily="sans-serif"
          >
            SUPPORT: {screenAnalysis.support || 'Key Level'}
          </text>
        </g>
      )}

      {/* Trade Setup Levels (Entry, Stop Loss, Take Profit) */}
      {showOverlay && showSetupLevels && tradingAdvice.entryZone !== 'N/A' && (
        <g>
          {/* Entry Zone Line & Band */}
          <rect
            x="0"
            y={(yPositions.entry * 6) - 10}
            width="1000"
            height="20"
            fill="url(#entry-gradient)"
          />
          <line
            x1="0"
            y1={yPositions.entry * 6}
            x2="1000"
            y2={yPositions.entry * 6}
            stroke="#3b82f6"
            strokeWidth="2.5"
            strokeDasharray="4 2"
            filter="url(#glow-blue)"
          />
          <rect
            x="800"
            y={(yPositions.entry * 6) - 13}
            width="180"
            height="26"
            rx="6"
            fill="#1e3a8a"
            stroke="#60a5fa"
            strokeWidth="1.5"
          />
          <text
            x="810"
            y={(yPositions.entry * 6) + 4}
            fill="#ffffff"
            fontSize="12"
            fontWeight="bold"
            fontFamily="sans-serif"
          >
            ENTRY: {tradingAdvice.entryZone}
          </text>

          {/* Take Profit Line */}
          {tradingAdvice.takeProfit !== 'N/A' && (
            <g>
              <line
                x1="0"
                y1={yPositions.takeProfit * 6}
                x2="1000"
                y2={yPositions.takeProfit * 6}
                stroke="#22c55e"
                strokeWidth="2"
                strokeDasharray="6 3"
              />
              <rect
                x="800"
                y={(yPositions.takeProfit * 6) - 13}
                width="180"
                height="26"
                rx="6"
                fill="#064e3b"
                stroke="#34d399"
                strokeWidth="1.5"
              />
              <text
                x="810"
                y={(yPositions.takeProfit * 6) + 4}
                fill="#a7f3d0"
                fontSize="12"
                fontWeight="bold"
                fontFamily="sans-serif"
              >
                TP: {tradingAdvice.takeProfit}
              </text>
            </g>
          )}

          {/* Stop Loss Line */}
          {tradingAdvice.stopLoss !== 'N/A' && (
            <g>
              <line
                x1="0"
                y1={yPositions.stopLoss * 6}
                x2="1000"
                y2={yPositions.stopLoss * 6}
                stroke="#ef4444"
                strokeWidth="2"
                strokeDasharray="6 3"
              />
              <rect
                x="800"
                y={(yPositions.stopLoss * 6) - 13}
                width="180"
                height="26"
                rx="6"
                fill="#7f1d1d"
                stroke="#f87171"
                strokeWidth="1.5"
              />
              <text
                x="810"
                y={(yPositions.stopLoss * 6) + 4}
                fill="#fecdd3"
                fontSize="12"
                fontWeight="bold"
                fontFamily="sans-serif"
              >
                SL: {tradingAdvice.stopLoss}
              </text>
            </g>
          )}
        </g>
      )}

      {/* Floating Watermark & Signal Overlay */}
      <g>
        {/* Top Right Floating Signal Badge */}
        <rect
          x="780"
          y="20"
          width="200"
          height="46"
          rx="12"
          fill="#09090b"
          fillOpacity="0.85"
          stroke={
            aiDecision === 'BUY'
              ? '#10b981'
              : aiDecision === 'SELL'
              ? '#f43f5e'
              : '#3b82f6'
          }
          strokeWidth="2"
        />
        <text
          x="880"
          y="48"
          textAnchor="middle"
          fill={
            aiDecision === 'BUY'
              ? '#34d399'
              : aiDecision === 'SELL'
              ? '#f87171'
              : '#60a5fa'
          }
          fontSize="18"
          fontWeight="900"
          fontFamily="sans-serif"
        >
          {aiDecision} SIGNAL
        </text>

        {/* Top Left Pair & Structure Overlay */}
        <rect
          x="20"
          y="20"
          width="220"
          height="46"
          rx="12"
          fill="#09090b"
          fillOpacity="0.85"
          stroke="#27272a"
          strokeWidth="1.5"
        />
        <text
          x="35"
          y="42"
          fill="#f4f4f5"
          fontSize="14"
          fontWeight="bold"
          fontFamily="sans-serif"
        >
          {screenAnalysis.pair || 'LIVE CHART'} ({screenAnalysis.timeframe || 'M15'})
        </text>
        <text
          x="35"
          y="58"
          fill="#9ca3af"
          fontSize="10"
          fontWeight="medium"
          fontFamily="sans-serif"
        >
          TREND: {screenAnalysis.trend || 'ANALYZED'}
        </text>
      </g>
    </svg>
  );

  return (
    <div className="glass rounded-2xl p-4 sm:p-5 flex flex-col gap-3 border-accent">
      {/* Header Controls */}
      <div className="flex items-center justify-between flex-wrap gap-2 pb-2 border-b border-zinc-800/80">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-blue-500/10 border border-blue-500/30 flex items-center justify-center text-blue-400">
            <Layers className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-xs font-bold text-zinc-100 flex items-center gap-1.5">
              <span>AI Support & Resistance SVG Overlay</span>
              <span className="px-1.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 text-[10px] font-mono">
                LIVE DETECTED
              </span>
            </h3>
            <p className="text-[11px] text-zinc-400">
              Visual technical levels projected directly on the captured screen frame.
            </p>
          </div>
        </div>

        {/* Toggle Controls */}
        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={() => setShowOverlay(!showOverlay)}
            className={`px-2.5 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all ${
              showOverlay
                ? 'bg-blue-600 text-white shadow-sm'
                : 'bg-zinc-800 text-zinc-400 hover:text-zinc-200'
            }`}
            title="Toggle S/R Overlay"
          >
            {showOverlay ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
            <span>{showOverlay ? 'Overlay On' : 'Overlay Off'}</span>
          </button>

          <button
            onClick={() => setShowSetupLevels(!showSetupLevels)}
            className={`px-2.5 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all border ${
              showSetupLevels
                ? 'bg-zinc-800 text-blue-400 border-blue-500/30'
                : 'bg-zinc-900 text-zinc-500 border-zinc-800'
            }`}
            title="Toggle Trade Setup (Entry, SL, TP)"
          >
            <Target className="w-3.5 h-3.5" />
            <span>Setup Levels</span>
          </button>

          <button
            onClick={() => setIsFullscreen(true)}
            className="p-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-300 transition-colors border border-zinc-700"
            title="Expand Fullscreen View"
          >
            <Maximize2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Main Image Frame with SVG Overlay */}
      <div className="relative w-full aspect-[16/9] min-h-[300px] sm:min-h-[380px] bg-zinc-950 rounded-xl overflow-hidden border border-zinc-800 group shadow-2xl">
        {imageUri ? (
          <img
            src={imageUri}
            alt="Analyzed Chart Screenshot"
            className="w-full h-full object-contain object-center bg-black"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-gradient-to-b from-zinc-900 to-black">
            <div className="w-12 h-12 rounded-xl bg-zinc-800/80 border border-zinc-700 flex items-center justify-center text-zinc-400 mb-3">
              <Crosshair className="w-6 h-6 text-blue-400" />
            </div>
            <p className="text-xs font-bold text-zinc-300">Live SVG Technical Overlay Active</p>
            <p className="text-[11px] text-zinc-500 max-w-xs mt-1">
              Projecting support ({screenAnalysis.support || 'N/A'}) and resistance ({screenAnalysis.resistance || 'N/A'}) levels on chart canvas.
            </p>
          </div>
        )}

        {/* SVG Overlay Component */}
        {overlaySVG}
      </div>

      {/* Legend Footer */}
      <div className="flex items-center justify-between flex-wrap gap-2 text-[11px] font-mono px-1 text-zinc-400 pt-1">
        <div className="flex items-center gap-3 flex-wrap">
          <span className="flex items-center gap-1">
            <span className="w-2.5 h-0.5 bg-rose-500 inline-block rounded-full" />
            <span className="text-rose-400 font-bold">Resistance</span>
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2.5 h-0.5 bg-emerald-500 inline-block rounded-full" />
            <span className="text-emerald-400 font-bold">Support</span>
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2.5 h-0.5 bg-blue-500 inline-block rounded-full" />
            <span className="text-blue-400 font-bold">Entry Zone</span>
          </span>
        </div>
        <div className="text-zinc-500 text-[10px]">
          Risk-Reward: <span className="text-zinc-200">{tradingAdvice.riskRewardRatio}</span> | Breakout Prob: <span className="text-emerald-400">{breakoutAnalysis.realBreakoutProbability}%</span>
        </div>
      </div>

      {/* Fullscreen Modal Preview */}
      {isFullscreen && (
        <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex flex-col p-4 sm:p-6 animate-in fade-in">
          <div className="flex items-center justify-between pb-4 border-b border-zinc-800">
            <div className="flex items-center gap-3">
              <Sparkles className="w-5 h-5 text-blue-400" />
              <div>
                <h3 className="text-sm font-bold text-white">
                  Full Inspection: {screenAnalysis.pair || 'Live Chart'} ({screenAnalysis.timeframe})
                </h3>
                <p className="text-xs text-zinc-400">AI Support, Resistance & Target Overlays</p>
              </div>
            </div>

            <button
              onClick={() => setIsFullscreen(false)}
              className="p-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-200 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="relative flex-1 w-full my-4 bg-zinc-950 rounded-xl overflow-hidden border border-zinc-800 flex items-center justify-center">
            {imageUri ? (
              <img
                src={imageUri}
                alt="Analyzed Chart Fullscreen"
                className="max-w-full max-h-full object-contain"
              />
            ) : (
              <div className="text-center text-zinc-500">
                <p className="text-sm">SVG Technical Analysis Overlay Canvas</p>
              </div>
            )}
            {overlaySVG}
          </div>
        </div>
      )}
    </div>
  );
};
