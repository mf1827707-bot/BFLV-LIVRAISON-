import React, { useEffect, useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Bell,
  Truck,
  Headphones,
  Package,
  X,
  ArrowRight,
  Volume2,
  VolumeX,
  Sparkles,
} from 'lucide-react';

export const PushNotificationBanner: React.FC = () => {
  const {
    activePushToast,
    dismissPushToast,
    pushPreferences,
    updatePushPreferences,
    navigateTo,
    setSelectedOrderId,
    setIsBflvTeamChatOpen,
  } = useApp();

  const [progress, setProgress] = useState(100);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (!activePushToast) return;

    const duration = activePushToast.autoDismissMs || 6500;
    setProgress(100);

    const startTime = Date.now();
    const interval = setInterval(() => {
      if (isPaused) return;

      const elapsed = Date.now() - startTime;
      const remaining = Math.max(0, 100 - (elapsed / duration) * 100);
      setProgress(remaining);

      if (remaining <= 0) {
        clearInterval(interval);
        dismissPushToast();
      }
    }, 50);

    return () => clearInterval(interval);
  }, [activePushToast, isPaused, dismissPushToast]);

  if (!activePushToast) return null;

  const handleAction = () => {
    if (activePushToast.type === 'bflv_team') {
      setIsBflvTeamChatOpen(true);
      dismissPushToast();
      return;
    }

    if (activePushToast.orderId) {
      setSelectedOrderId(activePushToast.orderId);
      navigateTo('order_tracking');
      dismissPushToast();
      return;
    }

    if (activePushToast.actionScreen) {
      navigateTo(activePushToast.actionScreen as any);
      dismissPushToast();
      return;
    }

    dismissPushToast();
  };

  const getTheme = () => {
    switch (activePushToast.type) {
      case 'bflv_team':
        return {
          bgGradient: 'from-slate-900 via-indigo-950 to-slate-900',
          borderColor: 'border-indigo-500/50',
          badgeBg: 'bg-indigo-500/20 text-indigo-300 border-indigo-500/30',
          icon: <Headphones className="w-4 h-4 text-indigo-400" />,
          category: 'Équipe BFLV en Direct',
          btnBg: 'bg-indigo-600 hover:bg-indigo-500 text-white',
          accentColor: 'bg-indigo-500',
        };
      case 'delivery':
        return {
          bgGradient: 'from-slate-900 via-amber-950 to-slate-900',
          borderColor: 'border-amber-500/50',
          badgeBg: 'bg-amber-500/20 text-amber-300 border-amber-500/30',
          icon: <Truck className="w-4 h-4 text-amber-400" />,
          category: 'Suivi de Livraison Express',
          btnBg: 'bg-amber-500 hover:bg-amber-400 text-slate-950 font-black',
          accentColor: 'bg-amber-500',
        };
      case 'order':
        return {
          bgGradient: 'from-slate-900 via-orange-950 to-slate-900',
          borderColor: 'border-orange-500/50',
          badgeBg: 'bg-orange-500/20 text-orange-300 border-orange-500/30',
          icon: <Package className="w-4 h-4 text-orange-400" />,
          category: 'Commande BFLV',
          btnBg: 'bg-orange-600 hover:bg-orange-500 text-white',
          accentColor: 'bg-orange-500',
        };
      default:
        return {
          bgGradient: 'from-slate-900 via-slate-800 to-slate-900',
          borderColor: 'border-slate-700',
          badgeBg: 'bg-slate-700/50 text-slate-300 border-slate-600',
          icon: <Bell className="w-4 h-4 text-orange-400" />,
          category: 'Notification BFLV',
          btnBg: 'bg-orange-600 hover:bg-orange-500 text-white',
          accentColor: 'bg-orange-500',
        };
    }
  };

  const theme = getTheme();

  return (
    <div
      className="fixed top-4 right-4 sm:right-6 z-[9999] max-w-sm sm:max-w-md w-full animate-in slide-in-from-top-6 fade-in duration-300 pointer-events-auto"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      role="alert"
      aria-live="assertive"
    >
      <div
        className={`relative overflow-hidden rounded-2xl bg-gradient-to-br ${theme.bgGradient} p-4 text-white shadow-2xl border ${theme.borderColor} backdrop-blur-xl ring-1 ring-white/10`}
      >
        {/* Top bar */}
        <div className="flex items-center justify-between gap-2 mb-2">
          <div className="flex items-center gap-2">
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-extrabold uppercase tracking-wide border ${theme.badgeBg}`}
            >
              {theme.icon}
              <span>{theme.category}</span>
            </span>
            <span className="text-[10px] text-slate-400 font-medium">
              {activePushToast.timestamp || 'À l’instant'}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            {/* Toggle sound shortcut */}
            <button
              type="button"
              onClick={() =>
                updatePushPreferences({ soundEnabled: !pushPreferences.soundEnabled })
              }
              title={
                pushPreferences.soundEnabled
                  ? 'Son des notifications activé'
                  : 'Son des notifications coupé'
              }
              className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            >
              {pushPreferences.soundEnabled ? (
                <Volume2 className="w-3.5 h-3.5 text-emerald-400" />
              ) : (
                <VolumeX className="w-3.5 h-3.5 text-slate-500" />
              )}
            </button>

            {/* Dismiss button */}
            <button
              type="button"
              onClick={dismissPushToast}
              className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              title="Fermer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Content body */}
        <div className="mb-3">
          <h4 className="font-extrabold text-sm text-white tracking-tight leading-snug">
            {activePushToast.title}
          </h4>
          <p className="text-xs text-slate-300 mt-1 leading-relaxed">
            {activePushToast.message}
          </p>
        </div>

        {/* Action Button & Details */}
        <div className="flex items-center justify-between gap-2 pt-2 border-t border-white/10">
          <span className="text-[10px] text-slate-400 flex items-center gap-1">
            <Sparkles className="w-3 h-3 text-amber-400 animate-pulse" />
            <span>Alerte Push BFLV Live</span>
          </span>

          <button
            type="button"
            onClick={handleAction}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all shadow-md active:scale-95 cursor-pointer ${theme.btnBg}`}
          >
            <span>
              {activePushToast.actionLabel ||
                (activePushToast.type === 'bflv_team'
                  ? 'Répondre à l’équipe'
                  : activePushToast.orderId
                  ? 'Suivre le colis'
                  : 'Ouvrir')}
            </span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Auto-dismiss progress bar */}
        <div className="absolute bottom-0 left-0 right-0 h-1 bg-white/10">
          <div
            className={`h-full ${theme.accentColor} transition-all ease-linear duration-50`}
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>
    </div>
  );
};
