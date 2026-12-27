import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Zap,
  MapPin,
  Clock,
  DollarSign,
  Star,
  CheckCircle,
  XCircle,
  Truck,
  ShieldCheck,
  Award,
  Navigation,
  Package,
  Weight,
  Gauge,
  Sliders,
  ChevronDown,
  ChevronUp,
  AlertTriangle,
  Flame,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { DriverDispatchOffer } from '../types';

interface SmartDispatchModalProps {
  offer: DriverDispatchOffer | null;
  onClose: () => void;
}

export const SmartDispatchModal: React.FC<SmartDispatchModalProps> = ({ offer, onClose }) => {
  const { respondToDispatchOffer } = useApp();
  const [timeLeft, setTimeLeft] = useState<number>(60);
  const [showDeclineReasons, setShowDeclineReasons] = useState<boolean>(false);
  const [selectedDeclineReason, setSelectedDeclineReason] = useState<string>('Autre course en cours');
  const [showAllCriteria, setShowAllCriteria] = useState<boolean>(false);

  const declineOptions = [
    'Autre course en cours',
    'Pause carburant / Déjeuner',
    'Distance trop éloignée',
    'Véhicule en vérification technique',
    'Fin de service / Indisponible',
  ];

  useEffect(() => {
    if (!offer) return;
    setTimeLeft(60);
    const interval = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          respondToDispatchOffer(offer.id, false, 'Délai d’acceptation expiré (60s)');
          onClose();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [offer]);

  if (!offer) return null;

  const handleAccept = () => {
    respondToDispatchOffer(offer.id, true);
    onClose();
  };

  const handleConfirmDecline = () => {
    respondToDispatchOffer(offer.id, false, selectedDeclineReason);
    onClose();
  };

  const getVehicleIcon = (type?: string) => {
    switch (type) {
      case 'camion':
        return '🚚';
      case 'camionnette':
        return '🚐';
      case 'voiture':
        return '🚗';
      case 'moto':
      default:
        return '🛵';
    }
  };

  const criteriaList = [
    { label: '1. Distance jusqu’au commerce', score: offer.matchCriteria.distanceScore, weight: '18%' },
    { label: '2. ETA Récupération (Temps d’accès)', score: offer.matchCriteria.pickupEtaScore, weight: '12%' },
    { label: '3. Trajet destination client', score: offer.matchCriteria.dropoffEtaScore, weight: '8%' },
    { label: '4. Disponibilité & Charge active', score: offer.matchCriteria.workloadScore, weight: '12%' },
    { label: '5. Véhicule Flotte BFLV adapté', score: offer.matchCriteria.vehicleSuitabilityScore, weight: '15%' },
    { label: '6. Capacité de charge (Poids/Volume)', score: offer.matchCriteria.capacityScore, weight: '8%' },
    { label: '7. Urgence & Priorité horaire', score: offer.matchCriteria.urgencyScore, weight: '5%' },
    { label: '8. Fluidité trafic temps réel', score: offer.matchCriteria.trafficScore, weight: '7%' },
    { label: '9. Zone habituelle de livraison', score: offer.matchCriteria.zoneScore, weight: '5%' },
    { label: '10. Fiabilité & Note ⭐ historique', score: offer.matchCriteria.historicalPunctualityScore, weight: '10%' },
  ];

  return (
    <div id="smart_dispatch_modal_backdrop" className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-md overflow-y-auto">
      <motion.div
        initial={{ opacity: 0, scale: 0.92, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.92, y: 20 }}
        className="bg-white dark:bg-slate-900 rounded-3xl max-w-lg w-full p-5 sm:p-7 shadow-2xl border border-emerald-500/30 space-y-4 my-auto relative overflow-hidden text-slate-900 dark:text-white"
      >
        {/* Progress Bar Top */}
        <div className="absolute top-0 left-0 right-0 h-1.5 bg-slate-100 dark:bg-slate-800">
          <motion.div
            className="h-full bg-emerald-500"
            initial={{ width: '100%' }}
            animate={{ width: `${(timeLeft / 60) * 100}%` }}
            transition={{ ease: 'linear', duration: 1 }}
          />
        </div>

        {/* Top Header Match Score & Timer */}
        <div className="flex items-center justify-between pt-2">
          <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 text-xs font-black uppercase tracking-wider border border-emerald-500/20">
            <Zap className="w-3.5 h-3.5 fill-emerald-500" />
            Score IA BFLV : {offer.matchScore}%
          </div>

          {/* Countdown timer */}
          <div className="flex items-center gap-1.5 text-xs font-bold text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/60 px-3 py-1 rounded-full border border-amber-300 dark:border-amber-700/50">
            <Clock className="w-3.5 h-3.5 animate-spin" />
            <span>{timeLeft}s restantes</span>
          </div>
        </div>

        {/* Guaranteed Driver Payout Banner */}
        <div className="rounded-2xl bg-gradient-to-br from-emerald-600 via-emerald-700 to-teal-800 text-white p-4 sm:p-5 text-center shadow-lg relative overflow-hidden">
          <div className="text-[11px] font-bold text-emerald-200 uppercase tracking-widest flex items-center justify-center gap-1">
            <DollarSign className="w-3.5 h-3.5" />
            Rémunération Nette Livreur BFLV
          </div>
          <div className="text-3xl sm:text-4xl font-black mt-1 tracking-tight">
            +{offer.driverPayout.toLocaleString()} {offer.currency}
          </div>
          <div className="text-[11px] text-emerald-100/90 mt-1 flex items-center justify-center gap-1 font-medium">
            <ShieldCheck className="w-3.5 h-3.5" />
            Paiement direct & garanti sur votre portefeuille BFLV
          </div>
        </div>

        {/* Vehicle & Package Assignment Details */}
        <div className="grid grid-cols-2 gap-2 bg-slate-50 dark:bg-slate-800/60 p-3 rounded-2xl border border-slate-200/70 dark:border-slate-800 text-xs">
          <div className="flex items-center gap-2">
            <span className="text-xl">{getVehicleIcon(offer.assignedVehicleType)}</span>
            <div>
              <div className="text-[10px] text-slate-400 uppercase font-semibold">Véhicule Flotte BFLV</div>
              <div className="font-bold text-slate-800 dark:text-slate-100 truncate">
                {offer.assignedVehicleCode || 'Flotte BFLV Moto'}
              </div>
              <div className="text-[10px] text-emerald-600 dark:text-emerald-400 font-medium">
                {offer.assignedVehicleModel || 'Prêt pour mission'}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 border-l border-slate-200 dark:border-slate-700 pl-2">
            <Package className="w-5 h-5 text-indigo-500 shrink-0" />
            <div>
              <div className="text-[10px] text-slate-400 uppercase font-semibold">Colis & Poids</div>
              <div className="font-bold text-slate-800 dark:text-slate-100">
                {offer.packageWeightKg} kg • {offer.packageCount || 1} colis
              </div>
              <div className="text-[10px] text-slate-500 dark:text-slate-400 font-medium">
                ~{offer.distanceKm} km • ~{offer.estimatedDurationMin} min
              </div>
            </div>
          </div>
        </div>

        {/* Route Steps */}
        <div className="space-y-2.5 bg-slate-50 dark:bg-slate-800/50 p-4 rounded-2xl border border-slate-200/70 dark:border-slate-800 text-xs">
          <div className="flex items-start gap-3">
            <div className="w-6 h-6 rounded-full bg-amber-100 dark:bg-amber-950 text-amber-600 flex items-center justify-center font-bold shrink-0 mt-0.5 text-xs">
              1
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-[10px] text-slate-400 font-semibold uppercase">1. Récupération chez l'entreprise</div>
              <div className="font-bold text-slate-900 dark:text-white text-sm truncate">{offer.enterpriseName}</div>
              <div className="text-slate-500 dark:text-slate-400 truncate">{offer.enterpriseAddress}</div>
            </div>
          </div>

          <div className="border-l-2 border-dashed border-slate-300 dark:border-slate-700 ml-3 h-3" />

          <div className="flex items-start gap-3">
            <div className="w-6 h-6 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-600 flex items-center justify-center font-bold shrink-0 mt-0.5 text-xs">
              2
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-[10px] text-slate-400 font-semibold uppercase">2. Livraison finale au client</div>
              <div className="font-bold text-slate-900 dark:text-white text-sm truncate">{offer.clientName}</div>
              <div className="text-slate-500 dark:text-slate-400 truncate">{offer.deliveryDistrict}</div>
            </div>
          </div>
        </div>

        {/* 10 Smart Scoring Criteria Details (Collapsible) */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 p-3 text-xs">
          <button
            type="button"
            onClick={() => setShowAllCriteria(!showAllCriteria)}
            className="w-full flex items-center justify-between text-left font-bold text-slate-700 dark:text-slate-300 hover:text-emerald-600 transition"
          >
            <span className="flex items-center gap-1.5">
              <Sliders className="w-3.5 h-3.5 text-emerald-500" />
              Matrice de scoring IA BFLV (10 critères)
            </span>
            {showAllCriteria ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>

          {showAllCriteria ? (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              className="mt-3 space-y-1.5 pt-2 border-t border-slate-200 dark:border-slate-800"
            >
              {criteriaList.map((c, idx) => (
                <div key={idx} className="flex items-center justify-between text-[11px]">
                  <span className="text-slate-600 dark:text-slate-400">{c.label}</span>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] text-slate-400">({c.weight})</span>
                    <span className="font-bold text-emerald-600 dark:text-emerald-400">{c.score}%</span>
                  </div>
                </div>
              ))}
            </motion.div>
          ) : (
            <div className="grid grid-cols-2 gap-1.5 mt-2 text-[11px] text-emerald-600 dark:text-emerald-400 font-medium">
              <div className="flex items-center gap-1">
                <CheckCircle className="w-3 h-3 shrink-0" /> Distance GPS ({offer.matchCriteria.distanceScore}%)
              </div>
              <div className="flex items-center gap-1">
                <CheckCircle className="w-3 h-3 shrink-0" /> Véhicule Flotte ({offer.matchCriteria.vehicleSuitabilityScore}%)
              </div>
              <div className="flex items-center gap-1">
                <CheckCircle className="w-3 h-3 shrink-0" /> Note & Fiabilité ({offer.matchCriteria.historicalPunctualityScore}%)
              </div>
              <div className="flex items-center gap-1">
                <CheckCircle className="w-3 h-3 shrink-0" /> Charge libre ({offer.matchCriteria.workloadScore}%)
              </div>
            </div>
          )}
        </div>

        {/* Decline Reason Dropdown if user clicked Refuser */}
        <AnimatePresence>
          {showDeclineReasons && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              className="p-3 bg-red-50 dark:bg-red-950/40 rounded-2xl border border-red-200 dark:border-red-800 space-y-2 text-xs"
            >
              <div className="font-bold text-red-700 dark:text-red-300 flex items-center gap-1">
                <AlertTriangle className="w-3.5 h-3.5" />
                Motif du refus de la course :
              </div>
              <select
                value={selectedDeclineReason}
                onChange={(e) => setSelectedDeclineReason(e.target.value)}
                className="w-full p-2 bg-white dark:bg-slate-900 border border-red-300 dark:border-red-700 rounded-xl font-medium text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-red-500"
              >
                {declineOptions.map((opt, i) => (
                  <option key={i} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
              <div className="flex gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setShowDeclineReasons(false)}
                  className="flex-1 py-2 px-3 rounded-xl border border-slate-300 dark:border-slate-700 font-bold text-slate-700 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-800 transition text-[11px]"
                >
                  Annuler
                </button>
                <button
                  type="button"
                  onClick={handleConfirmDecline}
                  className="flex-1 py-2 px-3 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold transition text-[11px]"
                >
                  Confirmer le refus
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Action Buttons */}
        {!showDeclineReasons && (
          <div className="grid grid-cols-2 gap-3 pt-1">
            <button
              id="btn_decline_dispatch_offer"
              type="button"
              onClick={() => setShowDeclineReasons(true)}
              className="py-3 px-4 rounded-2xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold text-xs transition active:scale-98 text-center"
            >
              Refuser la course
            </button>
            <button
              id="btn_accept_dispatch_offer"
              type="button"
              onClick={handleAccept}
              className="py-3 px-4 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-lg shadow-emerald-600/25 transition active:scale-98 flex items-center justify-center gap-1.5"
            >
              <CheckCircle className="w-4 h-4" />
              Accepter la mission
            </button>
          </div>
        )}
      </motion.div>
    </div>
  );
};

export default SmartDispatchModal;
