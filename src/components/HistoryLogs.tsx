import React, { useState } from 'react';
import {
  X,
  History,
  Download,
  Trash2,
  Search,
  CheckCircle2,
  AlertTriangle,
  ExternalLink,
  Image as ImageIcon,
} from 'lucide-react';
import { ChartAnalysisResult } from '../types';

interface HistoryLogsProps {
  isOpen: boolean;
  onClose: () => void;
  logs: ChartAnalysisResult[];
  onClearLogs: () => void;
}

export const HistoryLogs: React.FC<HistoryLogsProps> = ({
  isOpen,
  onClose,
  logs,
  onClearLogs,
}) => {
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [selectedDecisionFilter, setSelectedDecisionFilter] = useState<string>('ALL');
  const [selectedSnapshot, setSelectedSnapshot] = useState<string | null>(null);

  if (!isOpen) return null;

  const filteredLogs = logs.filter((log) => {
    const matchesSearch =
      log.screenAnalysis.pair.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.screenAnalysis.timeframe.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.tradingAdvice.reasons.some((r) => r.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesDecision =
      selectedDecisionFilter === 'ALL' || log.aiDecision === selectedDecisionFilter;

    return matchesSearch && matchesDecision;
  });

  const exportCSV = () => {
    if (logs.length === 0) return;
    const headers = ['Timestamp', 'Pair', 'Timeframe', 'Decision', 'Risk', 'Entry', 'SL', 'TP', 'R:R', 'Real %', 'Fake %'];
    const rows = logs.map((l) => [
      l.timestamp,
      l.screenAnalysis.pair,
      l.screenAnalysis.timeframe,
      l.aiDecision,
      l.screenAnalysis.riskLevel,
      l.tradingAdvice.entryZone,
      l.tradingAdvice.stopLoss,
      l.tradingAdvice.takeProfit,
      l.tradingAdvice.riskRewardRatio,
      l.breakoutAnalysis.realBreakoutProbability,
      l.breakoutAnalysis.fakeBreakoutProbability,
    ]);

    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `ai_trading_assistant_logs_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-800 w-full max-w-4xl rounded-2xl shadow-2xl flex flex-col max-h-[85vh] text-slate-100 overflow-hidden">
        {/* Modal Header */}
        <div className="p-4 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <History className="w-5 h-5 text-cyan-400" />
            <h2 className="font-bold text-base text-white">Screen Scan Audit Logs & History</h2>
            <span className="text-xs bg-slate-800 text-slate-400 px-2 py-0.5 rounded-full font-mono">
              {logs.length} Scans recorded
            </span>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Toolbar: Search & Filter & Actions */}
        <div className="p-4 bg-slate-950/50 border-b border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2 w-full sm:w-auto">
            {/* Search */}
            <div className="relative flex-1 sm:w-60">
              <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search Pair, TF, Reasons..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-9 pr-3 py-1.5 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-cyan-500"
              />
            </div>

            {/* Decision Filter */}
            <select
              value={selectedDecisionFilter}
              onChange={(e) => setSelectedDecisionFilter(e.target.value)}
              className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-cyan-500"
            >
              <option value="ALL">All Decisions</option>
              <option value="BUY">BUY</option>
              <option value="SELL">SELL</option>
              <option value="WAIT">WAIT</option>
              <option value="NO TRADE">NO TRADE</option>
            </select>
          </div>

          <div className="flex items-center gap-2 self-end sm:self-auto">
            <button
              onClick={exportCSV}
              disabled={logs.length === 0}
              className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-slate-200 text-xs font-semibold rounded-xl flex items-center gap-1.5 transition-colors"
            >
              <Download className="w-3.5 h-3.5 text-cyan-400" />
              <span>Export CSV</span>
            </button>

            <button
              onClick={onClearLogs}
              disabled={logs.length === 0}
              className="px-3 py-1.5 bg-rose-500/10 hover:bg-rose-500/20 disabled:opacity-40 text-rose-400 text-xs font-semibold rounded-xl flex items-center gap-1.5 transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear History</span>
            </button>
          </div>
        </div>

        {/* Logs Table / List */}
        <div className="p-4 overflow-y-auto flex-1 space-y-3">
          {filteredLogs.length === 0 ? (
            <div className="text-center py-12 text-slate-500 text-xs">
              No screen scans recorded yet matching your filter.
            </div>
          ) : (
            filteredLogs.map((log) => (
              <div
                key={log.id}
                className="p-3.5 bg-slate-950 border border-slate-800 rounded-xl text-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-3 hover:border-slate-700 transition-colors"
              >
                <div className="flex items-start gap-3">
                  {/* Thumbnail if available */}
                  {log.imageUri && (
                    <button
                      onClick={() => setSelectedSnapshot(log.imageUri || null)}
                      className="w-12 h-12 rounded-lg bg-slate-900 border border-slate-800 overflow-hidden flex-shrink-0 group relative"
                    >
                      <img
                        src={log.imageUri}
                        alt="Scan preview"
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform"
                      />
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center text-white">
                        <ImageIcon className="w-4 h-4" />
                      </div>
                    </button>
                  )}

                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm text-cyan-300 font-mono">
                        {log.screenAnalysis.pair || 'UNKNOWN'}
                      </span>
                      <span className="text-[10px] text-slate-400 font-mono">
                        {log.screenAnalysis.timeframe || 'M15'}
                      </span>
                      <span className="text-[10px] text-slate-500">
                        {new Date(log.timestamp).toLocaleTimeString()}
                      </span>
                    </div>

                    <p className="text-slate-300 text-[11px] mt-1 line-clamp-1">
                      {log.screenAnalysis.currentMarketCondition}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 self-end md:self-center">
                  <div className="text-right font-mono text-[11px]">
                    <span className="text-slate-400 block text-[9px] uppercase">Breakout Real%</span>
                    <span className="text-emerald-400 font-bold">{log.breakoutAnalysis.realBreakoutProbability}%</span>
                  </div>

                  <span
                    className={`px-3 py-1 rounded-lg text-xs font-bold uppercase tracking-wider ${
                      log.aiDecision === 'BUY'
                        ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                        : log.aiDecision === 'SELL'
                        ? 'bg-rose-500/20 text-rose-400 border border-rose-500/40'
                        : log.aiDecision === 'WAIT'
                        ? 'bg-amber-500/20 text-amber-400 border border-amber-500/40'
                        : 'bg-slate-800 text-slate-300 border border-slate-700'
                    }`}
                  >
                    {log.aiDecision}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Snapshot Preview Modal */}
      {selectedSnapshot && (
        <div
          onClick={() => setSelectedSnapshot(null)}
          className="fixed inset-0 z-60 bg-black/90 p-4 flex items-center justify-center cursor-pointer"
        >
          <img
            src={selectedSnapshot}
            alt="Full scan frame snapshot"
            className="max-w-full max-h-full rounded-xl object-contain border border-slate-800 shadow-2xl"
          />
        </div>
      )}
    </div>
  );
};
