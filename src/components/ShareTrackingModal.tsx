import React, { useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Order } from '../types';
import { useApp } from '../context/AppContext';
import {
  X,
  Share2,
  Copy,
  Check,
  MessageSquare,
  Phone,
  Send,
  Smartphone,
  Sparkles,
  MapPin,
  Clock,
  ShieldCheck,
  CheckCircle2,
  ExternalLink,
} from 'lucide-react';

interface ShareTrackingModalProps {
  isOpen: boolean;
  onClose: () => void;
  order: Order;
}

export const ShareTrackingModal: React.FC<ShareTrackingModalProps> = ({
  isOpen,
  onClose,
  order,
}) => {
  const { showToast } = useApp();
  const [copied, setCopied] = useState(false);
  const [customPhone, setCustomPhone] = useState(order.deliveryAddress.phone || '');
  const [simulatedSmsSent, setSimulatedSmsSent] = useState(false);

  if (!isOpen || !order) return null;

  const otpCode = order.id ? order.id.slice(-4).toUpperCase() || '7842' : '7842';
  const trackingUrl = `https://bflv.app/tracking/${order.orderNumber}`;

  const messageText = `Bonjour ! Voici le lien officiel pour suivre en direct la livraison de votre commande BFLV #${order.orderNumber} auprès de "${order.enterpriseName}".

🛵 Livreur : ${order.driverName || 'Moussa Sow (Agréé BFLV)'}
⏱️ Arrivée estimée : ${order.estimatedDeliveryTime || '15-20 min'}
🔐 Code Secret Sécurité (PIN OTP) : ${otpCode}

👉 Suivre en temps réel sur la carte :
${trackingUrl}`;

  const handleCopyLink = () => {
    navigator.clipboard?.writeText(trackingUrl);
    setCopied(true);
    showToast('Lien de suivi GPS copié dans le presse-papier !');
    setTimeout(() => setCopied(false), 2500);
  };

  const handleShareWhatsApp = () => {
    const cleanPhone = customPhone.replace(/[^0-9]/g, '');
    const waUrl = cleanPhone
      ? `https://wa.me/${cleanPhone}?text=${encodeURIComponent(messageText)}`
      : `https://wa.me/?text=${encodeURIComponent(messageText)}`;
    window.open(waUrl, '_blank');
    showToast('Ouverture de WhatsApp avec le message de suivi...');
  };

  const handleShareSms = () => {
    const smsUrl = `sms:${customPhone}?body=${encodeURIComponent(messageText)}`;
    window.location.href = smsUrl;
  };

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `Suivi Commande BFLV #${order.orderNumber}`,
          text: messageText,
          url: trackingUrl,
        });
        showToast('Partagé avec succès !');
      } catch (e) {
        // User cancelled or not supported
      }
    } else {
      handleCopyLink();
    }
  };

  const handleSendSimulatedSms = () => {
    if (!customPhone) {
      showToast('Veuillez entrer un numéro de téléphone valide');
      return;
    }
    setSimulatedSmsSent(true);
    showToast(`SMS de suivi BFLV expédié au ${customPhone} !`);
    setTimeout(() => setSimulatedSmsSent(false), 4000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-xs overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-lg w-full shadow-2xl overflow-hidden border border-slate-200 my-4">
        {/* Header */}
        <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-orange-950 text-white p-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-orange-500/20 border border-orange-400/30 flex items-center justify-center text-orange-400">
              <Share2 className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] uppercase font-black px-2 py-0.5 rounded-full bg-orange-500/30 text-orange-300 border border-orange-400/30">
                  Partage & Alertes SMS
                </span>
                <span className="text-xs font-mono text-slate-400">#{order.orderNumber}</span>
              </div>
              <h3 className="text-base font-black text-white">
                Partager le Suivi GPS en Direct
              </h3>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 sm:p-6 space-y-5">
          {/* Quick Sharing Buttons */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            {/* WhatsApp */}
            <button
              type="button"
              onClick={handleShareWhatsApp}
              className="p-3 rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-xs flex flex-col items-center justify-center gap-1.5 shadow-md shadow-emerald-500/20 active:scale-98 transition-all cursor-pointer"
            >
              <MessageSquare className="w-5 h-5" />
              <span>WhatsApp</span>
            </button>

            {/* SMS */}
            <button
              type="button"
              onClick={handleShareSms}
              className="p-3 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs flex flex-col items-center justify-center gap-1.5 shadow-md shadow-blue-600/20 active:scale-98 transition-all cursor-pointer"
            >
              <Smartphone className="w-5 h-5" />
              <span>Message SMS</span>
            </button>

            {/* Native Share / Copy */}
            <button
              type="button"
              onClick={handleNativeShare}
              className="col-span-2 sm:col-span-1 p-3 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs flex flex-col items-center justify-center gap-1.5 shadow-md active:scale-98 transition-all cursor-pointer"
            >
              <Share2 className="w-5 h-5 text-amber-400" />
              <span>Partager Partout</span>
            </button>
          </div>

          {/* Copyable Link Field */}
          <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200 space-y-2">
            <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider block">
              Lien public de tracking GPS en direct
            </span>
            <div className="flex items-center gap-2">
              <input
                type="text"
                readOnly
                value={trackingUrl}
                className="flex-1 bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-mono text-slate-700 focus:outline-hidden"
              />
              <button
                type="button"
                onClick={handleCopyLink}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                  copied
                    ? 'bg-emerald-600 text-white'
                    : 'bg-orange-600 hover:bg-orange-700 text-white shadow-xs'
                }`}
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copié' : 'Copier'}</span>
              </button>
            </div>
          </div>

          {/* Direct Phone Dispatcher (WhatsApp / SMS) */}
          <div className="bg-amber-50/70 p-4 rounded-2xl border border-amber-200/80 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-black text-amber-950 flex items-center gap-1.5">
                <Smartphone className="w-4 h-4 text-orange-600" />
                <span>Envoyer au Destinataire ou Client</span>
              </span>
              <span className="text-[10px] text-amber-700 font-medium">Notification automatique</span>
            </div>

            <div className="flex gap-2">
              <input
                type="tel"
                value={customPhone}
                onChange={(e) => setCustomPhone(e.target.value)}
                placeholder="Ex: +221 77 123 45 67 ou +33 6 12 34 56 78"
                className="flex-1 bg-white border border-amber-300 rounded-xl px-3 py-2 text-xs font-bold text-slate-800 placeholder-slate-400 focus:ring-2 focus:ring-orange-500 focus:outline-hidden"
              />
              <button
                type="button"
                onClick={handleSendSimulatedSms}
                className="px-4 py-2 bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-700 hover:to-amber-700 text-white rounded-xl text-xs font-black flex items-center gap-1.5 shadow-sm cursor-pointer active:scale-98"
              >
                <Send className="w-3.5 h-3.5" />
                <span>{simulatedSmsSent ? 'Envoyé !' : 'Envoyer SMS'}</span>
              </button>
            </div>
          </div>

          {/* SMS Timeline Simulator Preview */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-black uppercase text-slate-500 tracking-wider">
                Aperçu des SMS Automatiques BFLV
              </span>
              <span className="text-[10px] text-emerald-600 font-bold flex items-center gap-1">
                <ShieldCheck className="w-3 h-3" />
                Délivrance 100% Garantie
              </span>
            </div>

            <div className="bg-slate-900 text-slate-100 p-4 rounded-2xl text-xs font-mono space-y-2 border border-slate-800">
              <div className="flex items-start gap-2">
                <span className="text-amber-400 flex-shrink-0">📲</span>
                <p className="text-[11px] text-slate-300 leading-relaxed">
                  <strong className="text-white">[BFLV Info]</strong> Commande #{order.orderNumber} reçue par {order.enterpriseName}. Suivi live : <span className="text-amber-400 underline">{trackingUrl}</span> (Code PIN : <strong className="text-emerald-400">{otpCode}</strong>).
                </p>
              </div>

              <div className="flex items-start gap-2 pt-1 border-t border-slate-800">
                <span className="text-emerald-400 flex-shrink-0">🛵</span>
                <p className="text-[11px] text-slate-300 leading-relaxed">
                  <strong className="text-white">[BFLV Info]</strong> Votre livreur est en route ! Arrivée estimée dans 15 min. Donnez le code PIN <strong className="text-emerald-400">{otpCode}</strong> à la remise du colis.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="bg-slate-50 p-4 border-t border-slate-200 flex items-center justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-800 text-xs font-bold cursor-pointer"
          >
            Fermer
          </button>
        </div>
      </div>
    </div>
  );
};
