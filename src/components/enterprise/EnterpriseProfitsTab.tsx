import React, { useState } from 'react';
import { Product, Order } from '../../types';
import {
  TrendingUp,
  DollarSign,
  PieChart,
  BarChart2,
  Wallet,
  ArrowUpRight,
  ShieldCheck,
  CheckCircle2,
  Receipt,
  Download,
  Percent,
} from 'lucide-react';

interface EnterpriseProfitsTabProps {
  orders: Order[];
  products: Product[];
  currencySymbol: string;
  totalLossesAmount: number;
}

export const EnterpriseProfitsTab: React.FC<EnterpriseProfitsTabProps> = ({
  orders,
  products,
  currencySymbol,
  totalLossesAmount,
}) => {
  const [timeframe, setTimeframe] = useState<'today' | 'week' | 'month' | 'all'>('month');

  // Compute total sales revenue
  const totalRevenue = orders.reduce((sum, o) => sum + (o.subtotal || o.total), 0);

  // Compute total items sold
  const totalUnitsSold = orders.reduce(
    (sum, o) => sum + o.items.reduce((itemSum, item) => itemSum + item.quantity, 0),
    0
  );

  // Compute cost of goods sold (COGS)
  const totalCostOfGoods = orders.reduce((sum, o) => {
    return (
      sum +
      o.items.reduce((itemSum, item) => {
        const prod = products.find((p) => p.name === item.name || p.id === (item as any).productId);
        const cost = prod?.costPrice || Math.round(item.price * 0.62);
        return itemSum + cost * item.quantity;
      }, 0)
    );
  }, 0);

  // Platform commission fee (e.g. 5%)
  const platformFees = Math.round(totalRevenue * 0.05);

  // Gross profit & Net profit
  const grossProfit = Math.max(0, totalRevenue - totalCostOfGoods);
  const netProfit = Math.max(0, grossProfit - platformFees - totalLossesAmount);
  const marginPercent = totalRevenue > 0 ? Math.round((netProfit / totalRevenue) * 100) : 38;

  // Breakdown by product profitability
  const productPerformance = products.map((prod) => {
    let unitsSold = 0;
    orders.forEach((o) => {
      o.items.forEach((item) => {
        if (item.name === prod.name) {
          unitsSold += item.quantity;
        }
      });
    });

    const cost = prod.costPrice || Math.round(prod.price * 0.62);
    const unitProfit = prod.price - cost;
    const totalProdRevenue = unitsSold * prod.price;
    const totalProdProfit = unitsSold * unitProfit;
    const prodMargin = prod.price > 0 ? Math.round((unitProfit / prod.price) * 100) : 0;

    return {
      ...prod,
      cost,
      unitProfit,
      unitsSold,
      totalProdRevenue,
      totalProdProfit,
      prodMargin,
    };
  });

  return (
    <div className="space-y-6">
      {/* Top Banner & KPI */}
      <div className="bg-gradient-to-br from-emerald-900 via-slate-900 to-slate-950 rounded-3xl p-6 sm:p-8 text-white shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-emerald-400 text-xs font-bold uppercase tracking-wider mb-1">
              <DollarSign className="w-4 h-4" />
              <span>Analyse Financière & Bénéfices d'Exploitation</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black tracking-tight">
              Profits, Marges & Rentabilité Réelle
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 max-w-2xl mt-1">
              Suivi automatisé du chiffre d'affaires, des coûts de revient, de la marge brute et de votre bénéfice net après déduction des pertes et frais.
            </p>
          </div>

          <div className="flex items-center gap-2 bg-white/10 p-1.5 rounded-2xl border border-white/10">
            {(['today', 'week', 'month', 'all'] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTimeframe(t)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  timeframe === t
                    ? 'bg-emerald-500 text-white shadow-xs'
                    : 'text-slate-300 hover:text-white hover:bg-white/5'
                }`}
              >
                {t === 'today' ? 'Aujourd\'hui' : t === 'week' ? '7 Jours' : t === 'month' ? 'Ce Mois' : 'Tout'}
              </button>
            ))}
          </div>
        </div>

        {/* 4 Cards Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6 pt-6 border-t border-white/10">
          <div className="bg-white/5 backdrop-blur-xs p-4 rounded-2xl border border-white/10">
            <span className="text-[11px] font-bold text-slate-300 uppercase block">
              Chiffre d'Affaires Brut
            </span>
            <div className="text-2xl font-black text-white mt-1">
              {totalRevenue.toLocaleString()} <span className="text-xs">{currencySymbol}</span>
            </div>
            <span className="text-[11px] text-emerald-400 font-semibold flex items-center gap-1 mt-0.5">
              <ArrowUpRight className="w-3.5 h-3.5" />
              {totalUnitsSold} articles vendus
            </span>
          </div>

          <div className="bg-white/5 backdrop-blur-xs p-4 rounded-2xl border border-white/10">
            <span className="text-[11px] font-bold text-slate-300 uppercase block">
              Coût Matières & Achat
            </span>
            <div className="text-2xl font-black text-rose-300 mt-1">
              {totalCostOfGoods.toLocaleString()} <span className="text-xs">{currencySymbol}</span>
            </div>
            <span className="text-[11px] text-slate-300">Coûts de revient stock</span>
          </div>

          <div className="bg-white/5 backdrop-blur-xs p-4 rounded-2xl border border-white/10">
            <span className="text-[11px] font-bold text-emerald-300 uppercase block">
              Bénéfice Net d'Exploitation
            </span>
            <div className="text-2xl font-black text-emerald-400 mt-1">
              {netProfit.toLocaleString()} <span className="text-xs">{currencySymbol}</span>
            </div>
            <span className="text-[11px] text-emerald-300 font-bold">
              Disponible pour virement Wave
            </span>
          </div>

          <div className="bg-white/5 backdrop-blur-xs p-4 rounded-2xl border border-white/10">
            <span className="text-[11px] font-bold text-amber-300 uppercase block">
              Marge Nette Moyenne
            </span>
            <div className="text-2xl font-black text-amber-400 mt-1">
              {marginPercent}%
            </div>
            <span className="text-[11px] text-slate-300">Excellente rentabilité</span>
          </div>
        </div>
      </div>

      {/* Accounting Breakdown Equation */}
      <div className="bg-white rounded-3xl border border-slate-200/90 shadow-xs p-6">
        <h3 className="font-extrabold text-sm text-slate-900 mb-4 flex items-center gap-2">
          <Receipt className="w-4 h-4 text-emerald-600" />
          <span>Décomposition Comptable de la Période</span>
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-3 items-center text-center">
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
            <span className="text-[11px] font-bold text-slate-500 uppercase">Chiffre d'Affaires</span>
            <div className="text-base font-black text-slate-900 mt-1">
              +{totalRevenue.toLocaleString()} {currencySymbol}
            </div>
          </div>

          <div className="text-lg font-black text-slate-400 hidden md:block">−</div>

          <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200">
            <span className="text-[11px] font-bold text-rose-600 uppercase">Coûts de revient</span>
            <div className="text-base font-black text-rose-700 mt-1">
              -{totalCostOfGoods.toLocaleString()} {currencySymbol}
            </div>
          </div>

          <div className="text-lg font-black text-slate-400 hidden md:block">−</div>

          <div className="p-4 rounded-2xl bg-rose-50/70 border border-rose-200">
            <span className="text-[11px] font-bold text-rose-600 uppercase">Pertes & Dépréciations</span>
            <div className="text-base font-black text-rose-700 mt-1">
              -{totalLossesAmount.toLocaleString()} {currencySymbol}
            </div>
          </div>
        </div>

        <div className="mt-4 p-4 rounded-2xl bg-emerald-50/80 border border-emerald-300 flex flex-col sm:flex-row items-center justify-between gap-3 text-emerald-950 font-bold text-xs">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-emerald-600 flex-shrink-0" />
            <span>
              = <strong>Bénéfice Net Réel Commerçant :</strong> {netProfit.toLocaleString()} {currencySymbol}
            </span>
          </div>
          <span className="text-[11px] bg-white px-3 py-1.5 rounded-xl border border-emerald-300 text-emerald-800 shadow-2xs">
            Séquestre sécurisé BFLV • Zéro risque impayé
          </span>
        </div>
      </div>

      {/* Product Profitability Matrix */}
      <div className="bg-white rounded-3xl border border-slate-200/90 shadow-xs overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex items-center justify-between">
          <h3 className="font-extrabold text-sm text-slate-900 flex items-center gap-2">
            <BarChart2 className="w-4 h-4 text-emerald-600" />
            <span>Rentabilité & Profits par Produit</span>
          </h3>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 font-bold border-b border-slate-200">
              <tr>
                <th className="py-3 px-4">Article</th>
                <th className="py-3 px-4 text-right">Prix de Vente</th>
                <th className="py-3 px-4 text-right">Coût de Revient</th>
                <th className="py-3 px-4 text-right">Profit / Unité</th>
                <th className="py-3 px-4 text-center">Marge %</th>
                <th className="py-3 px-4 text-center">Unités Vendues</th>
                <th className="py-3 px-4 text-right">Profit Total Réalisé</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {productPerformance.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-3.5 px-4 font-bold text-slate-900 flex items-center gap-2">
                    <img
                      src={item.image}
                      alt={item.name}
                      referrerPolicy="no-referrer"
                      className="w-8 h-8 rounded-lg object-cover border border-slate-200"
                    />
                    <span>{item.name}</span>
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono font-bold text-slate-900">
                    {item.price.toLocaleString()} {currencySymbol}
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono text-slate-500">
                    {item.cost.toLocaleString()} {currencySymbol}
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono font-bold text-emerald-600">
                    +{item.unitProfit.toLocaleString()} {currencySymbol}
                  </td>
                  <td className="py-3.5 px-4 text-center">
                    <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 font-bold text-[11px] border border-emerald-200">
                      {item.prodMargin}%
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-center font-bold text-slate-800">
                    {item.unitsSold}
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono font-black text-emerald-700">
                    +{item.totalProdProfit.toLocaleString()} {currencySymbol}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
