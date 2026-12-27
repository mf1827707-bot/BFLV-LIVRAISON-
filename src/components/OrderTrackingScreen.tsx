import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { useI18n } from '../i18n/I18nContext';
import { getLocalizedInstructions } from '../i18n/translations/instructionsTranslator';
import { OrderStatus } from '../types';
import { RealTimeMap } from './RealTimeMap';
import { InvoiceAndDeliveryReceiptModal } from './InvoiceAndDeliveryReceiptModal';
import { ShareTrackingModal } from './ShareTrackingModal';
import { DeliveryProofModal } from './DeliveryProofModal';
import { DisputeModal } from './DisputeModal';
import { DriverRatingModal } from './DriverRatingModal';
import { BflvSmartEtaTracker } from './BflvSmartEtaTracker';
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  Bike,
  Store,
  MapPin,
  Phone,
  MessageSquare,
  Play,
  RotateCcw,
  Sparkles,
  ShieldCheck,
  Package,
  KeyRound,
  Lock,
  FileText,
  Share2,
  Camera,
  ShieldAlert,
  Printer,
  Check,
  Star,
  Gift,
  Calendar,
  EyeOff,
  Heart,
  Cake,
} from 'lucide-react';

export const OrderTrackingScreen: React.FC = () => {
  const { language, currentLanguage, t } = useI18n();
  const localizedConsignes = getLocalizedInstructions(language);

  const {
    activeOrder,
    orders,
    setSelectedOrderId,
    advanceOrderStatus,
    navigateTo,
    selectedCountry,
    showToast,
  } = useApp();

  const [isAutoSimulating, setIsAutoSimulating] = useState(false);
  const [isInvoiceModalOpen, setIsInvoiceModalOpen] = useState(false);
  const [invoiceInitialTab, setInvoiceInitialTab] = useState<'invoice' | 'receipt'>('invoice');
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [isProofModalOpen, setIsProofModalOpen] = useState(false);
  const [isDisputeModalOpen, setIsDisputeModalOpen] = useState(false);
  const [isRatingModalOpen, setIsRatingModalOpen] = useState(false);

  const order = activeOrder || orders[0];

  if (!order) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-3xl p-8 text-center border border-slate-200 shadow-xl">
          <Package className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h2 className="text-lg font-bold text-slate-800 mb-2">
            {t('orders.no_active_orders', 'Aucune commande active à suivre')}
          </h2>
          <p className="text-xs text-slate-500 mb-6">
            {t('orders.no_orders_subtitle', "Passez une commande auprès de l'un de nos partenaires pour suivre sa livraison en temps réel.")}
          </p>
          <button
            onClick={() => navigateTo('home')}
            className="w-full bg-orange-600 hover:bg-orange-700 text-white font-bold py-3 px-6 rounded-2xl text-xs"
          >
            {t('home.discover_stores', 'Découvrir les entreprises')}
          </button>
        </div>
      </div>
    );
  }

  const currencySymbol = selectedCountry?.currencySymbol || 'FCFA';

  // Stepper definition according to BFLV Intelligent Dispatch specifications with dynamic multi-language
  const steps: { id: OrderStatus; label: string; icon: string; desc: string }[] = [
    {
      id: 'recue',
      label: localizedConsignes.trackingStep1Label,
      icon: '📝',
      desc: localizedConsignes.trackingStep1Desc,
    },
    {
      id: 'preparee',
      label: localizedConsignes.trackingStep2Label,
      icon: '👨‍🍳',
      desc: localizedConsignes.trackingStep2Desc,
    },
    {
      id: 'prete',
      label: localizedConsignes.trackingStep3Label,
      icon: '🛍️',
      desc: localizedConsignes.trackingStep3Desc,
    },
    {
      id: 'attribuee',
      label: localizedConsignes.trackingStep4Label,
      icon: '⚡',
      desc: localizedConsignes.trackingStep4Desc,
    },
    {
      id: 'en_route_recuperation',
      label: localizedConsignes.trackingStep5Label,
      icon: '🛵',
      desc: localizedConsignes.trackingStep5Desc,
    },
    {
      id: 'arrive_recuperation',
      label: localizedConsignes.trackingStep6Label,
      icon: '🏪',
      desc: localizedConsignes.trackingStep6Desc,
    },
    {
      id: 'recuperee',
      label: localizedConsignes.trackingStep7Label,
      icon: '📦',
      desc: localizedConsignes.trackingStep7Desc,
    },
    {
      id: 'en_route',
      label: localizedConsignes.trackingStep8Label,
      icon: '🚀',
      desc: localizedConsignes.trackingStep8Desc,
    },
    {
      id: 'proximite',
      label: localizedConsignes.trackingStep9Label,
      icon: '📍',
      desc: localizedConsignes.trackingStep9Desc,
    },
    {
      id: 'livree',
      label: localizedConsignes.trackingStep10Label,
      icon: '🎉',
      desc: localizedConsignes.trackingStep10Desc,
    },
  ];

  const currentStepIndex = steps.findIndex((s) => s.id === order.status);

  // OTP Code for anti-theft delivery verification
  const secretOtpCode = order.id ? order.id.slice(-4).toUpperCase() || '7842' : '7842';

  // Simulation runner to watch the full live progression
  const handleStartAutoSimulation = () => {
    setIsAutoSimulating(true);
    showToast('Simulation live du parcours de livraison démarrée...');

    let step = 0;
    const interval = setInterval(() => {
      if (step < steps.length) {
        advanceOrderStatus(order.id, steps[step].id);
        step++;
      } else {
        clearInterval(interval);
        setIsAutoSimulating(false);
        showToast('Livraison terminée !');
      }
    }, 2800);
  };

  return (
    <div className="min-h-screen bg-slate-50/70 py-8 px-4 sm:px-6 pb-28">
      <div className="max-w-3xl mx-auto">
        {/* Top bar & Order selector */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
          <button
            onClick={() => navigateTo('home')}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-orange-600 bg-white px-3.5 py-1.5 rounded-full border border-slate-200 shadow-xs self-start cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Retour aux commerces</span>
          </button>

          {orders.length > 1 && (
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-500 font-semibold">
                Mes commandes :
              </span>
              <select
                value={order.id}
                onChange={(e) => setSelectedOrderId(e.target.value)}
                className="bg-white border border-slate-200 rounded-xl px-3 py-1 text-xs font-bold text-slate-800 shadow-xs focus:ring-2 focus:ring-orange-500"
              >
                {orders.map((ord) => (
                  <option key={ord.id} value={ord.id}>
                    #{ord.orderNumber} - {ord.enterpriseName}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        {/* Main Tracking Card */}
        <div className="bg-white rounded-3xl border border-slate-200/90 shadow-xl p-5 sm:p-8 mb-6">
          {/* Header */}
          <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-slate-100">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xs uppercase font-extrabold px-2.5 py-0.5 rounded-full bg-orange-100 text-orange-700">
                  Suivi GPS en direct
                </span>
                <span className="text-xs font-mono font-bold text-slate-400">
                  #{order.orderNumber}
                </span>
              </div>
              <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                {order.enterpriseName}
              </h1>
              <p className="text-xs text-slate-500 mt-0.5">
                Commandé le {new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </p>
            </div>

            {/* Estimated time */}
            <div className="bg-amber-50 border border-amber-200/80 rounded-2xl px-4 py-2.5 text-right">
              <span className="text-[10px] uppercase font-bold text-amber-800 tracking-wider">
                {order.isScheduled ? 'Créneau programmé' : 'Arrivée estimée'}
              </span>
              <div className="text-base sm:text-lg font-black text-amber-900 flex items-center gap-1.5 justify-end">
                {order.isScheduled ? <Calendar className="w-4 h-4 text-indigo-600" /> : <Clock className="w-4 h-4 text-orange-600" />}
                <span>{order.estimatedDeliveryTime || (order.isScheduled ? order.scheduledTiming?.displayLabel : '12-18 min')}</span>
              </div>
            </div>
          </div>

          {/* Special Feature Banners (Gift for someone else & Scheduled Delivery) */}
          {(order.isGiftOrForOther || order.isScheduled) && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-4">
              {order.isGiftOrForOther && order.recipientInfo && (
                <div className="p-4 rounded-2xl bg-gradient-to-br from-rose-50 via-pink-50/60 to-white border border-rose-200 text-xs shadow-xs">
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <div className="flex items-center gap-2 font-black text-rose-950">
                      <Gift className="w-4 h-4 text-rose-600" />
                      <span>Commande Cadeau pour un proche</span>
                    </div>
                    <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-rose-200 text-rose-900">
                      {order.recipientInfo.relationship || 'Surprise'}
                    </span>
                  </div>

                  <div className="space-y-1 text-slate-700">
                    <p>
                      Destinataire : <strong className="text-slate-900">{order.recipientInfo.name}</strong> ({order.recipientInfo.phone})
                    </p>
                    <p className="text-[11px] text-slate-500">
                      Livré à : {order.deliveryAddress?.street}, {order.deliveryAddress?.city}
                    </p>
                    {order.recipientInfo.noteToRecipient && (
                      <div className="mt-2 p-2 rounded-xl bg-white border border-rose-100 italic text-[11px] text-rose-900 flex items-start gap-1">
                        <Heart className="w-3.5 h-3.5 text-rose-500 flex-shrink-0 mt-0.5" />
                        <span>« {order.recipientInfo.noteToRecipient} »</span>
                      </div>
                    )}
                    <div className="flex items-center gap-3 pt-1 text-[10px] font-bold text-rose-700">
                      {order.recipientInfo.hidePriceOnDeliveryNote && (
                        <span className="flex items-center gap-1">
                          <EyeOff className="w-3 h-3" /> Prix masqué sur le bon
                        </span>
                      )}
                      {order.recipientInfo.sendSmsNotification && (
                        <span>📲 Destinataire notifié par SMS</span>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {order.isScheduled && order.scheduledTiming && (
                <div className="p-4 rounded-2xl bg-gradient-to-br from-indigo-50 via-blue-50/60 to-white border border-indigo-200 text-xs shadow-xs">
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <div className="flex items-center gap-2 font-black text-indigo-950">
                      <Calendar className="w-4 h-4 text-indigo-600" />
                      <span>Livraison Programmée à l’avance</span>
                    </div>
                    <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-indigo-200 text-indigo-900">
                      {order.scheduledTiming.occasion || 'Planifiée'}
                    </span>
                  </div>

                  <div className="space-y-1 text-slate-700">
                    <div className="flex items-center justify-between">
                      <span className="text-slate-500">Créneau de livraison :</span>
                      <span className="font-black text-indigo-700 bg-indigo-100 px-2 py-0.5 rounded-md">
                        {order.scheduledTiming.displayLabel}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 mt-1">
                      L'entreprise partenaire a reçu la commande pour confection préalable et la flotte BFLV est réservée.
                    </p>
                    {order.scheduledTiming.notes && (
                      <p className="text-[11px] text-indigo-900 italic mt-1 bg-white p-2 rounded-xl border border-indigo-100">
                        Consignes : {order.scheduledTiming.notes}
                      </p>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* BFLV Smart Dynamic ETA Engine Card */}
          <div className="mt-5">
            <BflvSmartEtaTracker order={order} userRole="client" />
          </div>

          {/* Real-time Interactive Leaflet GPS Map */}
          <div className="my-6">
            <RealTimeMap
              orderNumber={order.orderNumber}
              vendorName={order.enterpriseName}
              vendorCoords={order.coordinates?.enterprise || { lat: 14.671, lng: -17.432 }}
              clientCoords={order.coordinates?.client || { lat: 14.712, lng: -17.478 }}
              driverCoords={order.coordinates?.driver || { lat: 14.705, lng: -17.455 }}
              status={order.status}
              estimatedMinutes={order.estimatedDeliveryTime || '12 min'}
            />
          </div>

          {/* Anti-Theft Security PIN / OTP Box */}
          <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-orange-950 text-white rounded-3xl p-5 mb-6 shadow-lg border border-slate-700 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-2xl bg-orange-500/20 border border-orange-500/40 text-orange-400 flex items-center justify-center font-black">
                <KeyRound className="w-6 h-6" />
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-amber-300 tracking-wider block">
                  {localizedConsignes.pinSecurityTitle}
                </span>
                <p className="text-xs text-slate-300">
                  {localizedConsignes.checkoutOtpHelp || localizedConsignes.pinSecurityDesc}
                </p>
              </div>
            </div>

            <div className="bg-white/10 backdrop-blur-md px-5 py-2.5 rounded-2xl border border-white/20 text-center">
              <span className="text-[10px] text-slate-400 uppercase font-mono block">Code PIN</span>
              <span className="font-mono text-2xl font-black text-amber-300 tracking-widest">
                {secretOtpCode}
              </span>
            </div>
          </div>

          {/* Stepper Lifecycle */}
          <div className="mb-8">
            <h3 className="text-xs uppercase font-extrabold tracking-wider text-slate-400 mb-4">
              {t('orders.tracking_title', 'Progression de votre commande')}
            </h3>

            <div className="space-y-4 relative">
              {/* Connector line */}
              <div className="absolute left-5 top-5 bottom-5 w-0.5 bg-slate-200 z-0" />

              {steps.map((step, index) => {
                const isPassed = index <= currentStepIndex;
                const isCurrent = index === currentStepIndex;

                return (
                  <div
                    key={step.id}
                    className={`relative z-10 flex items-start gap-4 p-3 rounded-2xl transition-all ${
                      isCurrent
                        ? 'bg-orange-50/80 border border-orange-200 shadow-xs'
                        : isPassed
                        ? 'opacity-90'
                        : 'opacity-40'
                    }`}
                  >
                    {/* Step Icon Badge */}
                    <div
                      className={`w-10 h-10 rounded-2xl flex items-center justify-center text-sm font-bold shadow-xs flex-shrink-0 transition-transform ${
                        isCurrent
                          ? 'bg-gradient-to-tr from-orange-500 to-amber-500 text-white ring-4 ring-orange-200 scale-105'
                          : isPassed
                          ? 'bg-emerald-500 text-white'
                          : 'bg-slate-200 text-slate-400'
                      }`}
                    >
                      {isPassed && !isCurrent ? (
                        <CheckCircle2 className="w-5 h-5 text-white" />
                      ) : (
                        <span>{step.icon}</span>
                      )}
                    </div>

                    {/* Step Details */}
                    <div className="flex-1 min-w-0 pt-0.5">
                      <div className="flex items-center justify-between">
                        <h4
                          className={`text-xs sm:text-sm ${
                            isCurrent
                              ? 'font-black text-orange-950'
                              : isPassed
                              ? 'font-bold text-slate-800'
                              : 'font-semibold text-slate-400'
                          }`}
                        >
                          {step.label}
                        </h4>
                        {isCurrent && (
                          <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-orange-600 text-white animate-pulse">
                            En cours
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-500 mt-0.5">{step.desc}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Pro Logistics Actions Bar (Facturation, Bon de Livraison, Partage WhatsApp/SMS, Preuve & Litiges) */}
          <div className="bg-slate-900 text-white rounded-3xl p-4 sm:p-5 mb-6 border border-slate-800 shadow-xl space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
              <span className="text-[11px] font-black uppercase text-amber-400 tracking-wider flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-orange-400" />
                <span>Outils Professionnels de Commande</span>
              </span>
              <div className="flex items-center gap-2">
                <span className="bg-emerald-500/20 text-emerald-300 text-[10px] font-bold px-2 py-0.5 rounded-full border border-emerald-500/30">
                  Séquestre Actif
                </span>
                <span className="bg-orange-500/20 text-orange-300 text-[10px] font-bold px-2 py-0.5 rounded-full border border-orange-500/30">
                  Conforme Afrique & Europe
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {/* Facture Fiscale */}
              <button
                type="button"
                onClick={() => {
                  setInvoiceInitialTab('invoice');
                  setIsInvoiceModalOpen(true);
                }}
                className="p-3 rounded-2xl bg-white/10 hover:bg-white/20 border border-white/15 text-white text-left transition-all active:scale-98 cursor-pointer flex flex-col justify-between"
              >
                <FileText className="w-4 h-4 text-orange-400 mb-1" />
                <div>
                  <span className="text-xs font-black block">Facture Pro</span>
                  <span className="text-[10px] text-slate-400">PDF & Imprimable</span>
                </div>
              </button>

              {/* Bon de Livraison */}
              <button
                type="button"
                onClick={() => {
                  setInvoiceInitialTab('receipt');
                  setIsInvoiceModalOpen(true);
                }}
                className="p-3 rounded-2xl bg-white/10 hover:bg-white/20 border border-white/15 text-white text-left transition-all active:scale-98 cursor-pointer flex flex-col justify-between"
              >
                <Printer className="w-4 h-4 text-emerald-400 mb-1" />
                <div>
                  <span className="text-xs font-black block">Bon de Livraison</span>
                  <span className="text-[10px] text-slate-400">Décharge & Colis</span>
                </div>
              </button>

              {/* Partager Suivi */}
              <button
                type="button"
                onClick={() => setIsShareModalOpen(true)}
                className="p-3 rounded-2xl bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-700 hover:to-amber-700 text-white text-left transition-all active:scale-98 cursor-pointer flex flex-col justify-between shadow-md"
              >
                <Share2 className="w-4 h-4 text-amber-200 mb-1" />
                <div>
                  <span className="text-xs font-black block">Partager GPS</span>
                  <span className="text-[10px] text-orange-200">WhatsApp & SMS</span>
                </div>
              </button>

              {/* Preuve de Livraison / Clôture */}
              <button
                type="button"
                onClick={() => setIsProofModalOpen(true)}
                className="p-3 rounded-2xl bg-emerald-600/30 hover:bg-emerald-600/40 border border-emerald-500/40 text-emerald-200 text-left transition-all active:scale-98 cursor-pointer flex flex-col justify-between"
              >
                <Camera className="w-4 h-4 text-emerald-400 mb-1" />
                <div>
                  <span className="text-xs font-black block">Preuve Photo</span>
                  <span className="text-[10px] text-emerald-300">Signature & Clôture</span>
                </div>
              </button>
            </div>

            {/* Litige / Assistance */}
            <div className="pt-2 flex items-center justify-between text-[11px] text-slate-400 border-t border-slate-800/80">
              <span className="flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                <span>Protection Anti-Fraude Garantie BFLV</span>
              </span>
              <button
                type="button"
                onClick={() => setIsDisputeModalOpen(true)}
                className="text-red-400 hover:text-red-300 font-bold flex items-center gap-1 cursor-pointer transition-colors"
              >
                <ShieldAlert className="w-3.5 h-3.5" />
                <span>Signaler un problème / Litige</span>
              </button>
            </div>
          </div>

          {/* Post-Delivery Evaluation Trigger (When Delivered) */}
          {order.status === 'livree' && (
            <div className="p-5 rounded-3xl bg-gradient-to-r from-amber-500/10 via-orange-500/10 to-amber-500/10 border-2 border-amber-400/80 mb-6 relative overflow-hidden">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="flex items-start gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-amber-500 text-white flex items-center justify-center text-xl font-black shadow-md flex-shrink-0">
                    ⭐
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-[10px] uppercase font-black px-2 py-0.5 rounded-full bg-amber-500 text-white">
                        {order.isRatedByClient ? 'Avis Enregistré' : 'Action Client'}
                      </span>
                      <span className="text-xs font-bold text-amber-900">
                        Évaluation de la Livraison
                      </span>
                    </div>

                    <h3 className="font-extrabold text-slate-900 text-sm mt-0.5">
                      {order.isRatedByClient
                        ? `Merci ! Vous avez noté ${order.driverName || 'le livreur'} ${order.driverRating?.toFixed(1)} / 5 ★`
                        : `Évaluez votre livreur ${order.driverName || 'Moussa Sow'}`}
                    </h3>

                    <p className="text-xs text-slate-600 mt-0.5">
                      {order.isRatedByClient
                        ? order.driverComment
                          ? `« ${order.driverComment} »`
                          : 'Votre appréciation aide le livreur à débloquer ses récompenses professionnelles.'
                        : 'Attribuez une note de 1 à 5 étoiles (avec demi-étoiles) et laissez un mot d’encouragement.'}
                    </p>

                    {order.isRatedByClient && order.driverRatingTags && order.driverRatingTags.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-2">
                        {order.driverRatingTags.map((tag, tIdx) => (
                          <span
                            key={tIdx}
                            className="px-2 py-0.5 rounded-md bg-amber-100 text-amber-800 font-bold text-[10px]"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setIsRatingModalOpen(true)}
                  className={`w-full sm:w-auto py-3 px-5 rounded-2xl font-black text-xs transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer active:scale-98 ${
                    order.isRatedByClient
                      ? 'bg-white hover:bg-slate-50 text-slate-800 border border-slate-300'
                      : 'bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white shadow-amber-500/25'
                  }`}
                >
                  <Star className="w-4 h-4 fill-current" />
                  <span>{order.isRatedByClient ? 'Modifier mon évaluation' : '⭐ Évaluer mon livreur'}</span>
                </button>
              </div>
            </div>
          )}

          {/* Courier Card & Direct Contact */}
          <div className="p-4 sm:p-5 rounded-3xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4 mb-6 shadow-xs">
            <div className="flex items-center gap-3.5 w-full sm:w-auto">
              <div className="w-14 h-14 rounded-2xl bg-indigo-600 text-white flex items-center justify-center font-bold text-2xl flex-shrink-0 shadow-md">
                {order.assignedVehicleType === 'camion'
                  ? '🚚'
                  : order.assignedVehicleType === 'camionnette'
                  ? '🚐'
                  : order.assignedVehicleType === 'voiture'
                  ? '🚗'
                  : '🛵'}
              </div>
              <div>
                <div className="flex items-center gap-1.5 mb-1">
                  <span className="inline-flex items-center gap-1 text-[10px] uppercase font-black text-emerald-700 bg-emerald-100 px-2.5 py-0.5 rounded-full">
                    <ShieldCheck className="w-3 h-3" />
                    <span>Livreur Salarié / Agréé BFLV</span>
                  </span>
                  {order.assignedVehicleCode && (
                    <span className="text-[10px] font-bold text-indigo-700 bg-indigo-100 px-2 py-0.5 rounded-full">
                      {order.assignedVehicleCode}
                    </span>
                  )}
                </div>
                <h4 className="font-black text-base text-slate-900">
                  {order.driverName || 'Livreur Pro BFLV'}
                </h4>
                <p className="text-xs text-slate-600 font-medium">
                  {order.assignedVehicleModel || order.driverVehicle || 'Flotte Express BFLV'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              <a
                href={`tel:${order.driverPhone || '+221784561234'}`}
                onClick={(e) => {
                  e.preventDefault();
                  showToast(`Appel sécurisé vers le livreur BFLV : ${order.driverPhone || '+221 78 456 12 34'}`);
                }}
                className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-4 py-2.5 bg-white hover:bg-slate-100 border border-slate-200 text-slate-800 rounded-xl text-xs font-bold transition-all shadow-xs cursor-pointer"
              >
                <Phone className="w-3.5 h-3.5 text-emerald-600" />
                <span>Appeler</span>
              </a>

              <button
                onClick={() =>
                  showToast(`Message sécurisé envoyé au livreur pour la commande #${order.orderNumber}`)
                }
                className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition-all shadow-xs cursor-pointer"
              >
                <MessageSquare className="w-3.5 h-3.5" />
                <span>Message</span>
              </button>
            </div>
          </div>

          {/* Interactive Simulation & Test Controls */}
          <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200/80">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] uppercase font-bold text-amber-900 tracking-wider flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-orange-600" />
                <span>Contrôles de Démonstration en Direct</span>
              </span>
              <span className="text-[10px] text-amber-700">Simulez le cycle de livraison</span>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => advanceOrderStatus(order.id)}
                disabled={order.status === 'livree'}
                className="flex-1 py-2 px-3 bg-orange-600 hover:bg-orange-700 disabled:opacity-40 text-white text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <span>Étape suivante ➔</span>
              </button>

              <button
                onClick={handleStartAutoSimulation}
                disabled={isAutoSimulating || order.status === 'livree'}
                className="flex-1 py-2 px-3 bg-slate-900 hover:bg-slate-800 disabled:opacity-40 text-white text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Play className="w-3.5 h-3.5 text-amber-400" />
                <span>{isAutoSimulating ? 'Simulation...' : 'Lancer simulation auto'}</span>
              </button>

              <button
                onClick={() => advanceOrderStatus(order.id, 'recue')}
                className="p-2 bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 text-xs font-bold rounded-xl transition-all cursor-pointer"
                title="Réinitialiser le statut"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Order Details Accordion */}
          <div className="mt-6 pt-5 border-t border-slate-100 text-xs">
            <h4 className="font-bold text-slate-800 mb-2">Articles commandés :</h4>
            <div className="space-y-1.5 text-slate-600">
              {order.items.map((item, idx) => (
                <div key={idx} className="flex justify-between">
                  <span>
                    {item.quantity}x {item.name}
                  </span>
                  <span className="font-semibold text-slate-900">
                    {(item.price * item.quantity).toLocaleString()} {currencySymbol}
                  </span>
                </div>
              ))}
              <div className="flex justify-between pt-2 border-t border-slate-100 font-bold text-slate-800">
                <span>Frais de livraison</span>
                <span>{order.deliveryFee.toLocaleString()} {currencySymbol}</span>
              </div>
              <div className="flex justify-between text-sm font-black text-slate-900 pt-1">
                <span>Total réglé ({order.paymentMethod.toUpperCase()})</span>
                <span className="text-orange-600">{order.total.toLocaleString()} {currencySymbol}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 1. Modal Facture & Bon de Livraison Pro */}
      {isInvoiceModalOpen && (
        <InvoiceAndDeliveryReceiptModal
          isOpen={isInvoiceModalOpen}
          onClose={() => setIsInvoiceModalOpen(false)}
          order={order}
          initialTab={invoiceInitialTab}
        />
      )}

      {/* 2. Modal Partage WhatsApp / SMS */}
      {isShareModalOpen && (
        <ShareTrackingModal
          isOpen={isShareModalOpen}
          onClose={() => setIsShareModalOpen(false)}
          order={order}
        />
      )}

      {/* 3. Modal Preuve de Livraison & Déblocage Séquestre */}
      {isProofModalOpen && (
        <DeliveryProofModal
          isOpen={isProofModalOpen}
          onClose={() => setIsProofModalOpen(false)}
          order={order}
        />
      )}

      {/* 4. Modal Gestion des Litiges */}
      {isDisputeModalOpen && (
        <DisputeModal
          isOpen={isDisputeModalOpen}
          onClose={() => setIsDisputeModalOpen(false)}
          order={order}
        />
      )}

      {/* 5. Modal Évaluation & Notation du Livreur (1 à 5 étoiles) */}
      {isRatingModalOpen && (
        <DriverRatingModal
          isOpen={isRatingModalOpen}
          onClose={() => setIsRatingModalOpen(false)}
          order={order}
          onOpenDispute={() => setIsDisputeModalOpen(true)}
        />
      )}
    </div>
  );
};
