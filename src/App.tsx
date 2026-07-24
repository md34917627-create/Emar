import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Header } from './components/Header';
import { ScreenShareController } from './components/ScreenShareController';
import { AnalysisDashboard } from './components/AnalysisDashboard';
import { LiveHUDOverlay } from './components/LiveHUDOverlay';
import { HistoryLogs } from './components/HistoryLogs';
import { SettingsModal } from './components/SettingsModal';
import { PresetsModal } from './components/PresetsModal';
import { MobileInstallModal } from './components/MobileInstallModal';
import { AlertToasts } from './components/AlertToasts';
import { AlertHistoryModal } from './components/AlertHistoryModal';
import {
  ChartAnalysisResult,
  AssistantSettings,
  SampleChartPreset,
  MarketAlert,
} from './types';
import { soundEngine } from './utils/audioAlerts';
import { evaluateMarketAlerts } from './utils/alertEvaluator';

const STORAGE_LOGS_KEY = 'ai_trading_assistant_logs_v1';
const STORAGE_SETTINGS_KEY = 'ai_trading_assistant_settings_v1';
const STORAGE_ALERTS_KEY = 'ai_trading_assistant_alerts_v1';

const DEFAULT_SETTINGS: AssistantSettings = {
  monitoringInterval: 5,
  voiceAlerts: true,
  soundAlerts: true,
  voiceLanguage: 'BN',
  riskTolerance: 'CONSERVATIVE',
  autoAnalyzeOnScreenChange: true,
  minConfidenceThreshold: 70,
  minBreakoutProbability: 65,
  alertOnSetupIdentified: true,
  alertOnSetupInvalidated: true,
  alertOnConditionChange: true,
  alertOnRiskWarning: true,
  desktopNotifications: false,
};

