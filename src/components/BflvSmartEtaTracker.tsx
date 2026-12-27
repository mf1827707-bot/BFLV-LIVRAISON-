import React, { useState, useEffect } from 'react';
import { Order } from '../types';
import { BflvSmartETA, TrafficCondition, TransportMode } from '../types/etaTypes';
import { calculateBflvSmartETA, recalculateDynamicETA, TRAFFIC_FACTORS } from '../utils/bflvEtaEngine';
import {
  Clock,
  MapPin,
  Navigation,
  Truck,
  Plane,
  Ship,
  Train,
  Bike,
  Activity,
  AlertTriangle,
  History,
  RotateCcw,
  Sparkles,
  ShieldCheck,
  ChevronDown,
  ChevronUp,
  ArrowRight,
  TrendingDown,
  TrendingUp,
  Radio,
  Share2,
} from 'lucide-react';

interface BflvSmartEtaTrackerProps {
  order: Order;
  userRole?: 'client' | 'livreur' | 'entreprise' | 'admin';
  onSimulateProgress?: () => void;
}

export const BflvSmartEtaTracker: React.FC<BflvSmartEtaTrackerProps> = ({
  order,
  userRole = 'client',
}) => {
  const [smartEta, setSmartEta] = useState<BflvSmartETA>(() => calculateBflvSmartETA(order));
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const [showTrafficSim, setShowTrafficSim] = useState(false);

  // Recalculate when order status or order coordinates change
  useEffect(() => {
    setSmartEta(calculateBflvSmartETA(order));
  }, [order.status, order.id]);

  // Simulation handlers for dynamic demonstration of ETA recalculation
  const handleApplyTraffic = (traffic: TrafficCondition) => {
    const updated = recalculateDynamicETA(smartEta, {
      newTrafficCondition: traffic,
      reason: `Ajustement conditions de trafic : ${TRAFFIC_FACTORS[traffic].label}`,
    });
    setSmartEta(updated);
  };

  const handleSimulateStep = (remainingKm: number, customReason?: string) => {
    const updated = recalculateDynamicETA(smartEta, {
      newRemainingDistanceKm: remainingKm,
      reason: customReason || `Progression GPS en direct (${remainingKm} km)`,
    });
    setSmartEta(updated);
  };

  const getScopeBadge = () => {
    switch (smartEta.scope) {
      case 'city_to_city':
        return { label: '🏙️ Ville ➔ 🏙️ Ville (Interurbain)', color: 'bg-blue-50 text-blue-800 border-blue-200' };
      case 'city_to_country':
        return { label: '🏙️ Ville ➔ 🌍 Pays (Export)', color: 'bg-purple-50 text-purple-800 border-purple-200' };
      case 'country_to_city':
        return { label: '🌍 Pays ➔ 🏙️ Ville (Import)', color: 'bg-indigo-50 text-indigo-800 border-indigo-200' };
      case 'country_to_country':
        return { label: '🌍 Pays ➔ 🌍 Pays (International)', color: 'bg-purple-50 text-purple-800 border-purple-200' };
      case 'b2b_enterprise':
        return { label: '🏬 B2B Inter-Entreprises', color: 'bg-emerald-50 text-emerald-800 border-emerald-200' };
      default:
        return { label: '🛵 Livraison Locale BFLV (Dernier Km)', color: 'bg-orange-50 text-orange-800 border-orange-200' };
    }
  };

  const getModeIcon = (mode: TransportMode) => {
    switch (mode) {
      case 'avion':
        return <Plane className="w-4 h-4 text-purple-600" />;
      case 'bateau':
        return <Ship className="w-4 h-4 text-cyan-600" />;
      case 'train':
        return <Train className="w-4 h-4 text-emerald-600" />;
      case 'camion':
        return <Truck className="w-4 h-4 text-blue-600" />;
      case 'camionnette':
        return <Truck className="w-4 h-4 text-indigo-600" />;
      default:
        return <Bike className="w-4 h-4 text-orange-600" />;
    }
  };

  const scopeBadge = getScopeBadge();

  return (
    <div className="bg-white rounded-3xl border border-slate-200/90 shadow-lg overflow-hidden mb-6">
      {/* Top Banner with Scope & Recalculation status */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-indigo-950 px-5 py-3.5 text-white flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/15 text-[11px] font-bold">
            <Radio className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
            <span>IA BFLV • Moteur ETA Intelligent</span>
          </div>
          <span className="text-[11px] text-slate-300 font-medium hidden sm:inline">
            Actualisé à {smartEta.lastRecalculatedAt}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <span className={`text-[10px] font-black uppercase px-2.5 py-1 rounded-full border ${scopeBadge.color}`}>
            {scopeBadge.label}
          </span>
          <button
            onClick={() => setShowHistoryModal(!showHistoryModal)}
            className="flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-full bg-white/10 hover:bg-white/20 transition-all text-white cursor-pointer"
            title="Historique des estimations"
          >
            <History className="w-3 h-3" />
            <span>Audit ETA ({smartEta.history.length})</span>
          </button>
        </div>
      </div>

      {/* Main Core Display */}
      <div className="p-5 sm:p-6 space-y-5">
        {/* Origin ➔ Destination Route Banner */}
        <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2 min-w-0">
            <span className="text-base">{smartEta.origin.flag}</span>
            <div className="truncate">
              <span className="text-[10px] font-bold text-slate-400 block uppercase">Origine</span>
              <p className="font-black text-slate-800 truncate">{smartEta.origin.name} ({smartEta.origin.city})</p>
            </div>
          </div>

          <div className="flex flex-col items-center px-2 flex-shrink-0">
            <div className="flex items-center gap-1 text-indigo-600 font-black text-[11px]">
              {getModeIcon(smartEta.transportMode)}
              <span>{smartEta.totalTripDistanceKm} km</span>
            </div>
            <div className="w-16 sm:w-24 h-0.5 bg-indigo-200 relative my-0.5">
              <div
                className="absolute left-0 top-0 h-full bg-indigo-600 transition-all duration-500"
                style={{ width: `${smartEta.progressPercent}%` }}
              />
            </div>
            <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">
              {smartEta.progressPercent}% effectué
            </span>
          </div>

          <div className="flex items-center gap-2 min-w-0 text-right">
            <div className="truncate">
              <span className="text-[10px] font-bold text-slate-400 block uppercase">Destination</span>
              <p className="font-black text-slate-800 truncate">{smartEta.destination.recipientName} ({smartEta.destination.city})</p>
            </div>
            <span className="text-base">{smartEta.destination.flag}</span>
          </div>
        </div>

        {/* Dynamic ETA Hero Card */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Main Big ETA */}
          <div className="md:col-span-2 p-5 rounded-2xl bg-gradient-to-br from-orange-500 via-amber-500 to-orange-600 text-white shadow-md relative overflow-hidden">
            <div className="relative z-10 flex flex-col justify-between h-full">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-white/20 backdrop-blur-md">
                  {smartEta.etaType === 'gps_local' ? '📍 ETA GPS Directe' : '✈️ Estimation Logistique'}
                </span>
                <div className="flex items-center gap-1 text-[11px] font-bold bg-black/20 px-2.5 py-0.5 rounded-full">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-300" />
                  <span>Précision {smartEta.confidenceScore}%</span>
                </div>
              </div>

              <div className="my-3">
                <p className="text-xs font-semibold text-orange-100 mb-0.5">
                  {smartEta.etaType === 'gps_local' ? 'Arrivée estimée chez vous dans :' : 'Délai d’acheminement global :'}
                </p>
                <div className="text-3xl sm:text-4xl font-black tracking-tight text-white flex items-baseline gap-2">
                  <span>{smartEta.etaFormatted}</span>
                  {smartEta.etaExactTime && (
                    <span className="text-sm font-bold text-orange-100">
                      (~{smartEta.etaExactTime})
                    </span>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-between text-[11px] text-orange-100 pt-2 border-t border-white/20">
                <span>📍 Distance restante : <strong className="text-white">{smartEta.remainingDistanceKm} km</strong></span>
                <span>🚦 {TRAFFIC_FACTORS[smartEta.trafficCondition].label}</span>
              </div>
            </div>

            {/* Background Decoration */}
            <div className="absolute -right-6 -bottom-6 w-32 h-32 rounded-full bg-white/10 blur-xl pointer-events-none" />
          </div>

          {/* Real-time Driver Breakdown / Status */}
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider">
                  Détails du Trajet
                </span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                  En Direct
                </span>
              </div>

              <div className="space-y-2 text-slate-700">
                {smartEta.isLocalGpsActive ? (
                  <>
                    <div className="flex justify-between items-center py-1 border-b border-slate-200/60">
                      <span className="text-slate-500">Livreur ➔ Boutique :</span>
                      <strong className="text-slate-900 font-bold">{smartEta.distanceDriverToEnterpriseKm || 1.8} km</strong>
                    </div>
                    <div className="flex justify-between items-center py-1 border-b border-slate-200/60">
                      <span className="text-slate-500">Boutique ➔ Votre adresse :</span>
                      <strong className="text-slate-900 font-bold">{smartEta.distanceEnterpriseToClientKm || smartEta.totalTripDistanceKm} km</strong>
                    </div>
                    <div className="flex justify-between items-center py-1">
                      <span className="text-slate-500">Livreur assigné :</span>
                      <strong className="text-orange-600 font-bold">{smartEta.driverName}</strong>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="flex justify-between items-center py-1 border-b border-slate-200/60">
                      <span className="text-slate-500">Mode principal :</span>
                      <strong className="text-slate-900 font-bold uppercase">{smartEta.transportMode}</strong>
                    </div>
                    <div className="flex justify-between items-center py-1 border-b border-slate-200/60">
                      <span className="text-slate-500">Créneau estimé :</span>
                      <strong className="text-indigo-600 font-bold">
                        {smartEta.estimatedDateRange ? `${smartEta.estimatedDateRange.start} - ${smartEta.estimatedDateRange.end}` : '1 à 2 jours'}
                      </strong>
                    </div>
                    <div className="flex justify-between items-center py-1">
                      <span className="text-slate-500">Phase GPS final :</span>
                      <span className="text-slate-400 italic">Activée dès l’arrivée au Hub</span>
                    </div>
                  </>
                )}
              </div>
            </div>

            <button
              onClick={() => setShowTrafficSim(!showTrafficSim)}
              className="mt-3 w-full py-1.5 px-3 rounded-xl bg-white border border-slate-200 hover:bg-slate-100 font-bold text-slate-700 text-[11px] flex items-center justify-center gap-1 cursor-pointer transition-all shadow-2xs"
            >
              <Activity className="w-3.5 h-3.5 text-orange-600" />
              <span>Simulateur & Recalcul ETA</span>
            </button>
          </div>
        </div>

        {/* Interactive Dynamic ETA Simulation Bar (Requested in Specs: 7.8km -> 22 min, 5.4km -> 16 min, 2.1km -> 7 min) */}
        {showTrafficSim && (
          <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200 text-xs space-y-3 animate-fadeIn">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 font-black text-amber-900">
                <Sparkles className="w-4 h-4 text-amber-600" />
                <span>Simulateur de Recalcul Dynamique BFLV</span>
              </div>
              <span className="text-[10px] text-amber-700 font-bold">
                Testez l'adaptation automatique de l'ETA
              </span>
            </div>

            {/* Simulated Driver Movement */}
            <div>
              <span className="text-[11px] font-bold text-slate-700 block mb-1.5">
                Simuler l'avancement du livreur (Diminution de la distance) :
              </span>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => handleSimulateStep(7.8, 'Position Livreur : 7,8 km')}
                  className="py-2 px-2.5 rounded-xl bg-white border border-amber-200 hover:bg-amber-100/50 text-slate-800 font-bold text-[11px] text-center cursor-pointer"
                >
                  📍 7,8 km ➔ 22 min
                </button>
                <button
                  type="button"
                  onClick={() => handleSimulateStep(5.4, 'Position Livreur : 5,4 km')}
                  className="py-2 px-2.5 rounded-xl bg-white border border-amber-200 hover:bg-amber-100/50 text-slate-800 font-bold text-[11px] text-center cursor-pointer"
                >
                  📍 5,4 km ➔ 16 min
                </button>
                <button
                  type="button"
                  onClick={() => handleSimulateStep(2.1, 'Position Livreur : 2,1 km')}
                  className="py-2 px-2.5 rounded-xl bg-white border border-amber-200 hover:bg-amber-100/50 text-slate-800 font-bold text-[11px] text-center cursor-pointer"
                >
                  📍 2,1 km ➔ 7 min
                </button>
              </div>
            </div>

            {/* Simulated Traffic Impact */}
            <div>
              <span className="text-[11px] font-bold text-slate-700 block mb-1.5">
                Simuler les conditions de circulation en temps réel :
              </span>
              <div className="flex flex-wrap gap-1.5">
                {(['fluide', 'modere', 'dense', 'embouteillage', 'meteo_difficile'] as TrafficCondition[]).map((tr) => (
                  <button
                    key={tr}
                    type="button"
                    onClick={() => handleApplyTraffic(tr)}
                    className={`px-2.5 py-1 rounded-xl text-[10px] font-extrabold border cursor-pointer transition-all ${
                      smartEta.trafficCondition === tr
                        ? 'bg-amber-600 text-white border-amber-700 shadow-xs'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    {TRAFFIC_FACTORS[tr].label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Multimodal Logistics Stages Timeline */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-black text-slate-800 uppercase tracking-wider">
              Étapes Logistiques & Acheminement
            </span>
            <span className="text-[11px] font-bold text-indigo-600">
              Étape {smartEta.currentStageIndex + 1} sur {smartEta.totalStages}
            </span>
          </div>

          <div className="space-y-2.5">
            {smartEta.stages.map((st, index) => {
              const isCompleted = st.status === 'complete';
              const isActive = st.status === 'active';
              return (
                <div
                  key={st.id}
                  className={`p-3 rounded-2xl border transition-all flex items-center justify-between gap-3 ${
                    isActive
                      ? 'bg-orange-50/80 border-orange-300 ring-2 ring-orange-400/30 shadow-xs'
                      : isCompleted
                      ? 'bg-slate-50/60 border-slate-200 text-slate-700'
                      : 'bg-white border-slate-100 opacity-60 text-slate-400'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-8 h-8 rounded-xl flex items-center justify-center text-sm font-bold flex-shrink-0 ${
                        isActive
                          ? 'bg-orange-600 text-white shadow-xs'
                          : isCompleted
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-slate-100 text-slate-400'
                      }`}
                    >
                      {isCompleted ? '✓' : st.icon}
                    </div>

                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <h4 className={`text-xs font-black truncate ${isActive ? 'text-orange-950' : 'text-slate-900'}`}>
                          {st.label}
                        </h4>
                        {st.countryFlag && <span className="text-xs">{st.countryFlag}</span>}
                      </div>
                      <p className="text-[11px] text-slate-500 truncate">{st.description}</p>
                    </div>
                  </div>

                  <div className="text-right flex-shrink-0">
                    <span
                      className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full ${
                        isActive
                          ? 'bg-orange-200 text-orange-900'
                          : isCompleted
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-slate-100 text-slate-400'
                      }`}
                    >
                      {isActive ? 'En Cours' : isCompleted ? 'Terminé' : 'À venir'}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* ETA History Modal */}
      {showHistoryModal && (
        <div className="p-5 bg-slate-900 text-white border-t border-slate-800 text-xs animate-fadeIn">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <History className="w-4 h-4 text-orange-400" />
              <span className="font-black text-sm">Historique de Recalcul de l'ETA</span>
            </div>
            <button
              onClick={() => setShowHistoryModal(false)}
              className="text-slate-400 hover:text-white font-bold cursor-pointer"
            >
              Fermer ✕
            </button>
          </div>

          <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
            {smartEta.history.map((h, i) => (
              <div
                key={h.id}
                className="p-2.5 rounded-xl bg-white/5 border border-white/10 flex items-center justify-between gap-3 text-[11px]"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-slate-400">{h.timestamp}</span>
                    <strong className="text-orange-300 font-bold">{h.newEta}</strong>
                    {h.previousEta && h.previousEta !== 'Initialisation' && (
                      <span className="text-slate-500 line-through">({h.previousEta})</span>
                    )}
                  </div>
                  <p className="text-slate-300 text-[10px] mt-0.5">{h.reason}</p>
                </div>
                <div className="text-right text-[10px] text-slate-400 font-medium">
                  <span>{h.remainingDistanceKm} km</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
