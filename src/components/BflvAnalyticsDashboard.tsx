import React from 'react';
import { motion } from 'motion/react';
import {
  TrendingUp,
  DollarSign,
  Package,
  Clock,
  Users,
  Building2,
  Calendar,
  Zap,
  ShieldCheck,
  Download,
  ArrowUpRight,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

export const BflvAnalyticsDashboard: React.FC = () => {
  const {
    analyticsData,
    refreshAnalyticsPeriod,
    selectedCountry,
    orders,
    enterprises,
    drivers,
    showToast,
  } = useApp();

  const handleExportReport = () => {
    showToast('Rapport analytique exporté avec succès (Format CSV / PDF)');
  };

  return (
    <div id="bflv-analytics-dashboard" className="space-y-6">
      {/* Header with period toggle & export */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-black text-slate-900 dark:text-white tracking-tight">
            BFLV Analytics & Intelligence Économique
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Supervision stratégique des flux financiers, commandes et performances des flottes
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* Period selector */}
          <div className="p-1 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex text-xs font-bold">
            {[
              { id: 'jour', label: '24h' },
              { id: 'semaine', label: '7 jours' },
              { id: 'mois', label: '30 jours' },
            ].map((p) => (
              <button
                key={p.id}
                onClick={() => refreshAnalyticsPeriod(p.id as any)}
                className={`px-3 py-1.5 rounded-lg transition ${
                  analyticsData.period === p.id
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-500 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>

          <button
            onClick={handleExportReport}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-bold shadow-sm transition active:scale-95"
          >
            <Download className="w-3.5 h-3.5" />
            Exporter
          </button>
        </div>
      </div>

      {/* Top 4 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Chiffre d'Affaires Global
            </span>
            <div className="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-600 flex items-center justify-center">
              <DollarSign className="w-4 h-4 font-bold" />
            </div>
          </div>
          <div className="text-2xl font-black text-slate-900 dark:text-white">
            {analyticsData.totalPlatformRevenue.toLocaleString()} {selectedCountry.currencySymbol}
          </div>
          <div className="text-[11px] text-emerald-600 dark:text-emerald-400 font-bold flex items-center gap-1">
            <ArrowUpRight className="w-3.5 h-3.5" /> +18.4% vs période précédente
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Volume de Commandes
            </span>
            <div className="w-8 h-8 rounded-lg bg-blue-500/10 text-blue-600 flex items-center justify-center">
              <Package className="w-4 h-4 font-bold" />
            </div>
          </div>
          <div className="text-2xl font-black text-slate-900 dark:text-white">
            {analyticsData.totalOrdersCount.toLocaleString()} livraisons
          </div>
          <div className="text-[11px] text-blue-600 dark:text-blue-400 font-bold flex items-center gap-1">
            <ArrowUpRight className="w-3.5 h-3.5" /> 98.2% taux de succès
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Délai Moyen de Livraison
            </span>
            <div className="w-8 h-8 rounded-lg bg-amber-500/10 text-amber-600 flex items-center justify-center">
              <Clock className="w-4 h-4 font-bold" />
            </div>
          </div>
          <div className="text-2xl font-black text-slate-900 dark:text-white">
            {analyticsData.avgDeliveryTimeMinutes} minutes
          </div>
          <div className="text-[11px] text-emerald-600 dark:text-emerald-400 font-bold flex items-center gap-1">
            ⚡ -4 min grâce à l’IA d’attribution
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Flotte de Livreurs Actifs
            </span>
            <div className="w-8 h-8 rounded-lg bg-purple-500/10 text-purple-600 flex items-center justify-center">
              <Users className="w-4 h-4 font-bold" />
            </div>
          </div>
          <div className="text-2xl font-black text-slate-900 dark:text-white">
            {analyticsData.activeDriversCount} livreurs
          </div>
          <div className="text-[11px] text-purple-600 dark:text-purple-400 font-bold flex items-center gap-1">
            ⭐ 4.88 note moyenne globale
          </div>
        </div>
      </div>

      {/* Grid: Top Enterprises & Peak Ordering Hours */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Performing Enterprises */}
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-slate-900 dark:text-white text-base">
              Top Enseignes les Plus Populaires
            </h3>
            <span className="text-xs text-slate-400">Classement en temps réel</span>
          </div>

          <div className="space-y-3">
            {analyticsData.topEnterprises.map((ent, idx) => (
              <div
                key={ent.id}
                className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3">
                  <div className="w-6 h-6 rounded-full bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 font-black text-xs flex items-center justify-center">
                    {idx + 1}
                  </div>
                  <div>
                    <div className="font-bold text-xs sm:text-sm text-slate-900 dark:text-white">
                      {ent.name}
                    </div>
                    <div className="text-[11px] text-slate-400">
                      {ent.ordersCount} commandes traitées
                    </div>
                  </div>
                </div>

                <div className="text-right">
                  <div className="font-black text-xs sm:text-sm text-emerald-600 dark:text-emerald-400">
                    {ent.revenue.toLocaleString()} {selectedCountry.currencySymbol}
                  </div>
                  <div className="text-[10px] text-slate-400">Volume généré</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Peak Ordering Hours Distribution */}
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-slate-900 dark:text-white text-base">
              Heures de Forte Affluence (Pics de Commandes)
            </h3>
            <span className="text-xs text-slate-400">Capacité de dispatch optimisée</span>
          </div>

          <div className="space-y-3 pt-2">
            {analyticsData.peakHours.map((ph) => {
              const maxVol = Math.max(...analyticsData.peakHours.map((p) => p.volume));
              const percent = Math.round((ph.volume / maxVol) * 100);

              return (
                <div key={ph.hour} className="space-y-1">
                  <div className="flex justify-between text-xs font-semibold">
                    <span className="text-slate-700 dark:text-slate-300">{ph.hour}</span>
                    <span className="text-slate-500">{ph.volume} commandes</span>
                  </div>
                  <div className="w-full h-2.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${percent}%` }}
                      className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-500 shadow-sm"
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
export default BflvAnalyticsDashboard;
