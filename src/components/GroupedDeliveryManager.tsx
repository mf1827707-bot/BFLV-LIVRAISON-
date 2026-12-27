import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Layers,
  MapPin,
  Clock,
  Sparkles,
  CheckCircle2,
  Navigation,
  ArrowRight,
  TrendingDown,
  ShieldCheck,
  Zap,
  Leaf,
  Plus,
  Play,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { GroupedDeliveryRoute, GroupedStop } from '../types';

export const GroupedDeliveryManager: React.FC = () => {
  const {
    groupedRoutes,
    completeGroupedStop,
    createOrOptimizeGroupedRoute,
    orders,
    currentDriver,
    selectedCountry,
    showToast,
  } = useApp();

  const [activeRouteId, setActiveRouteId] = useState<string>(
    groupedRoutes[0]?.id || ''
  );

  const activeRoute =
    groupedRoutes.find((r) => r.id === activeRouteId) || groupedRoutes[0];

  const pendingOrders = orders.filter(
    (o) => o.status === 'recue' || o.status === 'preparee'
  );

  const handleGenerateBatch = () => {
    if (pendingOrders.length < 2) {
      // create simulated batch with available orders
      const orderIds = orders.slice(0, 3).map((o) => o.id);
      if (orderIds.length > 0) {
        const newRoute = createOrOptimizeGroupedRoute(orderIds);
        setActiveRouteId(newRoute.id);
      } else {
        showToast('Aucune commande disponible pour générer un itinéraire groupé.');
      }
      return;
    }
    const orderIds = pendingOrders.slice(0, 3).map((o) => o.id);
    const newRoute = createOrOptimizeGroupedRoute(orderIds);
    setActiveRouteId(newRoute.id);
  };

  return (
    <div id="bflv-grouped-delivery-manager" className="space-y-6">
      {/* Top Banner with Optimizer Stats */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-5 rounded-2xl bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white shadow-xl border border-indigo-500/20">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full bg-indigo-500/30 border border-indigo-400/40 text-indigo-300 text-xs font-black uppercase tracking-wider flex items-center gap-1">
              <Zap className="w-3.5 h-3.5" /> IA Logistique Multi-Arrêts
            </span>
          </div>
          <h2 className="text-xl font-black tracking-tight text-white">
            Tournées Groupées & Itinéraires Optimisés
          </h2>
          <p className="text-xs text-slate-300 max-w-lg">
            Regroupez automatiquement plusieurs livraisons proches pour maximiser vos gains et réduire l’empreinte carbone.
          </p>
        </div>

        <button
          onClick={handleGenerateBatch}
          className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-md shadow-indigo-600/30 transition active:scale-95 flex items-center gap-2 shrink-0"
        >
          <Sparkles className="w-4 h-4" />
          Optimiser un Nouveau Trajet
        </button>
      </div>

      {/* Available Batches Selector */}
      {groupedRoutes.length > 0 && (
        <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
          {groupedRoutes.map((r) => (
            <button
              key={r.id}
              onClick={() => setActiveRouteId(r.id)}
              className={`px-4 py-2 rounded-xl font-bold border transition whitespace-nowrap flex items-center gap-2 ${
                activeRoute?.id === r.id
                  ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 shadow-sm'
                  : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:border-slate-300'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>{r.routeName}</span>
              <span className="px-1.5 py-0.5 rounded-full bg-slate-200 dark:bg-slate-800 text-[10px]">
                {r.ordersCount} commandes
              </span>
            </button>
          ))}
        </div>
      )}

      {/* Active Route Content */}
      {activeRoute ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Stops List */}
          <div className="lg:col-span-2 space-y-4">
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-slate-900 dark:text-white text-base">
                    Séquence des Points d'Arrêt ({activeRoute.stops.length} étapes)
                  </h3>
                  <p className="text-xs text-slate-400">
                    Ordre calculé en temps réel pour minimiser la distance et les délais
                  </p>
                </div>
                <span
                  className={`px-3 py-1 rounded-full text-xs font-black uppercase ${
                    activeRoute.status === 'complete'
                      ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                      : 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300'
                  }`}
                >
                  {activeRoute.status === 'complete' ? 'Tournée Terminée' : 'En Cours'}
                </span>
              </div>

              {/* Steps timeline */}
              <div className="space-y-3 pt-2">
                {activeRoute.stops.map((stop, index) => {
                  const isComplete = stop.status === 'complete';
                  const isPickup = stop.stopType === 'pickup';

                  return (
                    <div
                      key={stop.id}
                      className={`p-4 rounded-xl border flex items-center justify-between gap-3 transition ${
                        isComplete
                          ? 'bg-slate-50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-800 opacity-60'
                          : 'bg-white dark:bg-slate-900 border-indigo-200 dark:border-indigo-900/60 shadow-sm'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <div
                          className={`w-7 h-7 rounded-full flex items-center justify-center font-bold text-xs shrink-0 mt-0.5 ${
                            isComplete
                              ? 'bg-slate-200 dark:bg-slate-700 text-slate-500'
                              : isPickup
                              ? 'bg-indigo-600 text-white'
                              : 'bg-emerald-600 text-white'
                          }`}
                        >
                          {index + 1}
                        </div>

                        <div>
                          <div className="flex items-center gap-2">
                            <span
                              className={`px-2 py-0.5 rounded text-[10px] font-black uppercase ${
                                isPickup
                                  ? 'bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300'
                                  : 'bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300'
                              }`}
                            >
                              {isPickup ? '📦 Récupération Enseigne' : '🏠 Livraison Client'}
                            </span>
                            <span className="text-xs text-slate-400">
                              Estimé : {stop.estimatedArrival}
                            </span>
                          </div>

                          <div className="font-bold text-sm text-slate-900 dark:text-white mt-1">
                            {stop.locationName}
                          </div>
                          <div className="text-xs text-slate-500 dark:text-slate-400">
                            {stop.address}
                          </div>
                          {stop.clientPhone && (
                            <div className="text-[11px] text-slate-400 mt-0.5 font-mono">
                              📞 {stop.clientPhone}
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="shrink-0">
                        {isComplete ? (
                          <span className="flex items-center gap-1 text-emerald-600 text-xs font-bold">
                            <CheckCircle2 className="w-4 h-4" /> Fait
                          </span>
                        ) : (
                          <button
                            onClick={() => completeGroupedStop(activeRoute.id, stop.id)}
                            className="px-3.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-sm transition active:scale-95 flex items-center gap-1"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Valider l'Étape
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Route Performance & Summary Card */}
          <div className="space-y-4">
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm space-y-4">
              <h3 className="font-bold text-slate-900 dark:text-white text-sm">
                Gains & Écologie de la Tournée
              </h3>

              <div className="p-4 rounded-xl bg-gradient-to-br from-indigo-50 to-blue-50 dark:from-indigo-950/40 dark:to-blue-950/40 border border-indigo-100 dark:border-indigo-800/40 space-y-1 text-center">
                <div className="text-xs font-bold text-indigo-700 dark:text-indigo-300">
                  Rémunération Totale Tournée
                </div>
                <div className="text-2xl font-black text-indigo-900 dark:text-white">
                  +{activeRoute.batchEarningsReward.toLocaleString()} {selectedCountry.currencySymbol}
                </div>
                <div className="text-[11px] text-indigo-600 dark:text-indigo-400">
                  Dont bonus de regroupement logistique inclus
                </div>
              </div>

              <div className="space-y-2.5 text-xs">
                <div className="flex justify-between py-1.5 border-b border-slate-100 dark:border-slate-800">
                  <span className="text-slate-500">Distance Optimisée</span>
                  <span className="font-bold text-slate-900 dark:text-white">
                    {activeRoute.estimatedTotalDistanceKm} km
                  </span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-slate-100 dark:border-slate-800">
                  <span className="text-slate-500">Durée Estimée</span>
                  <span className="font-bold text-slate-900 dark:text-white">
                    ~{activeRoute.estimatedTotalDurationMin} minutes
                  </span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-slate-100 dark:border-slate-800">
                  <span className="text-slate-500">Commandes Incluses</span>
                  <span className="font-bold text-slate-900 dark:text-white">
                    {activeRoute.ordersCount} colis
                  </span>
                </div>
                <div className="flex justify-between py-1.5 text-emerald-600 dark:text-emerald-400 font-bold">
                  <span className="flex items-center gap-1">
                    <Leaf className="w-3.5 h-3.5" /> CO2 Économisé
                  </span>
                  <span>-{activeRoute.carbonSavingsGrams} g CO2</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="p-12 text-center bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-3">
          <Layers className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto" />
          <h3 className="font-bold text-slate-900 dark:text-white text-base">
            Aucun itinéraire groupé en cours
          </h3>
          <p className="text-xs text-slate-400 max-w-sm mx-auto">
            Cliquez sur le bouton pour regrouper les commandes en attente et générer une tournée intelligente.
          </p>
          <button
            onClick={handleGenerateBatch}
            className="px-4 py-2 rounded-xl bg-indigo-600 text-white font-bold text-xs"
          >
            Générer un itinéraire groupé
          </button>
        </div>
      )}
    </div>
  );
};
export default GroupedDeliveryManager;
