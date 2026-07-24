import React from 'react';
import { X, LayoutGrid, ArrowRight } from 'lucide-react';
import { SampleChartPreset } from '../types';
import { SAMPLE_PRESETS } from '../data/samplePresets';

interface PresetsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectPreset: (preset: SampleChartPreset) => void;
}

export const PresetsModal: React.FC<PresetsModalProps> = ({
  isOpen,
  onClose,
  onSelectPreset,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-zinc-950/80 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-[#16161a] border border-zinc-800 w-full max-w-2xl rounded-2xl shadow-2xl flex flex-col text-zinc-100 overflow-hidden">
        {/* Header */}
        <div className="p-4 border-b border-zinc-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <LayoutGrid className="w-5 h-5 text-blue-400" />
            <h2 className="font-bold text-base text-white">Sample Trading Chart Presets</h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 space-y-3 overflow-y-auto max-h-[75vh]">
          <p className="text-xs text-zinc-400 mb-2">
            Test Gemini Vision analysis instantly on realistic TradingView, MT5, and Binance chart scenarios:
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {SAMPLE_PRESETS.map((preset) => (
              <div
                key={preset.id}
                onClick={() => {
                  onSelectPreset(preset);
                  onClose();
                }}
                className="p-4 bg-zinc-950 hover:bg-zinc-900/80 border border-zinc-800 hover:border-blue-500/50 rounded-2xl cursor-pointer transition-all flex flex-col justify-between gap-3 group"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-mono font-extrabold px-2 py-0.5 rounded bg-zinc-800 text-blue-400 border border-zinc-700">
                      {preset.platform}
                    </span>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase font-mono ${
                        preset.expectedDecision === 'BUY'
                          ? 'bg-emerald-500/10 text-emerald-400'
                          : preset.expectedDecision === 'SELL'
                          ? 'bg-rose-500/10 text-rose-400'
                          : 'bg-amber-500/10 text-amber-400'
                      }`}
                    >
                      {preset.expectedDecision}
                    </span>
                  </div>

                  <h3 className="font-bold text-sm text-zinc-100 group-hover:text-blue-300 transition-colors mt-2">
                    {preset.title}
                  </h3>

                  <p className="text-xs text-zinc-400 mt-1 line-clamp-2 leading-relaxed">
                    {preset.description}
                  </p>
                </div>

                <div className="flex items-center justify-between text-xs text-zinc-500 font-mono pt-2 border-t border-zinc-800/80">
                  <span>
                    {preset.pair} · {preset.timeframe}
                  </span>
                  <span className="text-blue-400 font-semibold group-hover:translate-x-1 transition-transform flex items-center gap-1">
                    Load & Analyze <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
