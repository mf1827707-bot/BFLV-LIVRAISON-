import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import {
  Bell,
  CheckCheck,
  X,
  Package,
  Truck,
  Sparkles,
  AlertCircle,
  Headphones,
  Volume2,
  VolumeX,
  ExternalLink,
  MessageSquare,
} from 'lucide-react';

interface NotificationModalProps {
  onClose: () => void;
}

export const NotificationModal: React.FC<NotificationModalProps> = ({ onClose }) => {
  const {
    notifications,
    markNotificationAsRead,
    markAllNotificationsAsRead,
    navigateTo,
    setSelectedOrderId,
    pushPreferences,
    updatePushPreferences,
    requestPushPermission,
    setIsBflvTeamChatOpen,
    simulateBflvTeamIncomingMessage,
  } = useApp();

  const [browserPermission, setBrowserPermission] = useState<string>('default');

  useEffect(() => {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      setBrowserPermission(window.Notification.permission);
    }
  }, []);

  const getIcon = (type: string) => {
    switch (type) {
      case 'order':
        return <Package className="w-4 h-4 text-orange-600" />;
      case 'delivery':
        return <Truck className="w-4 h-4 text-amber-600" />;
      case 'promo':
        return <Sparkles className="w-4 h-4 text-yellow-600" />;
      case 'bflv_team':
        return <Headphones className="w-4 h-4 text-indigo-600" />;
      default:
        return <AlertCircle className="w-4 h-4 text-blue-600" />;
    }
  };

  const handleEnablePush = async () => {
    const granted = await requestPushPermission();
    if (typeof window !== 'undefined' && 'Notification' in window) {
      setBrowserPermission(window.Notification.permission);
    }
  };

  return (
    <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white rounded-3xl shadow-2xl border border-slate-200/90 py-3 z-50 animate-in fade-in zoom-in-95 overflow-hidden">
      {/* Header */}
      <div className="px-4 pb-2.5 border-b border-slate-100 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-orange-100 text-orange-600 flex items-center justify-center">
            <Bell className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-bold text-sm text-slate-900 leading-tight">Notifications & Push</h3>
            <p className="text-[10px] text-slate-400">Alertes livraisons & messages BFLV</p>
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          {notifications.some((n) => !n.read) && (
            <button
              onClick={markAllNotificationsAsRead}
              className="text-[11px] font-semibold text-orange-600 hover:text-orange-700 flex items-center gap-1 px-2 py-1 rounded-lg hover:bg-orange-50 cursor-pointer transition-colors"
              title="Tout marquer comme lu"
            >
              <CheckCheck className="w-3.5 h-3.5" />
              <span>Tout lu</span>
            </button>
          )}
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 rounded-xl hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Push Quick Settings Bar */}
      <div className="px-4 py-2 bg-slate-50 border-b border-slate-100 flex items-center justify-between text-[11px]">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() =>
              updatePushPreferences({ soundEnabled: !pushPreferences.soundEnabled })
            }
            className={`flex items-center gap-1 font-semibold px-2 py-1 rounded-lg transition-colors cursor-pointer ${
              pushPreferences.soundEnabled
                ? 'bg-emerald-100 text-emerald-800'
                : 'bg-slate-200 text-slate-600'
            }`}
          >
            {pushPreferences.soundEnabled ? (
              <Volume2 className="w-3.5 h-3.5 text-emerald-600" />
            ) : (
              <VolumeX className="w-3.5 h-3.5" />
            )}
            <span>{pushPreferences.soundEnabled ? 'Son activé' : 'Son muet'}</span>
          </button>

          {browserPermission !== 'granted' && (
            <button
              type="button"
              onClick={handleEnablePush}
              className="text-[11px] font-bold text-indigo-600 hover:text-indigo-700 underline cursor-pointer"
            >
              Autoriser Push
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={() => {
            setIsBflvTeamChatOpen(true);
            onClose();
          }}
          className="flex items-center gap-1 font-bold text-indigo-700 hover:text-indigo-900 bg-indigo-50 hover:bg-indigo-100 px-2 py-1 rounded-lg transition-colors cursor-pointer"
        >
          <Headphones className="w-3 h-3" />
          <span>Équipe BFLV</span>
        </button>
      </div>

      {/* Notifications List */}
      <div className="max-h-80 overflow-y-auto divide-y divide-slate-100">
        {notifications.length === 0 ? (
          <div className="py-8 text-center text-slate-400 text-xs px-4">
            <p>Aucune notification pour le moment.</p>
            <button
              type="button"
              onClick={() => simulateBflvTeamIncomingMessage()}
              className="mt-2 text-xs font-bold text-orange-600 hover:text-orange-700 cursor-pointer"
            >
              Tester une notification de l’équipe BFLV
            </button>
          </div>
        ) : (
          notifications.map((notif) => (
            <div
              key={notif.id}
              onClick={() => {
                markNotificationAsRead(notif.id);
                if (notif.type === 'bflv_team') {
                  setIsBflvTeamChatOpen(true);
                  onClose();
                } else if (notif.orderId) {
                  setSelectedOrderId(notif.orderId);
                  navigateTo('order_tracking');
                  onClose();
                }
              }}
              className={`p-3 hover:bg-orange-50/50 cursor-pointer transition-colors flex items-start gap-3 ${
                !notif.read ? 'bg-orange-50/30' : ''
              }`}
            >
              <div className="p-2 rounded-xl bg-white border border-slate-100 shadow-xs flex-shrink-0 mt-0.5">
                {getIcon(notif.type)}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-1">
                  <h4
                    className={`text-xs truncate ${
                      !notif.read ? 'font-bold text-slate-900' : 'font-medium text-slate-700'
                    }`}
                  >
                    {notif.title}
                  </h4>
                  <span className="text-[10px] text-slate-400 flex-shrink-0">
                    {notif.timestamp}
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 mt-0.5 line-clamp-2">
                  {notif.message}
                </p>
                {notif.orderId && (
                  <span className="inline-block mt-1 text-[10px] font-bold text-orange-600">
                    Voir le suivi ➔
                  </span>
                )}
                {notif.type === 'bflv_team' && (
                  <span className="inline-block mt-1 text-[10px] font-bold text-indigo-600">
                    Ouvrir la discussion ➔
                  </span>
                )}
              </div>
              {!notif.read && (
                <span className="w-2 h-2 rounded-full bg-orange-600 flex-shrink-0 mt-1.5" />
              )}
            </div>
          ))
        )}
      </div>

      {/* Footer link to BFLV Team */}
      <div className="px-4 py-2 border-t border-slate-100 bg-slate-50/60 flex items-center justify-between text-[11px] text-slate-500">
        <span>Canal d’alerte en temps réel BFLV</span>
        <button
          type="button"
          onClick={() => {
            simulateBflvTeamIncomingMessage();
          }}
          className="text-[11px] font-bold text-orange-600 hover:text-orange-700 cursor-pointer flex items-center gap-1"
        >
          <MessageSquare className="w-3 h-3" />
          <span>Simuler alerte</span>
        </button>
      </div>
    </div>
  );
};
