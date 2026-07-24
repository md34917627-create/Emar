import React from 'react';
import {
  Activity,
  Volume2,
  VolumeX,
  Settings,
  History,
  LayoutGrid,
  ShieldAlert,
  Bell,
  Sparkles,
  Smartphone,
} from 'lucide-react';
import { AssistantSettings } from '../types';

interface HeaderProps {
  isMonitoring: boolean;
  isAnalyzing: boolean;
  settings: AssistantSettings;
  onUpdateSettings: (newSettings: Partial<AssistantSettings>) => void;
  onOpenSettingsModal: () => void;
  onOpenHistoryModal: () => void;
  onOpenPresetsModal: () => void;
  onOpenAlertModal: () => void;
  onOpenInstallModal?: () => void;
  unreadAlertsCount: number;
  lastDecision?: string;
  activePair?: string;
  activeTimeframe?: string;
}

export const Header: React.FC<HeaderProps> = ({
  isMonitoring,
  isAnalyzing,
  settings,
  onUpdateSettings,
  onOpenSettingsModal,
  onOpenHistoryModal,
  onOpenPresetsModal,
  onOpenAlertModal,
  onOpenInstallModal,
  unreadAlertsCount,
  lastDecision,
  activePair = 'BTC/USDT',
  activeTimeframe = 'M15',
}) => {
  return (
    <header className="bg-zinc-950 border-b border-zinc-800 sticky top-0 z-40 px-4 sm:px-8 py-3 text-zinc-100 shadow-xl">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-3">
        {/* Brand & Identity */}
        <div className="flex items-center gap-4">
          <div className="w-3.5 h-3.5 bg-blue-500 rounded-full animate-pulse shadow-[0_0_12px_rgba(59,130,246,0.8)]" />
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base sm:text-lg font-bold tracking-tight text-white font-sans">
                AI TRADING ASSISTANT
              </h1>
              <span className="text-zinc-500 text-xs font-normal font-mono">v2.4.0</span>
            </div>
            <p className="text-[11px] text-zinc-400 flex items-center gap-1.5 mt-0.5 font-sans">
              <ShieldAlert className="w-3.5 h-3.5 text-amber-400" />
              Real-time Market Structure & Setup Alert System
            </p>
          </div>
        </div>

        {/* Live Metrics Header Bar */}
        <div className="flex items-center gap-6 overflow-x-auto py-1 sm:py-0">
          <div className="flex flex-col items-end">
            <span className="stat-label text-blue-400">STATUS</span>
            <span className="stat-value text-xs sm:text-sm">
              {isAnalyzing
                ? 'ANALYZING'
                : isMonitoring
                ? 'LIVE WATCHING'
                : 'STANDBY'}
            </span>
          </div>

          <div className="flex flex-col items-end">
            <span className="stat-label">ACTIVE PAIR</span>
            <span className="stat-value text-xs sm:text-sm text-white">
              {activePair}
            </span>
          </div>

          <div className="flex flex-col items-end">
            <span className="stat-label">TIMEFRAME</span>
            <span className="stat-value text-xs sm:text-sm text-white">
              {activeTimeframe}
            </span>
          </div>

          {/* Alert Center Trigger */}
          <button
            onClick={onOpenAlertModal}
            className="relative p-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 transition-colors flex items-center justify-center group"
            title="Open Market Alert Center"
          >
            <Bell className="w-4 h-4 text-zinc-300 group-hover:text-blue-400 transition-colors" />
            {unreadAlertsCount > 0 && (
              <span className="absolute -top-1 -right-1 px-1.5 py-0.2 rounded-full bg-blue-500 text-white font-extrabold text-[9px] font-mono animate-bounce">
                {unreadAlertsCount}
              </span>
            )}
          </button>

          {/* Quick Decision Badge */}
          {lastDecision && (
            <div
              className={`px-2.5 py-1 rounded-lg text-xs font-mono font-bold uppercase tracking-wider border ${
                lastDecision === 'BUY'
                  ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                  : lastDecision === 'SELL'
                  ? 'bg-rose-500/10 text-rose-400 border-rose-500/30'
                  : lastDecision === 'WAIT'
                  ? 'bg-amber-500/10 text-amber-400 border-amber-500/30'
                  : 'bg-zinc-900 text-zinc-400 border-zinc-800'
              }`}
            >
              {lastDecision}
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex items-center gap-2">
            {onOpenInstallModal && (
              <button
                onClick={onOpenInstallModal}
                className="px-2.5 py-1.5 rounded-xl bg-blue-600/20 hover:bg-blue-600/30 border border-blue-500/40 text-xs font-bold text-blue-300 flex items-center gap-1.5 transition-colors"
                title="ফোনে ইনস্টল করার গাইড (Mobile Install Guide)"
              >
                <Smartphone className="w-3.5 h-3.5 text-blue-400" />
                <span className="hidden sm:inline">ফোনে ইনস্টল</span>
              </button>
            )}

            <button
              onClick={onOpenPresetsModal}
              className="px-3 py-1.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-xs font-semibold text-zinc-200 flex items-center gap-1.5 transition-colors"
              title="Load Sample Chart Presets"
            >
              <LayoutGrid className="w-3.5 h-3.5 text-blue-400" />
              <span className="hidden sm:inline">Presets</span>
            </button>

            <button
              onClick={() => onUpdateSettings({ voiceAlerts: !settings.voiceAlerts })}
              className={`p-2 rounded-xl border text-xs font-medium transition-all ${
                settings.voiceAlerts
                  ? 'bg-blue-500/20 border-blue-500/40 text-blue-300'
                  : 'bg-zinc-900 border-zinc-800 text-zinc-400'
              }`}
              title={settings.voiceAlerts ? 'Voice Readouts Active' : 'Enable Voice Speech'}
            >
              {settings.voiceAlerts ? (
                <Volume2 className="w-4 h-4 text-blue-400 animate-pulse" />
              ) : (
                <VolumeX className="w-4 h-4" />
              )}
            </button>

            <button
              onClick={onOpenHistoryModal}
              className="p-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 transition-colors"
              title="Scan History Logs"
            >
              <History className="w-4 h-4" />
            </button>

            <button
              onClick={onOpenSettingsModal}
              className="p-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 transition-colors"
              title="System & Alert Settings"
            >
              <Settings className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};
