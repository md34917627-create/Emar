import React from 'react';
import {
  Bell,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Info,
  X,
  ArrowRight,
  ShieldAlert,
} from 'lucide-react';
import { MarketAlert } from '../types';

interface AlertToastsProps {
  alerts: MarketAlert[];
  onDismiss: (id: string) => void;
  onOpenAlertCenter: () => void;
}

export const AlertToasts: React.FC<AlertToastsProps> = ({
  alerts,
  onDismiss,
  onOpenAlertCenter,
}) => {
  if (alerts.length === 0) return null;

  // Show top 3 unread/recent alerts
  const activeToasts = alerts.slice(0, 3);

  const getAlertStyle = (type: string, severity: string) => {
    if (type === 'SETUP_IDENTIFIED') {
      return {
        bg: 'bg-zinc-950/95 border-emerald-500/50 text-emerald-300 glow-emerald border-l-4 border-l-emerald-500',
        icon: <CheckCircle2 className="w-5 h-5 text-emerald-400 flex-shrink-0" />,
        badge: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
      };
    }
    if (type === 'SETUP_INVALIDATED') {
      return {
        bg: 'bg-zinc-950/95 border-amber-500/50 text-amber-300 glow-amber border-l-4 border-l-amber-500',
        icon: <XCircle className="w-5 h-5 text-amber-400 flex-shrink-0" />,
        badge: 'bg-amber-500/20 text-amber-400 border-amber-500/30',
      };
    }
    if (type === 'RISK_WARNING' || severity === 'CRITICAL') {
      return {
        bg: 'bg-zinc-950/95 border-rose-500/50 text-rose-300 glow-rose border-l-4 border-l-rose-500',
        icon: <ShieldAlert className="w-5 h-5 text-rose-400 flex-shrink-0" />,
        badge: 'bg-rose-500/20 text-rose-400 border-rose-500/30',
      };
    }
    return {
      bg: 'bg-zinc-950/95 border-blue-500/50 text-blue-300 glow-blue border-l-4 border-l-blue-500',
      icon: <Info className="w-5 h-5 text-blue-400 flex-shrink-0" />,
      badge: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
    };
  };

  return (
    <div className="fixed top-20 right-4 z-50 flex flex-col gap-3 max-w-sm w-full pointer-events-none">
      {activeToasts.map((alert) => {
        const style = getAlertStyle(alert.type, alert.severity);

        return (
          <div
            key={alert.id}
            className={`p-4 rounded-xl border backdrop-blur-xl shadow-2xl transition-all duration-300 pointer-events-auto flex flex-col gap-2 ${style.bg}`}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2">
                {style.icon}
                <div>
                  <div className="flex items-center gap-2">
                    <span className={`text-[9px] font-extrabold uppercase px-1.5 py-0.5 rounded border ${style.badge}`}>
                      {alert.type.replace('_', ' ')}
                    </span>
                    <span className="text-[10px] text-zinc-400 font-mono">
                      {new Date(alert.timestamp).toLocaleTimeString()}
                    </span>
                  </div>
                  <h4 className="font-bold text-xs text-white mt-1 leading-snug">
                    {alert.title}
                  </h4>
                </div>
              </div>

              <button
                onClick={() => onDismiss(alert.id)}
                className="p-1 text-zinc-500 hover:text-zinc-200 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-zinc-300 leading-relaxed font-sans pl-7">
              {alert.summary}
            </p>

            <div className="flex items-center justify-between pt-2 border-t border-white/10 pl-7 text-[11px]">
              <span className="font-mono text-zinc-400">
                {alert.pair} · {alert.timeframe}
              </span>
              <button
                onClick={onOpenAlertCenter}
                className="font-semibold text-cyan-400 hover:text-cyan-300 flex items-center gap-1 transition-colors"
              >
                Alert Details <ArrowRight className="w-3 h-3" />
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
};
