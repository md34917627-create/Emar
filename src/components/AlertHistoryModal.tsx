import React, { useState } from 'react';
import {
  X,
  Bell,
  Trash2,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Info,
  Filter,
  ShieldAlert,
  Search,
  CheckCheck,
} from 'lucide-react';
import { MarketAlert, AlertType } from '../types';

interface AlertHistoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  alerts: MarketAlert[];
  onClearAlerts: () => void;
  onMarkAllAsRead: () => void;
}

export const AlertHistoryModal: React.FC<AlertHistoryModalProps> = ({
  isOpen,
  onClose,
  alerts,
  onClearAlerts,
  onMarkAllAsRead,
}) => {
  const [filterType, setFilterType] = useState<string>('ALL');
  const [searchTerm, setSearchTerm] = useState<string>('');

  if (!isOpen) return null;

  const filteredAlerts = alerts.filter((alert) => {
    const matchesType = filterType === 'ALL' || alert.type === filterType;
    const matchesSearch =
      alert.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      alert.summary.toLowerCase().includes(searchTerm.toLowerCase()) ||
      alert.pair.toLowerCase().includes(searchTerm.toLowerCase());

    return matchesType && matchesSearch;
  });

  const getAlertBadge = (type: AlertType) => {
    switch (type) {
      case 'SETUP_IDENTIFIED':
        return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30 border-l-4 border-l-emerald-500';
      case 'SETUP_INVALIDATED':
        return 'bg-amber-500/10 text-amber-400 border-amber-500/30 border-l-4 border-l-amber-500';
      case 'RISK_WARNING':
        return 'bg-rose-500/10 text-rose-400 border-rose-500/30 border-l-4 border-l-rose-500';
      case 'CONDITION_CHANGED':
      default:
        return 'bg-blue-500/10 text-blue-400 border-blue-500/30 border-l-4 border-l-blue-500';
    }
  };

  const unreadCount = alerts.filter((a) => !a.isRead).length;

  return (
    <div className="fixed inset-0 z-50 bg-zinc-950/80 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-[#16161a] border border-zinc-800 w-full max-w-3xl rounded-2xl shadow-2xl flex flex-col max-h-[85vh] text-zinc-100 overflow-hidden">
        {/* Header */}
        <div className="p-4 border-b border-zinc-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-blue-500/10 rounded-xl border border-blue-500/30 text-blue-400">
              <Bell className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-bold text-base text-white">Market Event & Setup Alert Center</h2>
                {unreadCount > 0 && (
                  <span className="px-2 py-0.5 rounded-full bg-blue-500 text-white font-extrabold text-[10px]">
                    {unreadCount} NEW
                  </span>
                )}
              </div>
              <p className="text-xs text-zinc-400">
                Real-time tracking of structure shifts, setup identifications, and setup invalidations.
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Toolbar */}
        <div className="p-3 bg-zinc-950/60 border-b border-zinc-800 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2 w-full sm:w-auto">
            {/* Search */}
            <div className="relative flex-1 sm:w-56">
              <Search className="w-4 h-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search alerts..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-zinc-900 border border-zinc-800 rounded-xl pl-9 pr-3 py-1.5 text-xs text-zinc-200 placeholder-zinc-500 focus:outline-none focus:border-blue-500"
              />
            </div>

            {/* Type Filter */}
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="bg-zinc-900 border border-zinc-800 rounded-xl px-3 py-1.5 text-xs text-zinc-200 focus:outline-none focus:border-blue-500"
            >
              <option value="ALL">All Event Types</option>
              <option value="SETUP_IDENTIFIED">Setup Identified</option>
              <option value="SETUP_INVALIDATED">Setup Invalidated</option>
              <option value="CONDITION_CHANGED">Condition Changed</option>
              <option value="RISK_WARNING">Risk Warnings</option>
            </select>
          </div>

          <div className="flex items-center gap-2 self-end sm:self-auto">
            <button
              onClick={onMarkAllAsRead}
              className="px-3 py-1.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 rounded-xl font-semibold flex items-center gap-1.5 transition-colors"
            >
              <CheckCheck className="w-3.5 h-3.5 text-blue-400" />
              <span>Mark Read</span>
            </button>

            <button
              onClick={onClearAlerts}
              disabled={alerts.length === 0}
              className="px-3 py-1.5 bg-rose-500/10 hover:bg-rose-500/20 disabled:opacity-40 text-rose-400 font-semibold rounded-xl flex items-center gap-1.5 transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear All</span>
            </button>
          </div>
        </div>

        {/* List */}
        <div className="p-4 overflow-y-auto flex-1 space-y-3">
          {filteredAlerts.length === 0 ? (
            <div className="text-center py-12 text-zinc-500 text-xs">
              No alert logs recorded yet matching your filter.
            </div>
          ) : (
            filteredAlerts.map((alert) => (
              <div
                key={alert.id}
                className={`p-4 rounded-xl border backdrop-blur-md transition-all ${getAlertBadge(
                  alert.type
                )}`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded bg-zinc-950/80 text-zinc-300 font-mono border border-zinc-800">
                        {alert.type.replace('_', ' ')}
                      </span>
                      <span className="text-xs font-mono font-bold text-white">
                        {alert.pair} · {alert.timeframe}
                      </span>
                      <span className="text-[10px] text-zinc-400">
                        {new Date(alert.timestamp).toLocaleTimeString()}
                      </span>
                    </div>

                    <h3 className="font-bold text-sm text-white mt-1.5">{alert.title}</h3>
                    <p className="text-xs text-zinc-300 mt-1 leading-relaxed">{alert.summary}</p>
                  </div>
                </div>

                {/* Details list */}
                {alert.details && alert.details.length > 0 && (
                  <div className="mt-3 pt-2.5 border-t border-zinc-800/80">
                    <span className="stat-label block mb-1.5">Alert Confluence Factors:</span>
                    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs text-zinc-300">
                      {alert.details.map((detail, idx) => (
                        <li key={idx} className="flex items-center gap-2 bg-zinc-950/60 p-1.5 rounded border border-zinc-800/50">
                          <span className="w-1.5 h-1.5 rounded-full bg-blue-400 flex-shrink-0" />
                          <span className="truncate">{detail}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
