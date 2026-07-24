import React from 'react';
import { X, Settings, ShieldCheck, Volume2, Clock, AlertTriangle, Cpu, Bell, ShieldAlert } from 'lucide-react';
import { AssistantSettings } from '../types';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: AssistantSettings;
  onUpdateSettings: (newSettings: Partial<AssistantSettings>) => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  settings,
  onUpdateSettings,
}) => {
  if (!isOpen) return null;

  const requestDesktopPermission = async () => {
    if ('Notification' in window) {
      const perm = await Notification.requestPermission();
      if (perm === 'granted') {
        onUpdateSettings({ desktopNotifications: true });
      } else {
        alert('Browser notification permission was denied.');
      }
    } else {
      alert('Desktop notifications are not supported in this browser.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-zinc-950/80 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-[#16161a] border border-zinc-800 w-full max-w-lg rounded-2xl shadow-2xl flex flex-col text-zinc-100 overflow-hidden">
        {/* Header */}
        <div className="p-4 border-b border-zinc-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Settings className="w-5 h-5 text-blue-400" />
            <h2 className="font-bold text-base text-white">Assistant & Real-time Alert Settings</h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <div className="p-5 space-y-5 overflow-y-auto max-h-[75vh] text-xs">
          {/* Interval */}
          <div className="space-y-2">
            <label className="stat-label block text-zinc-400">
              Monitoring Scan Interval:
            </label>
            <div className="grid grid-cols-4 gap-2">
              {[2, 5, 10, 30].map((sec) => (
                <button
                  key={sec}
                  onClick={() => onUpdateSettings({ monitoringInterval: sec })}
                  className={`py-2 rounded-xl font-bold font-mono border transition-all ${
                    settings.monitoringInterval === sec
                      ? 'bg-blue-600/20 border-blue-500 text-blue-400'
                      : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:border-zinc-700'
                  }`}
                >
                  {sec}s
                </button>
              ))}
            </div>
          </div>

          {/* Alert System Trigger Rules */}
          <div className="space-y-3 pt-3 border-t border-zinc-800">
            <span className="stat-label text-blue-400 block">REAL-TIME ALERT TRIGGER RULES</span>

            <div className="flex items-center justify-between p-3 bg-zinc-950 rounded-xl border border-zinc-800">
              <div>
                <span className="font-bold text-zinc-200 block">Trading Setup Identified Alert</span>
                <span className="text-[11px] text-zinc-500">
                  Notify instantly when Order Block / Confirmed Breakout setup is detected.
                </span>
              </div>
              <input
                type="checkbox"
                checked={settings.alertOnSetupIdentified ?? true}
                onChange={(e) => onUpdateSettings({ alertOnSetupIdentified: e.target.checked })}
                className="w-4 h-4 accent-blue-500"
              />
            </div>

            <div className="flex items-center justify-between p-3 bg-zinc-950 rounded-xl border border-zinc-800">
              <div>
                <span className="font-bold text-zinc-200 block">Setup Invalidated Alert</span>
                <span className="text-[11px] text-zinc-500">
                  Notify when a setup becomes invalid or fake breakout probability exceeds threshold.
                </span>
              </div>
              <input
                type="checkbox"
                checked={settings.alertOnSetupInvalidated ?? true}
                onChange={(e) => onUpdateSettings({ alertOnSetupInvalidated: e.target.checked })}
                className="w-4 h-4 accent-blue-500"
              />
            </div>

            <div className="flex items-center justify-between p-3 bg-zinc-950 rounded-xl border border-zinc-800">
              <div>
                <span className="font-bold text-zinc-200 block">Market Structure Shift Alert</span>
                <span className="text-[11px] text-zinc-500">
                  Notify when Trend, ChoCh, BOS, or S/R zone changes significantly.
                </span>
              </div>
              <input
                type="checkbox"
                checked={settings.alertOnConditionChange ?? true}
                onChange={(e) => onUpdateSettings({ alertOnConditionChange: e.target.checked })}
                className="w-4 h-4 accent-blue-500"
              />
            </div>

            <div className="flex items-center justify-between p-3 bg-zinc-950 rounded-xl border border-zinc-800">
              <div>
                <span className="font-bold text-zinc-200 block">Browser Desktop Notifications</span>
                <span className="text-[11px] text-zinc-500">
                  Send system alerts even when app tab is minimized.
                </span>
              </div>
              <button
                type="button"
                onClick={requestDesktopPermission}
                className={`px-3 py-1 rounded-lg text-[11px] font-bold border ${
                  settings.desktopNotifications
                    ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30'
                    : 'bg-zinc-800 text-zinc-300 border-zinc-700 hover:bg-zinc-700'
                }`}
              >
                {settings.desktopNotifications ? 'ACTIVE' : 'ENABLE'}
              </button>
            </div>
          </div>

          {/* Audio Toggles */}
          <div className="space-y-3 pt-3 border-t border-zinc-800">
            <span className="stat-label text-zinc-400 block">AUDIO & VOICE SPEECH (কথা বলা ভয়েস)</span>

            <div className="flex items-center justify-between p-3 bg-zinc-950 rounded-xl border border-zinc-800">
              <div>
                <span className="font-bold text-zinc-200 block">Voice Language (ভয়েস ভাষা)</span>
                <span className="text-[11px] text-zinc-500">
                  Select voice readout language for AI screen analysis.
                </span>
              </div>
              <div className="flex items-center gap-1.5 bg-zinc-900 p-1 rounded-lg border border-zinc-800">
                <button
                  type="button"
                  onClick={() => onUpdateSettings({ voiceLanguage: 'BN' })}
                  className={`px-2.5 py-1 rounded text-xs font-bold transition-colors ${
                    (settings.voiceLanguage ?? 'BN') === 'BN'
                      ? 'bg-blue-600 text-white'
                      : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  বাংলা (BN)
                </button>
                <button
                  type="button"
                  onClick={() => onUpdateSettings({ voiceLanguage: 'EN' })}
                  className={`px-2.5 py-1 rounded text-xs font-bold transition-colors ${
                    settings.voiceLanguage === 'EN'
                      ? 'bg-blue-600 text-white'
                      : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  English
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between p-3 bg-zinc-950 rounded-xl border border-zinc-800">
              <div>
                <span className="font-bold text-zinc-200 block">Voice Readout (স্বয়ংক্রিয় ভয়েস কথা বলা)</span>
                <span className="text-[11px] text-zinc-500">
                  Speak out decision, pair, and reasons out loud in Bangla when signals change.
                </span>
              </div>
              <input
                type="checkbox"
                checked={settings.voiceAlerts}
                onChange={(e) => onUpdateSettings({ voiceAlerts: e.target.checked })}
                className="w-4 h-4 accent-blue-500"
              />
            </div>

            <div className="flex items-center justify-between p-3 bg-zinc-950 rounded-xl border border-zinc-800">
              <div>
                <span className="font-bold text-zinc-200 block">Audio Sound Effects</span>
                <span className="text-[11px] text-zinc-500">
                  Play subtle chimes for scan pings and alert signals.
                </span>
              </div>
              <input
                type="checkbox"
                checked={settings.soundAlerts}
                onChange={(e) => onUpdateSettings({ soundAlerts: e.target.checked })}
                className="w-4 h-4 accent-blue-500"
              />
            </div>
          </div>

          {/* AI Mandate */}
          <div className="p-3 bg-zinc-950 rounded-xl border border-zinc-800 space-y-2 text-[11px] text-zinc-400">
            <span className="font-bold text-blue-400 uppercase text-[10px] flex items-center gap-1.5">
              <Cpu className="w-3.5 h-3.5" />
              CAPITAL PRESERVATION DIRECTIVES:
            </span>
            <ul className="list-disc pl-4 space-y-1 text-[11px] leading-relaxed">
              <li>Never guess. Only analyze what is visible on screen.</li>
              <li>If screen is unclear or non-chart content: INSUFFICIENT DATA.</li>
              <li>If no high-probability setup exists: NO TRADE. Protect capital.</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};
