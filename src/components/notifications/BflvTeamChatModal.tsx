import React, { useState, useRef, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Headphones,
  Send,
  X,
  Sparkles,
  Bell,
  Volume2,
  VolumeX,
  Truck,
  ShieldCheck,
  CheckCircle2,
  RefreshCw,
  MessageSquare,
} from 'lucide-react';

export const BflvTeamChatModal: React.FC = () => {
  const {
    isBflvTeamChatOpen,
    setIsBflvTeamChatOpen,
    bflvTeamMessages,
    sendBflvTeamMessage,
    simulateBflvTeamIncomingMessage,
    pushPreferences,
    updatePushPreferences,
    requestPushPermission,
    triggerPushNotification,
    orders,
    activeOrder,
    advanceOrderStatus,
  } = useApp();

  const [inputText, setInputText] = useState('');
  const [permissionStatus, setPermissionStatus] = useState<string>('checking');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const targetOrder = activeOrder || orders[0];

  useEffect(() => {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      setPermissionStatus(window.Notification.permission);
    } else {
      setPermissionStatus('unsupported');
    }
  }, [isBflvTeamChatOpen]);

  useEffect(() => {
    if (isBflvTeamChatOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [isBflvTeamChatOpen, bflvTeamMessages]);

  if (!isBflvTeamChatOpen) return null;

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;
    sendBflvTeamMessage(inputText, targetOrder?.id);
    setInputText('');
  };

  const handleEnablePush = async () => {
    const granted = await requestPushPermission();
    if (typeof window !== 'undefined' && 'Notification' in window) {
      setPermissionStatus(window.Notification.permission);
    }
    if (granted) {
      triggerPushNotification({
        title: '🔔 Notifications Push BFLV Activées !',
        message: 'Vous recevrez désormais en temps réel les étapes de livraison et messages de l’équipe BFLV.',
        type: 'bflv_team',
      });
    }
  };

  const handleSimulateDeliveryUpdate = () => {
    if (targetOrder) {
      advanceOrderStatus(targetOrder.id);
    } else {
      triggerPushNotification({
        title: '🛵 Livreur BFLV en route vers votre adresse !',
        message: 'Votre commande #BFLV-94210 est prise en charge par Moussa S. Arrivée estimée dans 8 minutes.',
        type: 'delivery',
      });
    }
  };

  return (
    <div className="fixed inset-0 z-[9998] flex items-center justify-center p-3 sm:p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in">
      <div className="bg-white rounded-3xl max-w-lg w-full shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[90vh]">
        {/* Modal Header */}
        <div className="px-5 py-4 bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white flex items-center justify-between border-b border-indigo-900/40">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-indigo-600/30 border border-indigo-500/40 flex items-center justify-center text-indigo-300 shadow-inner">
              <Headphones className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-extrabold text-sm tracking-tight text-white">
                  Équipe Support & Logistique BFLV
                </h3>
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              </div>
              <p className="text-[11px] text-indigo-200">
                Liaison directe 24/7 • Alertes push en direct
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() =>
                updatePushPreferences({ soundEnabled: !pushPreferences.soundEnabled })
              }
              title={
                pushPreferences.soundEnabled ? 'Désactiver le son' : 'Activer le carillon sonore'
              }
              className="p-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-slate-300 transition-colors cursor-pointer"
            >
              {pushPreferences.soundEnabled ? (
                <Volume2 className="w-4 h-4 text-emerald-300" />
              ) : (
                <VolumeX className="w-4 h-4 text-slate-400" />
              )}
            </button>
            <button
              type="button"
              onClick={() => setIsBflvTeamChatOpen(false)}
              className="p-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-slate-300 hover:text-white transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Permission & System Status Banner */}
        <div className="px-4 py-2.5 bg-indigo-50/70 border-b border-indigo-100 flex items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2 text-indigo-950">
            <Bell className="w-4 h-4 text-indigo-600 flex-shrink-0" />
            <span>
              {permissionStatus === 'granted' ? (
                <strong className="text-emerald-700 font-bold">
                  Notifications Push actives (Navigateur & En-Direct)
                </strong>
              ) : permissionStatus === 'denied' ? (
                <span className="text-amber-700">
                  Notifications navigateur bloquées. Bannières in-app actives.
                </span>
              ) : (
                <span>Activez les alertes push pour ne manquer aucun message.</span>
              )}
            </span>
          </div>

          {permissionStatus !== 'granted' && permissionStatus !== 'unsupported' && (
            <button
              type="button"
              onClick={handleEnablePush}
              className="px-2.5 py-1 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-[11px] font-bold shadow-xs whitespace-nowrap cursor-pointer transition-colors"
            >
              Activer Push
            </button>
          )}
        </div>

        {/* Quick Simulation Bar for Testing Push Notifications */}
        <div className="px-4 py-2 bg-slate-50 border-b border-slate-200/80 flex flex-wrap items-center justify-between gap-2 text-[11px]">
          <span className="font-bold text-slate-600 flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5 text-amber-500" />
            <span>Simuler un push :</span>
          </span>
          <div className="flex items-center gap-1.5 flex-wrap">
            <button
              type="button"
              onClick={() => simulateBflvTeamIncomingMessage()}
              className="px-2.5 py-1 rounded-lg bg-indigo-100 hover:bg-indigo-200 text-indigo-900 font-bold flex items-center gap-1 transition-colors cursor-pointer"
              title="Simule un nouveau message envoyé par l'équipe BFLV"
            >
              <MessageSquare className="w-3 h-3 text-indigo-600" />
              <span>Message Équipe BFLV</span>
            </button>
            <button
              type="button"
              onClick={handleSimulateDeliveryUpdate}
              className="px-2.5 py-1 rounded-lg bg-amber-100 hover:bg-amber-200 text-amber-950 font-bold flex items-center gap-1 transition-colors cursor-pointer"
              title="Simule une progression en temps réel du statut de livraison"
            >
              <Truck className="w-3 h-3 text-amber-600" />
              <span>Statut Livraison</span>
            </button>
          </div>
        </div>

        {/* Chat Messages Stream */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3 min-h-[260px] bg-slate-50/50">
          {bflvTeamMessages.map((msg) => {
            const isUser = msg.sender === 'user';
            return (
              <div
                key={msg.id}
                className={`flex gap-2.5 items-end ${isUser ? 'justify-end' : 'justify-start'}`}
              >
                {!isUser && (
                  <div className="w-7 h-7 rounded-full bg-indigo-600 text-white text-xs font-bold flex items-center justify-center flex-shrink-0 shadow-xs">
                    {msg.avatar || '🎧'}
                  </div>
                )}
                <div
                  className={`max-w-[80%] rounded-2xl px-3.5 py-2.5 text-xs shadow-xs ${
                    isUser
                      ? 'bg-orange-600 text-white rounded-br-none'
                      : 'bg-white text-slate-800 border border-slate-200 rounded-bl-none'
                  }`}
                >
                  {!isUser && (
                    <div className="text-[10px] font-extrabold text-indigo-600 mb-0.5 flex items-center gap-1">
                      <span>{msg.senderName}</span>
                      <CheckCircle2 className="w-3 h-3 text-emerald-500 inline" />
                    </div>
                  )}
                  <p className="leading-relaxed whitespace-pre-wrap">{msg.text}</p>
                  <div
                    className={`text-[9px] mt-1 text-right ${
                      isUser ? 'text-orange-200' : 'text-slate-400'
                    }`}
                  >
                    {msg.timestamp}
                  </div>
                </div>
              </div>
            );
          })}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Form */}
        <form
          onSubmit={handleSend}
          className="p-3 bg-white border-t border-slate-200 flex items-center gap-2"
        >
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Écrivez à l’équipe logistique BFLV..."
            className="flex-1 bg-slate-100 rounded-2xl px-4 py-2.5 text-xs font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all"
          />
          <button
            type="submit"
            disabled={!inputText.trim()}
            className="p-2.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-200 text-white transition-colors cursor-pointer disabled:cursor-not-allowed shadow-sm active:scale-95"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
};