export default function App() {
  const [isMonitoring, setIsMonitoring] = useState<boolean>(false);
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [currentAnalysis, setCurrentAnalysis] = useState<ChartAnalysisResult | null>(null);
  const prevAnalysisRef = useRef<ChartAnalysisResult | null>(null);

  const [logs, setLogs] = useState<ChartAnalysisResult[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_LOGS_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [alerts, setAlerts] = useState<MarketAlert[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_ALERTS_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [settings, setSettings] = useState<AssistantSettings>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_SETTINGS_KEY);
      return saved ? { ...DEFAULT_SETTINGS, ...JSON.parse(saved) } : DEFAULT_SETTINGS;
    } catch {
      return DEFAULT_SETTINGS;
    }
  });

  // Modal visibility
  const [isSettingsOpen, setIsSettingsOpen] = useState<boolean>(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState<boolean>(false);
  const [isPresetsOpen, setIsPresetsOpen] = useState<boolean>(false);
  const [isAlertsOpen, setIsAlertsOpen] = useState<boolean>(false);
  const [isInstallOpen, setIsInstallOpen] = useState<boolean>(false);

  // Save state changes to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_LOGS_KEY, JSON.stringify(logs.slice(0, 50)));
    } catch (e) {
      console.warn('Failed to save logs to localStorage:', e);
    }
  }, [logs]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_ALERTS_KEY, JSON.stringify(alerts.slice(0, 50)));
    } catch (e) {
      console.warn('Failed to save alerts to localStorage:', e);
    }
  }, [alerts]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_SETTINGS_KEY, JSON.stringify(settings));
    } catch (e) {
      console.warn('Failed to save settings to localStorage:', e);
    }
  }, [settings]);

  // Update Settings helper
  const handleUpdateSettings = (newSettings: Partial<AssistantSettings>) => {
    setSettings((prev) => ({ ...prev, ...newSettings }));
  };

  // Alert handlers
  const handleDismissAlert = (id: string) => {
    setAlerts((prev) => prev.filter((a) => a.id !== id));
  };

  const handleClearAlerts = () => {
    setAlerts([]);
  };

  const handleMarkAlertsRead = () => {
    setAlerts((prev) => prev.map((a) => ({ ...a, isRead: true })));
  };

  // Trigger Gemini Chart Analysis
  const handleAnalyzeFrame = useCallback(
    async (base64Image: string, userNotes?: string) => {
      if (isAnalyzing) return;
      setIsAnalyzing(true);

      if (settings.soundAlerts) {
        soundEngine.playScanPing();
      }

      try {
        const response = await fetch('/api/analyze-chart', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            imageBase64: base64Image,
            userNotes,
            riskTolerance: settings.riskTolerance,
          }),
        });

        if (!response.ok) {
          const errData = await response.json().catch(() => ({}));
          throw new Error(errData.error || `Server response status: ${response.status}`);
        }

        const data = await response.json();
        const rawAnalysis = data.analysis;

        const result: ChartAnalysisResult = {
          id: `scan-${Date.now()}`,
          timestamp: data.timestamp || new Date().toISOString(),
          screenAnalysis: {
            pair: rawAnalysis.pair || 'UNKNOWN',
            timeframe: rawAnalysis.timeframe || 'UNKNOWN',
            currentMarketCondition: rawAnalysis.currentMarketCondition || 'N/A',
            trend: rawAnalysis.trend || 'UNCLEAR',
            support: rawAnalysis.support || 'N/A',
            resistance: rawAnalysis.resistance || 'N/A',
            marketStructure: rawAnalysis.marketStructure || 'N/A',
            liquiditySweep: rawAnalysis.liquiditySweep || 'N/A',
            breakoutStatus: rawAnalysis.breakoutStatus || 'N/A',
            retestConfirmation: rawAnalysis.retestConfirmation || 'N/A',
            riskLevel: rawAnalysis.riskLevel || 'UNKNOWN',
          },
          aiDecision: rawAnalysis.aiDecision || 'NO TRADE',
          breakoutAnalysis: {
            realBreakoutProbability: rawAnalysis.realBreakoutProbability ?? 50,
            fakeBreakoutProbability: rawAnalysis.fakeBreakoutProbability ?? 50,
          },
          tradingAdvice: {
            entryZone: rawAnalysis.entryZone || 'N/A',
            stopLoss: rawAnalysis.stopLoss || 'N/A',
            takeProfit: rawAnalysis.takeProfit || 'N/A',
            riskRewardRatio: rawAnalysis.riskRewardRatio || 'N/A',
            reasons: rawAnalysis.reasons || ['No detailed reasons provided.'],
          },
          isInsufficientData: Boolean(rawAnalysis.isInsufficientData),
          imageUri: base64Image,
        };

        // Evaluate market alerts
        const generatedAlerts = evaluateMarketAlerts(result, prevAnalysisRef.current, settings);
        if (generatedAlerts.length > 0) {
          setAlerts((prev) => [...generatedAlerts, ...prev]);

          // Browser Desktop Notification
          if (settings.desktopNotifications && 'Notification' in window && Notification.permission === 'granted') {
            generatedAlerts.forEach((alert) => {
              new Notification(`AI Trading Alert: ${alert.pair}`, {
                body: alert.summary,
                icon: '/favicon.ico',
              });
            });
          }
        }

        prevAnalysisRef.current = result;
        setCurrentAnalysis(result);
        setLogs((prev) => [result, ...prev]);

        // Audio Alerts Trigger
        if (settings.soundAlerts) {
          if (result.aiDecision === 'BUY' || result.aiDecision === 'SELL') {
            soundEngine.playSignalAlert(result.aiDecision);
          } else if (result.breakoutAnalysis.fakeBreakoutProbability > 65) {
            soundEngine.playWarningAlert();
          }
        }

        // Voice Readout Trigger (Bangla or English)
        if (settings.voiceAlerts) {
          soundEngine.speakDecision(
            result.screenAnalysis.pair,
            result.aiDecision,
            result.tradingAdvice.reasons[0] || '',
            result.bengaliSummary,
            settings.voiceLanguage || 'BN'
          );
        }
      } catch (err: any) {
        console.error('Frame analysis failed:', err);
        const isQuotaError =
          err?.message?.includes('quota') ||
          err?.message?.includes('429') ||
          err?.message?.includes('RESOURCE_EXHAUSTED') ||
          err?.message?.includes('Rate Limit');

        if (isQuotaError) {
          setIsMonitoring(false);
          const quotaAlert: MarketAlert = {
            id: `quota-alert-${Date.now()}`,
            timestamp: new Date().toISOString(),
            type: 'RISK_WARNING',
            severity: 'HIGH',
            title: 'Gemini API Rate Limit Reached',
            pair: 'RATE LIMIT',
            timeframe: 'SYSTEM',
            summary:
              'Gemini 3.6 Vision free rate limit reached (20 requests/day). Auto-watch paused automatically for 30 seconds to protect quota.',
            details: [
              'Automatic screen watching paused.',
              'Please wait ~30 seconds before manual scanning again or testing presets.',
            ],
            isRead: false,
          };
          setAlerts((prev) => [quotaAlert, ...prev]);

          if (settings.soundAlerts) {
            soundEngine.playWarningAlert();
          }
        }
      } finally {
        setIsAnalyzing(false);
      }
    },
    [isAnalyzing, settings]
  );

  const unreadAlertsCount = alerts.filter((a) => !a.isRead).length;

  return (
    <div className="min-h-screen bg-[#09090B] text-zinc-100 font-sans selection:bg-blue-500 selection:text-white flex flex-col antialiased">
      {/* Real-time Toast Notifications */}
      <AlertToasts
        alerts={alerts}
        onDismiss={handleDismissAlert}
        onOpenAlertCenter={() => {
          handleMarkAlertsRead();
          setIsAlertsOpen(true);
        }}
      />

      {/* Header Bar */}
      <Header
        isMonitoring={isMonitoring}
        isAnalyzing={isAnalyzing}
        settings={settings}
        unreadAlertsCount={unreadAlertsCount}
        onUpdateSettings={handleUpdateSettings}
        onOpenSettingsModal={() => setIsSettingsOpen(true)}
        onOpenHistoryModal={() => setIsHistoryOpen(true)}
        onOpenPresetsModal={() => setIsPresetsOpen(true)}
        onOpenAlertModal={() => {
          handleMarkAlertsRead();
          setIsAlertsOpen(true);
        }}
        onOpenInstallModal={() => setIsInstallOpen(true)}
        lastDecision={currentAnalysis?.aiDecision}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Screen Share Feed / Controls */}
        <section className="lg:col-span-5 flex flex-col gap-6">
          <ScreenShareController
            isMonitoring={isMonitoring}
            isAnalyzing={isAnalyzing}
            settings={settings}
            onStartMonitoring={() => setIsMonitoring(true)}
            onStopMonitoring={() => setIsMonitoring(false)}
            onAnalyzeFrame={handleAnalyzeFrame}
            onSelectPreset={(preset: SampleChartPreset) => {
              setIsPresetsOpen(false);
            }}
          />
        </section>

        {/* Right Column: AI Analysis Dashboard */}
        <section className="lg:col-span-7 flex flex-col gap-6">
          <AnalysisDashboard analysis={currentAnalysis} isAnalyzing={isAnalyzing} />
        </section>
      </main>

      {/* Floating HUD Overlay for active live screen watching */}
      <LiveHUDOverlay
        analysis={currentAnalysis}
        isAnalyzing={isAnalyzing}
        isMonitoring={isMonitoring}
        voiceAlerts={settings.voiceAlerts}
        onToggleVoice={() => handleUpdateSettings({ voiceAlerts: !settings.voiceAlerts })}
      />

      {/* Modals & Drawers */}
      <HistoryLogs
        isOpen={isHistoryOpen}
        onClose={() => setIsHistoryOpen(false)}
        logs={logs}
        onClearLogs={() => setLogs([])}
      />

      <AlertHistoryModal
        isOpen={isAlertsOpen}
        onClose={() => setIsAlertsOpen(false)}
        alerts={alerts}
        onClearAlerts={handleClearAlerts}
        onMarkAllAsRead={handleMarkAlertsRead}
      />

      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        settings={settings}
        onUpdateSettings={handleUpdateSettings}
      />

      <PresetsModal
        isOpen={isPresetsOpen}
        onClose={() => setIsPresetsOpen(false)}
        onSelectPreset={() => {}}
      />

      <MobileInstallModal
        isOpen={isInstallOpen}
        onClose={() => setIsInstallOpen(false)}
      />
    </div>
  );
}
