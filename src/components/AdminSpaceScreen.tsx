import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { BflvFleetDispatchManager } from './admin/BflvFleetDispatchManager';
import { BflvEtaControlCenter } from './admin/BflvEtaControlCenter';
import {
  Shield,
  Users,
  Store,
  Bike,
  Activity,
  AlertTriangle,
  Award,
  DollarSign,
  TrendingUp,
  CheckCircle,
  XCircle,
  Search,
  Sparkles,
  Star,
  Trash2,
  Check,
  ShieldCheck,
  MessageSquare,
  Truck,
  Gift,
  Sliders,
  Calendar,
  Clock,
  Layers,
  ArrowUpRight,
  RefreshCw,
  Percent,
  Crown,
  Power,
  Zap,
} from 'lucide-react';

export const AdminSpaceScreen: React.FC = () => {
  const {
    enterprises,
    orders,
    allUsers,
    showToast,
    driverReviews,
    moderateDriverReview,
    deleteDriverReview,
    deliverySettings,
    updateDeliverySettings,
    setEnterpriseFreeDeliveryThreshold,
    calculateAverageOrderValue,
    selectedCountry,
    bflvPlusSubscription,
    setBflvPlusFeatureEnabled,
    navigateTo,
    bflvVehicles,
  } = useApp();

  const [activeTab, setActiveTab] = useState<
    'overview' | 'fleet_dispatch' | 'eta_control' | 'delivery_policy' | 'bflv_plus_toggle' | 'enterprises' | 'reviews' | 'sponsors' | 'security'
  >('fleet_dispatch');

  // Filter state for Average Order Value (AOV)
  const [aovPeriod, setAovPeriod] = useState<
    'today' | '7days' | '30days' | 'month' | 'all' | 'custom'
  >('30days');
  const [customStartDate, setCustomStartDate] = useState(
    new Date(Date.now() - 30 * 24 * 3600 * 1000).toISOString().split('T')[0]
  );
  const [customEndDate, setCustomEndDate] = useState(
    new Date().toISOString().split('T')[0]
  );

  // Form local state for delivery settings
  const [tempGlobalThreshold, setTempGlobalThreshold] = useState(
    (deliverySettings?.globalFreeDeliveryThreshold || 15000).toString()
  );
  const [tempDefaultDeliveryFee, setTempDefaultDeliveryFee] = useState(
    (deliverySettings?.defaultDeliveryFee || 1500).toString()
  );
  const [tempPromoThreshold, setTempPromoThreshold] = useState(
    (deliverySettings?.freeDeliveryPromoThreshold || 5000).toString()
  );
  const [selectedEnterpriseForCustom, setSelectedEnterpriseForCustom] = useState('');
  const [customEnterpriseThresholdInput, setCustomEnterpriseThresholdInput] = useState('12000');

  const currencySymbol = selectedCountry?.currencySymbol || 'FCFA';

  // Compute AOV with filter
  const aovStats = calculateAverageOrderValue(
    aovPeriod,
    aovPeriod === 'custom' ? { start: customStartDate, end: customEndDate } : undefined
  );

  // Count orders above and below the threshold for analytics
  const ordersAboveThreshold = (aovStats?.ordersList || []).filter(
    (o) => (o.subtotal || o.total) >= (deliverySettings?.globalFreeDeliveryThreshold || 15000)
  ).length;
  const freeDeliveryRate =
    (aovStats?.totalOrders || 0) > 0
      ? Math.round((ordersAboveThreshold / aovStats.totalOrders) * 100)
      : 0;

  const totalVolume = orders.reduce((sum, o) => sum + o.total, 0);

  // Save general delivery settings
  const handleSaveDeliveryConfig = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedThreshold = parseInt(tempGlobalThreshold, 10);
    const parsedFee = parseInt(tempDefaultDeliveryFee, 10);
    const parsedPromo = parseInt(tempPromoThreshold, 10);

    if (isNaN(parsedThreshold) || parsedThreshold < 0) {
      showToast('Veuillez entrer un montant de seuil valide');
      return;
    }

    updateDeliverySettings({
      globalFreeDeliveryThreshold: parsedThreshold,
      defaultDeliveryFee: isNaN(parsedFee) ? 1500 : parsedFee,
      freeDeliveryPromoThreshold: isNaN(parsedPromo) ? 5000 : parsedPromo,
    });
  };

  const handleApplyCustomEnterpriseThreshold = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEnterpriseForCustom) {
      showToast('Veuillez sélectionner une entreprise');
      return;
    }
    const val = parseInt(customEnterpriseThresholdInput, 10);
    setEnterpriseFreeDeliveryThreshold(
      selectedEnterpriseForCustom,
      isNaN(val) || val <= 0 ? null : val
    );
    setSelectedEnterpriseForCustom('');
  };

  // Mock sponsors & influencers management
  const [sponsors] = useState([
    {
      id: 'sp_1',
      name: 'Teranga Telecom',
      type: 'Sponsor Majeur',
      budget: '3 500 000 FCFA',
      status: 'Actif',
      campaign: 'Opération Tabaski Express 2026',
    },
    {
      id: 'sp_2',
      name: 'Awa Fashion Dakar (Influenceuse @awa_mode)',
      type: 'Partenariat Créateur',
      budget: '850 000 FCFA',
      status: 'Actif',
      campaign: 'Code promo AWA10 (-10% mode & cosmétiques)',
    },
    {
      id: 'sp_3',
      name: 'Banque Atlantique Digital',
      type: 'Sponsor Fintech',
      budget: '2 200 000 FCFA',
      status: 'En négociation',
      campaign: 'Intégration Cashless BFLV',
    },
  ]);

  return (
    <div className="min-h-screen bg-slate-50/70 py-8 px-4 sm:px-6 pb-28">
      <div className="max-w-5xl mx-auto">
        {/* Admin Header */}
        <div className="bg-gradient-to-r from-slate-950 via-purple-950 to-slate-900 text-white rounded-3xl p-6 sm:p-8 shadow-xl mb-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-500/20 text-purple-300 text-xs font-bold mb-2 border border-purple-500/30">
              <Shield className="w-3.5 h-3.5" />
              <span>Supervision BFLV Globale</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-black">Centre d'Administration BFLV Livraison</h1>
            <p className="text-xs text-slate-300">
              Fondateur & Administrateur Suprême : <strong className="text-white font-black">Modi Fall</strong> • Gestion des tarifs, seuils de livraison gratuite et métriques
            </p>
          </div>

          <div className="flex items-center gap-2 bg-white/10 backdrop-blur-md px-3.5 py-2 rounded-2xl border border-white/15 text-xs font-semibold">
            <Activity className="w-4 h-4 text-emerald-400 animate-pulse" />
            <span>Tous les services opérationnels</span>
          </div>
        </div>

        {/* Global KPIs with Average Basket (Panier Moyen) */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5 mb-6">
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
            <span className="text-[11px] font-bold text-slate-400 uppercase">
              Total Utilisateurs
            </span>
            <div className="text-xl font-black text-slate-900 mt-1">
              {allUsers.length + 1280}
            </div>
            <span className="text-[10px] text-emerald-600 font-semibold">+18% ce mois</span>
          </div>

          {/* Average Basket KPI Banner */}
          <div className="bg-gradient-to-br from-purple-900 to-indigo-900 text-white p-4 rounded-2xl border border-purple-800 shadow-md">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-purple-200 uppercase">
                Panier Moyen Global
              </span>
              <span className="text-[10px] bg-purple-500/30 text-purple-200 px-1.5 py-0.5 rounded font-mono">
                {aovPeriod}
              </span>
            </div>
            <div className="text-xl font-black text-white mt-1">
              {aovStats.aov.toLocaleString()} <span className="text-xs font-normal text-purple-200">{currencySymbol}</span>
            </div>
            <span className="text-[10px] text-emerald-300 font-bold flex items-center gap-0.5">
              <TrendingUp className="w-3 h-3" />
              <span>{aovStats.totalOrders} commandes analysées</span>
            </span>
          </div>

          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
            <span className="text-[11px] font-bold text-slate-400 uppercase">
              Seuil Livraison Gratuite
            </span>
            <div className="text-xl font-black text-emerald-700 mt-1">
              {deliverySettings.globalFreeDeliveryThreshold.toLocaleString()} <span className="text-xs text-slate-400">{currencySymbol}</span>
            </div>
            <span className="text-[10px] text-emerald-600 font-semibold">
              {deliverySettings.isGlobalFreeDeliveryActive ? '● Actif' : '○ Inactif'}
            </span>
          </div>

          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
            <span className="text-[11px] font-bold text-slate-400 uppercase">
              Livreurs Actifs
            </span>
            <div className="text-xl font-black text-orange-600 mt-1">
              94 flotte
            </div>
            <span className="text-[10px] text-emerald-600 font-semibold">
              GPS Synchronisé
            </span>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center gap-2 border-b border-slate-200 mb-6 pb-2 overflow-x-auto scrollbar-none">
          <button
            onClick={() => setActiveTab('fleet_dispatch')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'fleet_dispatch'
                ? 'bg-gradient-to-r from-indigo-700 to-purple-800 text-white shadow-sm'
                : 'text-indigo-800 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200/80'
            }`}
          >
            <Zap className="w-3.5 h-3.5 text-indigo-400" />
            <span>⚡ Flotte & Dispatch IA ({bflvVehicles.length} véhicules)</span>
          </button>

          <button
            onClick={() => setActiveTab('eta_control')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'eta_control'
                ? 'bg-gradient-to-r from-blue-700 to-indigo-800 text-white shadow-sm'
                : 'text-blue-800 bg-blue-50 hover:bg-blue-100 border border-blue-200/80'
            }`}
          >
            <Clock className="w-3.5 h-3.5 text-blue-500" />
            <span>🧭 Tour de Contrôle ETA & Fret IA</span>
          </button>

          <button
            onClick={() => setActiveTab('overview')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'overview'
                ? 'bg-purple-700 text-white shadow-sm'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <TrendingUp className="w-3.5 h-3.5" />
            <span>Vue d'Ensemble & Panier Moyen</span>
          </button>

          <button
            onClick={() => setActiveTab('delivery_policy')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'delivery_policy'
                ? 'bg-purple-700 text-white shadow-sm'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Truck className="w-3.5 h-3.5" />
            <span>Seuil Livraison Gratuite & Tarifs</span>
          </button>

          {/* BFLV Plus Toggle Tab */}
          <button
            onClick={() => setActiveTab('bflv_plus_toggle')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'bflv_plus_toggle'
                ? 'bg-gradient-to-r from-amber-600 to-yellow-600 text-white shadow-sm'
                : 'text-amber-800 bg-amber-50 hover:bg-amber-100 border border-amber-200/80'
            }`}
          >
            <Crown className="w-3.5 h-3.5 text-amber-500" />
            <span>Contrôle BFLV Plus VIP</span>
            <span className={`text-[9px] px-1.5 py-0.2 rounded-full font-bold ${
              bflvPlusSubscription.isFeatureEnabled
                ? 'bg-emerald-500 text-white'
                : 'bg-slate-300 text-slate-700'
            }`}>
              {bflvPlusSubscription.isFeatureEnabled ? 'En ligne' : 'Déconnecté'}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('enterprises')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'enterprises'
                ? 'bg-purple-700 text-white shadow-sm'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Store className="w-3.5 h-3.5" />
            <span>Entreprises ({enterprises.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('reviews')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'reviews'
                ? 'bg-purple-700 text-white shadow-sm'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Star className="w-3.5 h-3.5" />
            <span>Avis Livreurs ({driverReviews.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('sponsors')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'sponsors'
                ? 'bg-purple-700 text-white shadow-sm'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Award className="w-3.5 h-3.5" />
            <span>Sponsors ({sponsors.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('security')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'security'
                ? 'bg-purple-700 text-white shadow-sm'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Sécurité</span>
          </button>
        </div>

        {/* TAB 0: BFLV FLEET & SMART DISPATCH AI HUB */}
        {activeTab === 'fleet_dispatch' && <BflvFleetDispatchManager />}

        {/* TAB ETA: BFLV SMART ETA & FREIGHT CONTROL TOWER */}
        {activeTab === 'eta_control' && <BflvEtaControlCenter />}

        {/* TAB 1: OVERVIEW & AVERAGE BASKET (PANIER MOYEN) */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            {/* Detailed Average Order Value Module */}
            <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200 shadow-sm">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 pb-4 border-b border-slate-100">
                <div>
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center font-bold">
                      📊
                    </div>
                    <h2 className="text-lg font-black text-slate-900">
                      Analyse du Panier Moyen & Rentabilité
                    </h2>
                  </div>
                  <p className="text-xs text-slate-500 mt-1">
                    Formule officielle BFLV : <code>Panier Moyen = Total Ventes / Nombre de Commandes</code>
                  </p>
                </div>

                {/* Period Filter Buttons */}
                <div className="flex flex-wrap items-center gap-1.5 bg-slate-100 p-1.5 rounded-2xl border border-slate-200 text-xs">
                  {(
                    [
                      { id: 'today', label: "Aujourd'hui" },
                      { id: '7days', label: '7 jours' },
                      { id: '30days', label: '30 jours' },
                      { id: 'month', label: 'Ce mois' },
                      { id: 'all', label: 'Tout' },
                      { id: 'custom', label: 'Personnalisé' },
                    ] as const
                  ).map((p) => (
                    <button
                      key={p.id}
                      onClick={() => setAovPeriod(p.id)}
                      className={`px-3 py-1.5 rounded-xl font-bold transition-all cursor-pointer ${
                        aovPeriod === p.id
                          ? 'bg-purple-700 text-white shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Custom Date Range Picker */}
              {aovPeriod === 'custom' && (
                <div className="mb-6 p-4 rounded-2xl bg-purple-50/70 border border-purple-200 flex flex-wrap items-center gap-4 text-xs">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-purple-700" />
                    <span className="font-bold text-slate-700">Du :</span>
                    <input
                      type="date"
                      value={customStartDate}
                      onChange={(e) => setCustomStartDate(e.target.value)}
                      className="px-3 py-1.5 bg-white border border-purple-300 rounded-xl font-bold text-slate-900"
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-700">Au :</span>
                    <input
                      type="date"
                      value={customEndDate}
                      onChange={(e) => setCustomEndDate(e.target.value)}
                      className="px-3 py-1.5 bg-white border border-purple-300 rounded-xl font-bold text-slate-900"
                    />
                  </div>
                </div>
              )}

              {/* Metrics Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                  <span className="text-xs font-bold text-slate-500 block">Panier Moyen Constaté</span>
                  <span className="text-2xl font-black text-purple-900 mt-1 block">
                    {aovStats.aov.toLocaleString()} {currencySymbol}
                  </span>
                  <span className="text-[11px] text-slate-500">
                    Sur {aovStats.totalOrders} commandes
                  </span>
                </div>

                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                  <span className="text-xs font-bold text-slate-500 block">Chiffre d'Affaires Période</span>
                  <span className="text-2xl font-black text-slate-900 mt-1 block">
                    {aovStats.totalRevenue.toLocaleString()} {currencySymbol}
                  </span>
                  <span className="text-[11px] text-emerald-600 font-semibold">
                    Volume net des commandes
                  </span>
                </div>

                <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200">
                  <span className="text-xs font-bold text-emerald-800 block">Taux Éligibilité Livraison Gratuite</span>
                  <span className="text-2xl font-black text-emerald-700 mt-1 block">
                    {freeDeliveryRate}%
                  </span>
                  <span className="text-[11px] text-emerald-700">
                    {ordersAboveThreshold} sur {aovStats.totalOrders} paniers ≥ {deliverySettings.globalFreeDeliveryThreshold.toLocaleString()} {currencySymbol}
                  </span>
                </div>
              </div>

              {/* Comparison & Strategic Insights */}
              <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200/80 flex items-start gap-3">
                <Sparkles className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                <div className="text-xs text-amber-900">
                  <strong className="block font-black mb-0.5">
                    Conseil Stratégique BFLV :
                  </strong>
                  {aovStats.aov < deliverySettings.globalFreeDeliveryThreshold ? (
                    <p>
                      Le panier moyen actuel (<strong>{aovStats.aov.toLocaleString()} {currencySymbol}</strong>) est inférieur au seuil de livraison gratuite (<strong>{deliverySettings.globalFreeDeliveryThreshold.toLocaleString()} {currencySymbol}</strong>). La barre d'incitation dans le panier pousse efficacement les clients à ajouter des articles complémentaires pour combler l'écart de <strong>{(deliverySettings.globalFreeDeliveryThreshold - aovStats.aov).toLocaleString()} {currencySymbol}</strong> !
                    </p>
                  ) : (
                    <p>
                      Excellente performance ! Le panier moyen (<strong>{aovStats.aov.toLocaleString()} {currencySymbol}</strong>) dépasse le seuil fixé de <strong>{deliverySettings.globalFreeDeliveryThreshold.toLocaleString()} {currencySymbol}</strong>. Vos clients maximisent leurs achats.
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Orders Feed */}
            <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-base font-extrabold text-slate-900">
                  Dernières Commandes ({orders.length})
                </h2>
                <span className="text-xs text-slate-400 font-medium">Flux temps réel</span>
              </div>
              <div className="divide-y divide-slate-100">
                {orders.map((ord) => {
                  const isFree = (ord.subtotal || ord.total) >= deliverySettings.globalFreeDeliveryThreshold;
                  return (
                    <div key={ord.id} className="py-3 flex items-center justify-between text-xs">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-bold text-slate-800">
                            #{ord.orderNumber}
                          </span>
                          <span className="font-semibold text-orange-600">
                            {ord.enterpriseName}
                          </span>
                          {isFree && (
                            <span className="text-[10px] bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded-full">
                              🎁 Livraison Offerte
                            </span>
                          )}
                        </div>
                        <p className="text-slate-400 text-[11px] mt-0.5">
                          Client : {ord.deliveryAddress.recipientName} ({ord.deliveryAddress.district}) • {new Date(ord.createdAt).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                        </p>
                      </div>

                      <div className="text-right">
                        <div className="font-bold text-slate-900">
                          {ord.total.toLocaleString()} {currencySymbol}
                        </div>
                        <span className="text-[10px] font-bold text-purple-700 bg-purple-50 px-2 py-0.5 rounded-full">
                          {ord.status.toUpperCase()}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: DELIVERY POLICY & FREE DELIVERY THRESHOLD CONFIGURATION */}
        {activeTab === 'delivery_policy' && (
          <div className="space-y-6">
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm">
              <div className="flex items-center gap-3 mb-6 pb-4 border-b border-slate-100">
                <div className="w-10 h-10 rounded-2xl bg-orange-100 text-orange-600 flex items-center justify-center">
                  <Sliders className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-lg font-black text-slate-900">
                    Configuration du Seuil de Livraison Gratuite
                  </h2>
                  <p className="text-xs text-slate-500">
                    Modifiez en direct les seuils sans toucher au code pour inciter les clients à augmenter leur panier
                  </p>
                </div>
              </div>

              {/* Form 1: Main Global Threshold Settings */}
              <form onSubmit={handleSaveDeliveryConfig} className="space-y-6">
                {/* Global Toggle */}
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between">
                  <div>
                    <span className="font-extrabold text-slate-900 text-sm block">
                      Activer le mécanisme de Livraison Gratuite sur BFLV
                    </span>
                    <span className="text-xs text-slate-500">
                      Quand actif, tout panier atteignant le seuil bénéficie de 0 {currencySymbol} de livraison.
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      updateDeliverySettings({
                        isGlobalFreeDeliveryActive: !deliverySettings.isGlobalFreeDeliveryActive,
                      })
                    }
                    className={`px-4 py-2 rounded-xl text-xs font-black transition-all cursor-pointer ${
                      deliverySettings.isGlobalFreeDeliveryActive
                        ? 'bg-emerald-600 text-white shadow-sm'
                        : 'bg-slate-300 text-slate-700'
                    }`}
                  >
                    {deliverySettings.isGlobalFreeDeliveryActive ? 'ACTIVÉ ✓' : 'DÉSACTIVÉ'}
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {/* Global Threshold Input */}
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block">
                      Seuil de livraison gratuite standard ({currencySymbol})
                    </label>
                    <div className="relative">
                      <input
                        type="number"
                        min="0"
                        step="500"
                        value={tempGlobalThreshold}
                        onChange={(e) => setTempGlobalThreshold(e.target.value)}
                        className="w-full px-4 py-3 bg-slate-50 border border-slate-300 rounded-2xl text-base font-black text-slate-900 focus:ring-2 focus:ring-purple-600 focus:outline-hidden"
                      />
                      <span className="absolute right-4 top-3.5 text-xs font-bold text-slate-400">
                        {currencySymbol}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 pt-1">
                      <span className="text-[11px] text-slate-400 font-medium">Raccourcis :</span>
                      {[5000, 10000, 15000, 20000].map((val) => (
                        <button
                          key={val}
                          type="button"
                          onClick={() => setTempGlobalThreshold(val.toString())}
                          className="px-2 py-0.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-md text-[11px] font-bold cursor-pointer"
                        >
                          {val.toLocaleString()}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Standard Delivery Fee */}
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block">
                      Frais de livraison normaux par défaut ({currencySymbol})
                    </label>
                    <div className="relative">
                      <input
                        type="number"
                        min="0"
                        step="100"
                        value={tempDefaultDeliveryFee}
                        onChange={(e) => setTempDefaultDeliveryFee(e.target.value)}
                        className="w-full px-4 py-3 bg-slate-50 border border-slate-300 rounded-2xl text-base font-black text-slate-900 focus:ring-2 focus:ring-purple-600 focus:outline-hidden"
                      />
                      <span className="absolute right-4 top-3.5 text-xs font-bold text-slate-400">
                        {currencySymbol}
                      </span>
                    </div>
                    <span className="text-[11px] text-slate-400 block">
                      Tarif appliqué si le panier est en-dessous du seuil minimum.
                    </span>
                  </div>
                </div>

                {/* Promotional Temporary Threshold Mode */}
                <div className="p-5 rounded-2xl bg-gradient-to-r from-amber-500/10 to-orange-500/10 border border-amber-300/60 space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Gift className="w-5 h-5 text-orange-600" />
                      <div>
                        <h4 className="text-sm font-black text-slate-900">
                          Mode Promotion Temporaire (Flash Promo)
                        </h4>
                        <p className="text-xs text-slate-500">
                          Activez un seuil réduit temporaire (ex: Fêtes, Weekend, Opération spéciale)
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        updateDeliverySettings({
                          freeDeliveryPromoActive: !deliverySettings.freeDeliveryPromoActive,
                        })
                      }
                      className={`px-3.5 py-1.5 rounded-xl text-xs font-black transition-all cursor-pointer ${
                        deliverySettings.freeDeliveryPromoActive
                          ? 'bg-orange-600 text-white shadow-xs'
                          : 'bg-slate-200 text-slate-700'
                      }`}
                    >
                      {deliverySettings.freeDeliveryPromoActive ? 'PROMO ACTIVE' : 'INACTIF'}
                    </button>
                  </div>

                  {deliverySettings.freeDeliveryPromoActive && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                      <div>
                        <label className="text-[11px] font-bold text-slate-700 block mb-1">
                          Seuil Promo Réduit ({currencySymbol})
                        </label>
                        <input
                          type="number"
                          value={tempPromoThreshold}
                          onChange={(e) => setTempPromoThreshold(e.target.value)}
                          className="w-full px-3 py-2 bg-white border border-amber-300 rounded-xl text-sm font-bold text-slate-900"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] font-bold text-slate-700 block mb-1">
                          Libellé de la campagne
                        </label>
                        <input
                          type="text"
                          defaultValue={deliverySettings.freeDeliveryPromoMessage || 'Offre Spéciale Weekend'}
                          onChange={(e) =>
                            updateDeliverySettings({ freeDeliveryPromoMessage: e.target.value })
                          }
                          className="w-full px-3 py-2 bg-white border border-amber-300 rounded-xl text-xs font-bold text-slate-900"
                        />
                      </div>
                    </div>
                  )}
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    className="px-6 py-3.5 bg-purple-700 hover:bg-purple-800 text-white font-extrabold text-xs rounded-2xl transition-all shadow-md cursor-pointer flex items-center gap-2"
                  >
                    <CheckCircle className="w-4 h-4" />
                    <span>Enregistrer la politique de livraison BFLV</span>
                  </button>
                </div>
              </form>
            </div>

            {/* Section: Enterprise Specific Overrides */}
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-5">
              <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
                <Store className="w-5 h-5 text-purple-600" />
                <div>
                  <h3 className="text-base font-black text-slate-900">
                    Seuils Personnalisés par Entreprise Partenaire
                  </h3>
                  <p className="text-xs text-slate-500">
                    Permet à une boutique spécifique de fixer son propre montant de gratuité (ex: 8 000 FCFA pour un restaurant)
                  </p>
                </div>
              </div>

              <form onSubmit={handleApplyCustomEnterpriseThreshold} className="flex flex-wrap items-end gap-3">
                <div className="flex-1 min-w-[220px]">
                  <label className="text-[11px] font-bold text-slate-700 block mb-1">
                    Sélectionner l'entreprise
                  </label>
                  <select
                    value={selectedEnterpriseForCustom}
                    onChange={(e) => setSelectedEnterpriseForCustom(e.target.value)}
                    className="w-full px-3 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs font-bold text-slate-900"
                  >
                    <option value="">-- Choisir un commerce partenaire --</option>
                    {enterprises.map((ent) => (
                      <option key={ent.id} value={ent.id}>
                        {ent.name} ({ent.district})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="w-44">
                  <label className="text-[11px] font-bold text-slate-700 block mb-1">
                    Seuil sur mesure ({currencySymbol})
                  </label>
                  <input
                    type="number"
                    value={customEnterpriseThresholdInput}
                    onChange={(e) => setCustomEnterpriseThresholdInput(e.target.value)}
                    placeholder="Ex: 8000"
                    className="w-full px-3 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs font-bold text-slate-900"
                  />
                </div>

                <button
                  type="submit"
                  className="px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-black rounded-xl transition-all cursor-pointer"
                >
                  Appliquer le seuil
                </button>
              </form>

              {/* List of active custom enterprise thresholds */}
              <div className="divide-y divide-slate-100 pt-2">
                {Object.entries(deliverySettings.enterpriseThresholdOverrides || {}).length === 0 ? (
                  <p className="text-xs text-slate-400 italic py-2">
                    Toutes les entreprises utilisent actuellement le seuil global de {deliverySettings.globalFreeDeliveryThreshold.toLocaleString()} {currencySymbol}.
                  </p>
                ) : (
                  Object.entries(deliverySettings.enterpriseThresholdOverrides).map(
                    ([entId, thresh]) => {
                      const ent = enterprises.find((e) => e.id === entId);
                      return (
                        <div key={entId} className="py-2.5 flex items-center justify-between text-xs">
                          <div>
                            <span className="font-bold text-slate-900">
                              {ent?.name || `Entreprise #${entId}`}
                            </span>
                            <span className="text-slate-400 text-[11px] ml-2">
                              Seuil personnalisé : <strong>{thresh.toLocaleString()} {currencySymbol}</strong>
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => setEnterpriseFreeDeliveryThreshold(entId, null)}
                            className="text-red-500 hover:text-red-700 text-xs font-bold cursor-pointer"
                          >
                            Réinitialiser
                          </button>
                        </div>
                      );
                    }
                  )
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB: BFLV PLUS VIP ACTIVATION & CONFIGURATION */}
        {activeTab === 'bflv_plus_toggle' && (
          <div className="space-y-6">
            <div className="bg-gradient-to-br from-slate-900 via-amber-950/40 to-slate-900 border border-amber-500/30 rounded-3xl p-6 sm:p-8 text-white shadow-xl">
              <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 pb-6 border-b border-white/10">
                <div className="flex items-start gap-4">
                  <div className="p-3.5 rounded-2xl bg-amber-500/20 text-amber-400 border border-amber-500/30">
                    <Crown className="w-8 h-8" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-xl font-black text-white">
                        Contrôle Central du Programme BFLV Plus VIP
                      </h3>
                      <span className={`text-xs uppercase font-extrabold px-3 py-1 rounded-full ${
                        bflvPlusSubscription.isFeatureEnabled
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                          : 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                      }`}>
                        {bflvPlusSubscription.isFeatureEnabled ? '● Actif en Production' : '○ Déconnecté / Masqué'}
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-xl">
                      Permet de déconnecter complètement l'espace BFLV Plus pendant la phase de lancement, puis de l'activer d'un simple clic quand la notoriété de BFLV sera établie.
                    </p>
                  </div>
                </div>

                {/* Master Switch Button */}
                <button
                  onClick={() => setBflvPlusFeatureEnabled(!bflvPlusSubscription.isFeatureEnabled)}
                  className={`w-full md:w-auto px-6 py-3.5 rounded-2xl font-black text-sm flex items-center justify-center gap-2 transition-all cursor-pointer shadow-xl ${
                    bflvPlusSubscription.isFeatureEnabled
                      ? 'bg-rose-600 hover:bg-rose-700 text-white shadow-rose-900/40'
                      : 'bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-500 text-slate-950 shadow-amber-900/40'
                  }`}
                >
                  <Power className="w-4 h-4" />
                  <span>
                    {bflvPlusSubscription.isFeatureEnabled
                      ? 'Déconnecter BFLV Plus'
                      : 'Activer BFLV Plus pour les Clients'}
                  </span>
                </button>
              </div>

              {/* Status details & metrics */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-6">
                <div className="bg-white/5 border border-white/10 p-4 rounded-2xl">
                  <span className="text-[11px] font-bold text-slate-400 uppercase">Visibilité Client</span>
                  <div className="text-base font-bold text-white mt-1">
                    {bflvPlusSubscription.isFeatureEnabled ? '✅ Visible dans la barre & menu' : '🔒 Masqué & Inaccessible'}
                  </div>
                </div>

                <div className="bg-white/5 border border-white/10 p-4 rounded-2xl">
                  <span className="text-[11px] font-bold text-slate-400 uppercase">Tarification Prévue</span>
                  <div className="text-base font-bold text-amber-300 mt-1">
                    2 990 FCFA/mois ou 29 900 FCFA/an
                  </div>
                </div>

                <div className="bg-white/5 border border-white/10 p-4 rounded-2xl">
                  <span className="text-[11px] font-bold text-slate-400 uppercase">Accès Rapide Espace</span>
                  <button
                    onClick={() => navigateTo('bflv_plus')}
                    className="text-xs font-bold text-amber-400 hover:text-amber-300 underline mt-1 flex items-center gap-1 cursor-pointer"
                  >
                    <span>Prévisualiser l'écran BFLV Plus</span>
                    <ArrowUpRight className="w-3 h-3" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: ENTERPRISES */}
        {activeTab === 'enterprises' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {enterprises.map((ent) => {
              const customThresh =
                deliverySettings.enterpriseThresholdOverrides[ent.id] ||
                ent.customFreeDeliveryThreshold;
              return (
                <div
                  key={ent.id}
                  className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-3">
                    <img
                      src={ent.logo}
                      alt={ent.name}
                      className="w-12 h-12 rounded-xl object-cover border border-slate-100"
                    />
                    <div>
                      <h3 className="font-extrabold text-sm text-slate-900">{ent.name}</h3>
                      <p className="text-xs text-slate-500">
                        {ent.categoryLabel} • {ent.district}
                      </p>
                      <p className="text-[11px] text-emerald-600 font-semibold">
                        Seuil livraison gratuite :{' '}
                        <strong>
                          {(customThresh || deliverySettings.globalFreeDeliveryThreshold).toLocaleString()}{' '}
                          {currencySymbol}
                        </strong>
                      </p>
                    </div>
                  </div>

                  <div>
                    <span
                      className={`text-[10px] font-extrabold px-2.5 py-1 rounded-full ${
                        ent.isOpen
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {ent.isOpen ? 'OUVERT' : 'FERMÉ'}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* TAB 4: REVIEWS & DRIVER MODERATION */}
        {activeTab === 'reviews' && (
          <div className="space-y-6">
            <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
                <div>
                  <h2 className="text-base font-extrabold text-slate-900">
                    Modération & Évaluations des Livreurs ({driverReviews.length})
                  </h2>
                  <p className="text-xs text-slate-500">
                    Contrôle des notes (1-5 étoiles), commentaires et filtre automatique anti-insultes
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold border border-emerald-200">
                    🛡️ Filtre Respect Actif
                  </span>
                </div>
              </div>

              <div className="divide-y divide-slate-100">
                {driverReviews.map((rev) => (
                  <div key={rev.id} className="py-4 flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs">
                    <div className="space-y-1.5 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-extrabold text-slate-900 text-sm">
                          Livreur : {rev.driverName}
                        </span>
                        <span className="text-[10px] font-mono text-slate-400">
                          Course #{rev.orderNumber}
                        </span>
                        <div className="flex items-center gap-1 bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200 text-amber-700 font-bold">
                          <Star className="w-3 h-3 fill-amber-500 text-amber-500" />
                          <span>{rev.rating.toFixed(1)} / 5</span>
                        </div>
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${
                            rev.moderationStatus === 'VALIDE'
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : rev.moderationStatus === 'EN_MODERATION'
                              ? 'bg-amber-50 text-amber-700 border border-amber-200'
                              : 'bg-red-50 text-red-700 border border-red-200'
                          }`}
                        >
                          {rev.moderationStatus}
                        </span>
                      </div>

                      <p className="text-slate-500 text-[11px]">
                        Client : <strong>{rev.clientName}</strong> ({rev.clientCity || 'Dakar'}) • {new Date(rev.createdAt).toLocaleString('fr-FR')}
                      </p>

                      {rev.comment && (
                        <p className="text-slate-800 bg-slate-50 p-2.5 rounded-xl border border-slate-200/80 font-medium">
                          « {rev.comment} »
                        </p>
                      )}

                      {rev.positiveTags && rev.positiveTags.length > 0 && (
                        <div className="flex flex-wrap gap-1">
                          {rev.positiveTags.map((tag, tIdx) => (
                            <span
                              key={tIdx}
                              className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 text-[10px] font-semibold"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Moderation Controls */}
                    <div className="flex items-center gap-2 self-end md:self-center flex-shrink-0">
                      {rev.moderationStatus !== 'VALIDE' && (
                        <button
                          type="button"
                          onClick={() => moderateDriverReview(rev.id, 'VALIDE')}
                          className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-1 cursor-pointer"
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>Approuver</span>
                        </button>
                      )}

                      {rev.moderationStatus !== 'REJETE' && (
                        <button
                          type="button"
                          onClick={() => moderateDriverReview(rev.id, 'REJETE')}
                          className="px-3 py-1.5 rounded-xl bg-orange-100 hover:bg-orange-200 text-orange-800 font-bold text-xs cursor-pointer"
                        >
                          Rejeter
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => deleteDriverReview(rev.id)}
                        className="p-1.5 rounded-xl bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 cursor-pointer"
                        title="Supprimer définitivement l'avis"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 5: SPONSORS & INFLUENCERS */}
        {activeTab === 'sponsors' && (
          <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-base font-extrabold text-slate-900">
                  Partenaires, Sponsors & Campagnes d'Influence
                </h2>
                <p className="text-xs text-slate-500">
                  Accords commerciaux de visibilité et promotion sur BFLV
                </p>
              </div>
              <button
                onClick={() => showToast('Formulaire de contrat sponsor ouvert')}
                className="px-3.5 py-2 bg-purple-700 hover:bg-purple-800 text-white rounded-xl text-xs font-bold cursor-pointer"
              >
                + Nouveau Partenaire
              </button>
            </div>

            <div className="divide-y divide-slate-100">
              {sponsors.map((sp) => (
                <div key={sp.id} className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                  <div>
                    <div className="flex items-center gap-2">
                      <Award className="w-4 h-4 text-purple-600" />
                      <h4 className="font-bold text-sm text-slate-900">{sp.name}</h4>
                      <span className="text-[10px] font-bold bg-purple-50 text-purple-700 px-2 py-0.5 rounded-md">
                        {sp.type}
                      </span>
                    </div>
                    <p className="text-slate-500 mt-1 font-medium">
                      Campagne : <strong>{sp.campaign}</strong>
                    </p>
                  </div>

                  <div className="sm:text-right">
                    <div className="font-black text-slate-900 text-sm">
                      {sp.budget}
                    </div>
                    <span className="text-[10px] font-bold text-emerald-600">
                      ● {sp.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 6: SECURITY ALERTS */}
        {activeTab === 'security' && (
          <div className="space-y-3">
            <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-start gap-3 text-xs">
              <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
              <div>
                <h4 className="font-bold text-amber-900">
                  Vérification KYC Livreur : Moussa Sow
                </h4>
                <p className="text-amber-800 mt-0.5">
                  Permis de conduire et carte grise moto validés automatiquement par le système IA.
                </p>
              </div>
            </div>

            <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 flex items-start gap-3 text-xs">
              <CheckCircle className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" />
              <div>
                <h4 className="font-bold text-emerald-900">
                  Intégrité des flux de paiement Wave & Orange Money
                </h4>
                <p className="text-emerald-800 mt-0.5">
                  100% des transactions chiffrées de bout en bout sans anomalie détectée.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
