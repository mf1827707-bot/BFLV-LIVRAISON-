import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Order } from '../../types';
import { BflvSmartETA, DeliveryScope, TrafficCondition, TransportMode } from '../../types/etaTypes';
import {
  calculateBflvSmartETA,
  recalculateDynamicETA,
  TRAFFIC_FACTORS,
  TRANSPORT_AVERAGE_SPEEDS_KMH,
  getCountryFlag,
} from '../../utils/bflvEtaEngine';
import {
  Radio,
  Clock,
  MapPin,
  Truck,
  Plane,
  Ship,
  Train,
  Bike,
  AlertTriangle,
  RotateCcw,
  Sparkles,
  ShieldCheck,
  CheckCircle2,
  Filter,
  Search,
  ArrowRight,
  TrendingDown,
  TrendingUp,
  Activity,
  Zap,
} from 'lucide-react';

export const BflvEtaControlCenter: React.FC = () => {
  const { orders, advanceOrderStatus, showToast, selectedCountry } = useApp();

  const [selectedScope, setSelectedScope] = useState<'all' | DeliveryScope>('all');
  const [selectedFilterStatus, setSelectedFilterStatus] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedOrderForModal, setSelectedOrderForModal] = useState<Order | null>(null);

  // Active ETA models mapped to order IDs
  const [etaStates, setEtaStates] = useState<Record<string, BflvSmartETA>>(() => {
    const initialMap: Record<string, BflvSmartETA> = {};
    orders.forEach((o) => {
      initialMap[o.id] = calculateBflvSmartETA(o);
    });
    return initialMap;
  });

  const currency = selectedCountry?.currencySymbol || 'FCFA';

  // Force recalculate single order ETA
  const handleRecalculateOrder = (orderId: string, traffic: TrafficCondition = 'dense', delayMin: number = 5) => {
    const current = etaStates[orderId] || calculateBflvSmartETA(orders.find((o) => o.id === orderId)!);
    const updated = recalculateDynamicETA(current, {
      newTrafficCondition: traffic,
      additionalDelayMinutes: delayMin,
      reason: `Recalcul forcé IA Admin (${TRAFFIC_FACTORS[traffic].label})`,
    });

    setEtaStates((prev) => ({ ...prev, [orderId]: updated }));
    showToast(`ETA recalculée par l'IA BFLV pour la commande #${current.orderNumber} : ${updated.etaFormatted}`);
  };

  // Filter orders
  const filteredOrders = orders.filter((o) => {
    const eta = etaStates[o.id] || calculateBflvSmartETA(o);

    if (selectedScope !== 'all' && eta.scope !== selectedScope) return false;
    if (selectedFilterStatus !== 'all' && o.status !== selectedFilterStatus) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        o.orderNumber.toLowerCase().includes(q) ||
        o.enterpriseName.toLowerCase().includes(q) ||
        (o.deliveryAddress?.recipientName || '').toLowerCase().includes(q) ||
        (o.deliveryAddress?.city || '').toLowerCase().includes(q)
      );
    }
    return true;
  });

  // Calculate metrics
  const totalActive = orders.filter((o) => o.status !== 'livree' && o.status !== 'annulee').length;
  const delayedCount = (Object.values(etaStates) as BflvSmartETA[]).filter((e) => e.isDelayed).length;
  const onTimeRate = totalActive > 0 ? Math.round(((totalActive - delayedCount) / totalActive) * 100) : 98;

  return (
    <div className="space-y-6">
      {/* Top Metrics Header */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white rounded-3xl p-6 shadow-xl relative overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-indigo-500/20 border border-indigo-400/30 flex items-center justify-center text-indigo-400">
              <Radio className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-indigo-500/30 text-indigo-300 border border-indigo-400/30">
                  Tour de Contrôle
                </span>
                <span className="text-xs text-indigo-200">Moteur Algorithmique BFLV 2026</span>
              </div>
              <h2 className="text-xl font-black text-white">
                Supervision Logistique & ETA en Temps Réel
              </h2>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => {
                orders.forEach((o) => handleRecalculateOrder(o.id, 'fluide', 0));
                showToast('Synchronisation & recalcul global des ETA BFLV effectué.');
              }}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-black rounded-xl shadow-sm flex items-center gap-2 cursor-pointer transition-all active:scale-95"
            >
              <Sparkles className="w-4 h-4 text-amber-300" />
              <span>Recalculer Tout par IA</span>
            </button>
          </div>
        </div>

        {/* 4 KPIs */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6 pt-5 border-t border-white/10">
          <div className="bg-white/5 backdrop-blur-xs p-3.5 rounded-2xl border border-white/10">
            <span className="text-[10px] text-slate-300 uppercase font-bold block">Expéditions Actives</span>
            <div className="text-2xl font-black text-white mt-0.5">{totalActive}</div>
            <span className="text-[10px] text-indigo-300 font-semibold">Local & International</span>
          </div>

          <div className="bg-white/5 backdrop-blur-xs p-3.5 rounded-2xl border border-white/10">
            <span className="text-[10px] text-slate-300 uppercase font-bold block">Taux de Ponctualité</span>
            <div className="text-2xl font-black text-emerald-400 mt-0.5">{onTimeRate}%</div>
            <span className="text-[10px] text-emerald-300 font-semibold">Conforme à l'ETA</span>
          </div>

          <div className="bg-white/5 backdrop-blur-xs p-3.5 rounded-2xl border border-white/10">
            <span className="text-[10px] text-slate-300 uppercase font-bold block">Alertes Retards</span>
            <div className="text-2xl font-black text-amber-400 mt-0.5">{delayedCount}</div>
            <span className="text-[10px] text-amber-300 font-semibold">Trafic ou Dédouanement</span>
          </div>

          <div className="bg-white/5 backdrop-blur-xs p-3.5 rounded-2xl border border-white/10">
            <span className="text-[10px] text-slate-300 uppercase font-bold block">Délai Moyen Dernier Km</span>
            <div className="text-2xl font-black text-orange-400 mt-0.5">18 min</div>
            <span className="text-[10px] text-orange-300 font-semibold">Flotte Moto & Van BFLV</span>
          </div>
        </div>
      </div>

      {/* Filters & Search Toolbar */}
      <div className="bg-white p-4 rounded-3xl border border-slate-200 shadow-xs space-y-3">
        <div className="flex flex-col md:flex-row items-center justify-between gap-3">
          {/* Scope Filters */}
          <div className="flex flex-wrap items-center gap-1.5 w-full md:w-auto">
            {[
              { id: 'all', label: 'Tous les Flux' },
              { id: 'local', label: '🛵 Local (Dernier Km)' },
              { id: 'city_to_city', label: '🏙️ Ville ➔ Ville' },
              { id: 'country_to_country', label: '🌍 Pays ➔ Pays' },
              { id: 'b2b_enterprise', label: '🏬 B2B Entreprises' },
            ].map((sc) => (
              <button
                key={sc.id}
                type="button"
                onClick={() => setSelectedScope(sc.id as any)}
                className={`px-3 py-1.5 rounded-xl text-xs font-extrabold transition-all cursor-pointer ${
                  selectedScope === sc.id
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {sc.label}
              </button>
            ))}
          </div>

          {/* Search Box */}
          <div className="relative w-full md:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Rechercher N°, ville, client..."
              className="w-full pl-9 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-800 focus:bg-white focus:ring-2 focus:ring-indigo-500"
            />
          </div>
        </div>
      </div>

      {/* Main Table of Active Deliveries & ETA */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <h3 className="text-sm font-black text-slate-900">
            Flux de Livraisons en Cours ({filteredOrders.length})
          </h3>
          <span className="text-xs text-slate-500">
            Trié par priorité d'arrivée
          </span>
        </div>

        {filteredOrders.length === 0 ? (
          <div className="p-8 text-center text-slate-400 text-xs">
            Aucune expédition ne correspond aux filtres sélectionnés.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50 text-slate-500 font-bold border-b border-slate-200">
                  <th className="py-3 px-4">Commande</th>
                  <th className="py-3 px-4">Corridor & Scope</th>
                  <th className="py-3 px-4">Mode</th>
                  <th className="py-3 px-4">Distance</th>
                  <th className="py-3 px-4">ETA Actuelle</th>
                  <th className="py-3 px-4">Statut Étape</th>
                  <th className="py-3 px-4">Trafic</th>
                  <th className="py-3 px-4 text-right">Actions IA</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredOrders.map((ord) => {
                  const eta = etaStates[ord.id] || calculateBflvSmartETA(ord);
                  return (
                    <tr key={ord.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3.5 px-4">
                        <span className="font-mono font-black text-slate-900">#{ord.orderNumber}</span>
                        <p className="text-[10px] text-slate-400 truncate max-w-[120px]">{ord.enterpriseName}</p>
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-1 font-bold text-slate-800">
                          <span>{eta.origin.flag} {eta.origin.city}</span>
                          <ArrowRight className="w-3 h-3 text-slate-400" />
                          <span>{eta.destination.flag} {eta.destination.city}</span>
                        </div>
                        <span className="text-[10px] text-slate-400 capitalize font-medium">
                          {eta.scope.replace(/_/g, ' ')}
                        </span>
                      </td>

                      <td className="py-3.5 px-4">
                        <span className="inline-flex items-center gap-1 font-bold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded-md uppercase text-[10px]">
                          {eta.transportMode}
                        </span>
                      </td>

                      <td className="py-3.5 px-4">
                        <span className="font-black text-slate-900">{eta.remainingDistanceKm} km</span>
                        <span className="text-[10px] text-slate-400 block font-normal">sur {eta.totalTripDistanceKm} km</span>
                      </td>

                      <td className="py-3.5 px-4">
                        <span className="text-xs font-black text-orange-600 bg-orange-50 px-2.5 py-1 rounded-xl border border-orange-200 inline-block">
                          ⏱️ {eta.etaFormatted}
                        </span>
                        {eta.etaExactTime && (
                          <span className="text-[10px] text-slate-400 block mt-0.5">
                            Prévu à {eta.etaExactTime}
                          </span>
                        )}
                      </td>

                      <td className="py-3.5 px-4">
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-slate-100 text-slate-700">
                          {ord.status.replace(/_/g, ' ')}
                        </span>
                        <div className="w-16 h-1 bg-slate-200 rounded-full mt-1.5 overflow-hidden">
                          <div
                            className="h-full bg-emerald-500 rounded-full"
                            style={{ width: `${eta.progressPercent}%` }}
                          />
                        </div>
                      </td>

                      <td className="py-3.5 px-4">
                        <span className="text-[10px] font-bold text-slate-600 block">
                          {TRAFFIC_FACTORS[eta.trafficCondition].label}
                        </span>
                      </td>

                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleRecalculateOrder(ord.id, 'dense', 6)}
                            className="px-2.5 py-1 bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 rounded-lg text-[10px] font-bold cursor-pointer transition-all"
                            title="Recalculer l'ETA"
                          >
                            Recalcul IA
                          </button>
                          <button
                            type="button"
                            onClick={() => setSelectedOrderForModal(ord)}
                            className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-lg text-[10px] font-bold cursor-pointer"
                          >
                            Détails
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Order Detail Modal */}
      {selectedOrderForModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-xl w-full p-6 shadow-2xl border border-slate-200 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
              <div>
                <span className="text-[10px] font-black uppercase text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded-full">
                  Fiche Logistique BFLV
                </span>
                <h3 className="text-base font-black text-slate-900 mt-1">
                  Commande #{selectedOrderForModal.orderNumber}
                </h3>
              </div>
              <button
                onClick={() => setSelectedOrderForModal(null)}
                className="text-slate-400 hover:text-slate-700 font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4 text-xs">
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                <div className="flex justify-between">
                  <span className="text-slate-500">Expéditeur :</span>
                  <strong className="text-slate-800">{selectedOrderForModal.enterpriseName}</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Destinataire :</span>
                  <strong className="text-slate-800">{selectedOrderForModal.deliveryAddress.recipientName} ({selectedOrderForModal.deliveryAddress.city})</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Livreur assigné :</span>
                  <strong className="text-indigo-600">{selectedOrderForModal.driverName || 'Non assigné'}</strong>
                </div>
              </div>

              {/* Recalculate options */}
              <div className="p-4 rounded-2xl bg-indigo-50/60 border border-indigo-100 space-y-3">
                <span className="font-bold text-indigo-950 block">Ajuster manuellement l'ETA pour le client :</span>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      handleRecalculateOrder(selectedOrderForModal.id, 'fluide', 0);
                      setSelectedOrderForModal(null);
                    }}
                    className="p-2 rounded-xl bg-white border border-indigo-200 font-bold text-slate-700 hover:bg-emerald-50 hover:text-emerald-800 cursor-pointer"
                  >
                    🟢 Accélérer (Trafic fluide)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      handleRecalculateOrder(selectedOrderForModal.id, 'embouteillage', 12);
                      setSelectedOrderForModal(null);
                    }}
                    className="p-2 rounded-xl bg-white border border-indigo-200 font-bold text-slate-700 hover:bg-rose-50 hover:text-rose-800 cursor-pointer"
                  >
                    🔴 Retard (+12 min bouchon)
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
