import React from 'react';
import { Product, Enterprise, Order, EnterpriseLossRecord, EnterpriseInstructions } from '../../types';
import {
  TrendingUp,
  DollarSign,
  Package,
  TrendingDown,
  ShieldCheck,
  ShoppingBag,
  ArrowRight,
  AlertTriangle,
  CheckCircle2,
  Layers,
  Users,
  Award,
  Sparkles,
  Truck,
  ArrowUpRight,
  Info,
  Plus,
} from 'lucide-react';

import { useApp } from '../../context/AppContext';

interface EnterpriseOverviewTabProps {
  enterprise: Enterprise;
  orders: Order[];
  products: Product[];
  losses: EnterpriseLossRecord[];
  instructions: EnterpriseInstructions;
  currencySymbol: string;
  onNavigateTab: (tab: any) => void;
  onQuickRestock: (product: Product, delta: number) => void;
}

export const EnterpriseOverviewTab: React.FC<EnterpriseOverviewTabProps> = ({
  enterprise,
  orders,
  products,
  losses,
  instructions,
  currencySymbol,
  onNavigateTab,
  onQuickRestock,
}) => {
  const { navigateTo, drivers, driverHiringContracts } = useApp();

  const entDrivers = drivers.filter(
    (d) =>
      d.enterpriseId === enterprise.id ||
      driverHiringContracts.some(
        (c) =>
          c.driverId === d.id &&
          (c.employerId === enterprise.id || c.employerName === enterprise.name)
      )
  );
  const inServiceDrivers = entDrivers.filter((d) => d.isAvailable).length;
  const offServiceDrivers = entDrivers.filter((d) => !d.isAvailable).length;

  // Aggregate sales & volume
  const totalRevenue = orders.reduce((sum, o) => sum + (o.subtotal || o.total), 0);
  const totalUnitsSold = orders.reduce(
    (sum, o) => sum + o.items.reduce((itemSum, item) => itemSum + item.quantity, 0),
    0
  );

  // Aggregate costs & profit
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

  const totalLossAmount = losses.reduce((sum, l) => sum + l.totalLossAmount, 0);
  const grossProfit = Math.max(0, totalRevenue - totalCostOfGoods);
  const netProfit = Math.max(0, grossProfit - Math.round(totalRevenue * 0.05) - totalLossAmount);
  const marginPercent = totalRevenue > 0 ? Math.round((netProfit / totalRevenue) * 100) : 38;

  // Low stock products
  const lowStock = products.filter((p) => p.stock <= 5);
  const recentOrders = orders.slice(0, 4);

  return (
    <div className="space-y-6 animate-in fade-in">
      {/* Hero Welcome & Snapshot */}
      <div className="bg-gradient-to-r from-slate-900 via-orange-950 to-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-2xl relative overflow-hidden">
        <div className="absolute right-0 top-0 w-96 h-96 bg-orange-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="px-3 py-1 rounded-full bg-orange-500/20 text-orange-400 border border-orange-500/30 text-xs font-black tracking-wide flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                <span>TABLEAU DE BORD ENTREPRISE BFLV</span>
              </span>
              <span className="text-xs text-slate-400 font-semibold">• En direct</span>
            </div>

            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black tracking-tight">
              Bienvenue, {enterprise.name}
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 max-w-2xl leading-relaxed">
              Vue synthétique en temps réel de votre activité commerciale : volume des ventes, calcul des profits et marges, registre des pertes, consignes de livraison et inventaire des produits.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => navigateTo('enterprise_add_products')}
              className="px-4 py-2.5 bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-500 hover:to-amber-500 text-white font-black text-xs sm:text-sm rounded-xl shadow-lg cursor-pointer transition-all active:scale-95 flex items-center gap-2 border border-amber-400/30"
            >
              <Sparkles className="w-4 h-4 text-amber-300 animate-pulse" />
              <span>Ajouter vos produits d'entreprise &gt;</span>
            </button>
            <button
              type="button"
              onClick={() => navigateTo('enterprise_add_products')}
              className="px-3.5 py-2.5 bg-white/15 hover:bg-white/25 text-amber-300 font-black text-xs rounded-xl border border-amber-300/40 cursor-pointer transition-all active:scale-95 flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>➕ de cages</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigateTab('profits')}
              className="px-3.5 py-2.5 bg-white/10 hover:bg-white/20 text-white font-bold text-xs rounded-xl border border-white/20 cursor-pointer transition-all active:scale-95 flex items-center gap-1.5"
            >
              <DollarSign className="w-4 h-4 text-emerald-400" />
              <span>Voir les Profits</span>
            </button>
          </div>
        </div>

        {/* 5 Core Pillars Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 mt-8 pt-6 border-t border-white/10">
          {/* 1. Ventes & Volume */}
          <div
            onClick={() => onNavigateTab('sales')}
            className="bg-white/5 hover:bg-white/10 transition-all p-3.5 rounded-2xl border border-white/10 cursor-pointer group"
          >
            <div className="flex items-center justify-between text-slate-300 text-[11px] font-bold uppercase">
              <span>🛍️ Ventes & Volume</span>
              <ArrowRight className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition-opacity text-orange-400" />
            </div>
            <div className="text-xl font-black text-white mt-1">
              {totalUnitsSold} <span className="text-xs font-normal text-slate-300">unités</span>
            </div>
            <div className="text-[11px] text-orange-400 font-bold mt-0.5">
              {totalRevenue.toLocaleString()} {currencySymbol} CA
            </div>
          </div>

          {/* 2. Profits & Bénéfices */}
          <div
            onClick={() => onNavigateTab('profits')}
            className="bg-white/5 hover:bg-white/10 transition-all p-3.5 rounded-2xl border border-white/10 cursor-pointer group"
          >
            <div className="flex items-center justify-between text-emerald-300 text-[11px] font-bold uppercase">
              <span>💰 Bénéfice Net</span>
              <ArrowRight className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition-opacity text-emerald-400" />
            </div>
            <div className="text-xl font-black text-emerald-400 mt-1">
              {netProfit.toLocaleString()} <span className="text-xs font-normal">{currencySymbol}</span>
            </div>
            <div className="text-[11px] text-emerald-300 font-bold mt-0.5">
              Marge moyenne : {marginPercent}%
            </div>
          </div>

          {/* 3. Pertes & Dépréciations */}
          <div
            onClick={() => onNavigateTab('losses')}
            className="bg-white/5 hover:bg-white/10 transition-all p-3.5 rounded-2xl border border-white/10 cursor-pointer group"
          >
            <div className="flex items-center justify-between text-rose-300 text-[11px] font-bold uppercase">
              <span>📉 Pertes / Avaries</span>
              <ArrowRight className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition-opacity text-rose-400" />
            </div>
            <div className="text-xl font-black text-rose-400 mt-1">
              -{totalLossAmount.toLocaleString()} <span className="text-xs font-normal">{currencySymbol}</span>
            </div>
            <div className="text-[11px] text-slate-300 mt-0.5">
              {losses.length} déclarations
            </div>
          </div>

          {/* 4. Consignes & Sécurité */}
          <div
            onClick={() => onNavigateTab('consignes')}
            className="bg-white/5 hover:bg-white/10 transition-all p-3.5 rounded-2xl border border-white/10 cursor-pointer group"
          >
            <div className="flex items-center justify-between text-indigo-300 text-[11px] font-bold uppercase">
              <span>🛡️ Consignes</span>
              <ArrowRight className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition-opacity text-indigo-400" />
            </div>
            <div className="text-xl font-black text-white mt-1">
              {instructions.securityPinRequired ? 'Code PIN ✓' : 'Standard'}
            </div>
            <div className="text-[11px] text-cyan-300 font-semibold mt-0.5">
              {instructions.coldChainRequired ? 'Froid + Scellé' : 'Scellé sécurisé'}
            </div>
          </div>

          {/* 5. Produits & Stock */}
          <div
            onClick={() => onNavigateTab('products')}
            className="bg-white/5 hover:bg-white/10 transition-all p-3.5 rounded-2xl border border-white/10 cursor-pointer group"
          >
            <div className="flex items-center justify-between text-slate-300 text-[11px] font-bold uppercase">
              <span>📦 Produits</span>
              <ArrowRight className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition-opacity text-orange-400" />
            </div>
            <div className="text-xl font-black text-white mt-1">
              {products.length} <span className="text-xs font-normal text-slate-300">articles</span>
            </div>
            <div className="text-[11px] text-amber-300 font-bold mt-0.5">
              {lowStock.length > 0 ? `⚠️ ${lowStock.length} alertes stock` : '🟢 Stock OK'}
            </div>
          </div>
        </div>
      </div>

      {/* Main 2-Column Split: Sales Performance vs Loss & Stock Alerts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Sales & Profit Visual Summary */}
        <div className="lg:col-span-2 space-y-6">
          {/* Sales & Orders Card */}
          <div className="bg-white rounded-3xl border border-slate-200/90 shadow-xs p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <ShoppingBag className="w-5 h-5 text-orange-600" />
                <h3 className="font-extrabold text-sm text-slate-900">
                  Activité des Ventes Récentes ({orders.length} commandes au total)
                </h3>
              </div>
              <button
                type="button"
                onClick={() => onNavigateTab('orders')}
                className="text-xs font-bold text-orange-600 hover:text-orange-700 flex items-center gap-1 cursor-pointer"
              >
                <span>Toutes les commandes</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {recentOrders.length === 0 ? (
              <p className="text-xs text-slate-400 text-center py-6">
                Aucune commande pour le moment. Dès qu'un client commande, elle s'affiche ici.
              </p>
            ) : (
              <div className="space-y-3">
                {recentOrders.map((ord) => (
                  <div
                    key={ord.id}
                    className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-orange-50/40 transition-colors"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-[11px] font-bold text-orange-600 bg-white px-2 py-0.5 rounded-md border border-slate-200">
                          #{ord.orderNumber}
                        </span>
                        <span className="text-xs font-extrabold text-slate-900">
                          {ord.deliveryAddress.recipientName}
                        </span>
                        <span className="text-[11px] text-slate-500">
                          ({ord.items.reduce((s, i) => s + i.quantity, 0)} articles)
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-500 mt-1">
                        {ord.items.map((i) => `${i.quantity}x ${i.name}`).join(' • ')}
                      </div>
                    </div>

                    <div className="text-right flex sm:flex-col items-center sm:items-end justify-between">
                      <div className="text-xs font-black text-slate-900">
                        {ord.total.toLocaleString()} {currencySymbol}
                      </div>
                      <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">
                        {ord.status.toUpperCase()}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Consignes & Directives Card */}
          <div className="bg-white rounded-3xl border border-slate-200/90 shadow-xs p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-indigo-600" />
                <h3 className="font-extrabold text-sm text-slate-900">
                  Consignes de Sécurité & Instructions Marchand Actives
                </h3>
              </div>
              <button
                type="button"
                onClick={() => onNavigateTab('consignes')}
                className="text-xs font-bold text-indigo-600 hover:text-indigo-700 flex items-center gap-1 cursor-pointer"
              >
                <span>Configurer les consignes</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              <div className="p-3.5 rounded-2xl bg-indigo-50/60 border border-indigo-200 space-y-1">
                <div className="font-bold text-indigo-950 flex items-center gap-1.5">
                  <span>📦 Conditionnement & Emballage</span>
                </div>
                <p className="text-slate-600 leading-relaxed text-[11px]">
                  {instructions.packagingGuidelines}
                </p>
              </div>

              <div className="p-3.5 rounded-2xl bg-cyan-50/60 border border-cyan-200 space-y-1">
                <div className="font-bold text-cyan-950 flex items-center gap-1.5">
                  <span>❄️ Chaîne du Froid & Transport</span>
                </div>
                <p className="text-slate-600 leading-relaxed text-[11px]">
                  {instructions.coldChainRequired
                    ? `Chaîne du froid activée (${instructions.coldChainTemperature || '+2°C à +6°C'}).`
                    : 'Conditionnement standard tempéré.'}{' '}
                  {instructions.fragileHandling}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Right 1 Col: Couriers fleet, Losses summary & Stock Alerts */}
        <div className="space-y-6">
          {/* Couriers Team Live Status Card */}
          <div className="bg-white rounded-3xl border border-slate-200/90 shadow-xs p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Truck className="w-5 h-5 text-emerald-600" />
                <h3 className="font-extrabold text-sm text-slate-900">
                  Équipe Livreurs Dédiée ({entDrivers.length})
                </h3>
              </div>
              <button
                type="button"
                onClick={() => onNavigateTab('drivers_dashboard')}
                className="text-xs font-bold text-emerald-600 hover:text-emerald-700 flex items-center gap-1 cursor-pointer"
              >
                <span>Tableau de bord</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-200 text-center">
                <div className="text-[10px] uppercase font-bold text-emerald-700 flex items-center justify-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                  <span>En service</span>
                </div>
                <div className="text-xl font-black text-emerald-700 mt-0.5">
                  {inServiceDrivers}
                </div>
              </div>

              <div className="p-3 rounded-2xl bg-slate-100 border border-slate-200 text-center">
                <div className="text-[10px] uppercase font-bold text-slate-600 flex items-center justify-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-slate-400"></span>
                  <span>Hors service</span>
                </div>
                <div className="text-xl font-black text-slate-700 mt-0.5">
                  {offServiceDrivers}
                </div>
              </div>
            </div>

            <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200/70 text-xs flex items-center justify-between">
              <span className="text-slate-600">Total Livreurs Déclarés :</span>
              <span className="font-bold text-slate-900">{entDrivers.length} livreurs</span>
            </div>

            <button
              type="button"
              onClick={() => onNavigateTab('drivers_dashboard')}
              className="w-full py-2.5 px-3 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-bold text-xs rounded-2xl shadow-xs flex items-center justify-center gap-2 cursor-pointer transition-all"
            >
              <Users className="w-4 h-4" />
              <span>Gérer les livreurs et le classement</span>
            </button>
          </div>

          {/* Losses Summary Card */}
          <div className="bg-white rounded-3xl border border-slate-200/90 shadow-xs p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <TrendingDown className="w-5 h-5 text-rose-500" />
                <h3 className="font-extrabold text-sm text-slate-900">
                  Pertes & Dépréciations
                </h3>
              </div>
              <button
                type="button"
                onClick={() => onNavigateTab('losses')}
                className="text-xs font-bold text-rose-600 hover:text-rose-700 flex items-center gap-1 cursor-pointer"
              >
                <span>Gérer</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-center">
              <span className="text-[11px] font-bold text-rose-700 uppercase">
                Total Perte Enregistrée
              </span>
              <div className="text-2xl font-black text-rose-600 mt-1">
                -{totalLossAmount.toLocaleString()} {currencySymbol}
              </div>
              <p className="text-[11px] text-rose-800 mt-1">
                {losses.length} motif(s) d'avarie ou péremption
              </p>
            </div>

            <div className="space-y-2">
              {losses.slice(0, 3).map((loss) => (
                <div
                  key={loss.id}
                  className="p-2.5 bg-slate-50 rounded-xl border border-slate-200/70 flex items-center justify-between text-xs"
                >
                  <div>
                    <div className="font-bold text-slate-900">{loss.productName}</div>
                    <div className="text-[10px] text-slate-500">{loss.reasonLabel}</div>
                  </div>
                  <div className="font-mono font-bold text-rose-600">
                    -{loss.totalLossAmount.toLocaleString()} {currencySymbol}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Stock Alerts Card */}
          <div className="bg-white rounded-3xl border border-slate-200/90 shadow-xs p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Layers className="w-5 h-5 text-amber-500" />
                <h3 className="font-extrabold text-sm text-slate-900">
                  Alertes de Stock ({lowStock.length})
                </h3>
              </div>
              <button
                type="button"
                onClick={() => onNavigateTab('stock')}
                className="text-xs font-bold text-amber-600 hover:text-amber-700 flex items-center gap-1 cursor-pointer"
              >
                <span>Inventaire</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {lowStock.length === 0 ? (
              <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-center text-xs text-emerald-800 font-bold">
                <CheckCircle2 className="w-6 h-6 text-emerald-600 mx-auto mb-1" />
                Tous vos produits disposent d'un stock suffisant !
              </div>
            ) : (
              <div className="space-y-2.5">
                {lowStock.slice(0, 3).map((prod) => (
                  <div
                    key={prod.id}
                    className="p-3 bg-amber-50/60 rounded-xl border border-amber-200 flex items-center justify-between text-xs"
                  >
                    <div>
                      <div className="font-bold text-slate-900">{prod.name}</div>
                      <div className="text-[10px] text-amber-800 font-bold">
                        Stock restant : {prod.stock} unités
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onQuickRestock(prod, 20)}
                      className="px-2.5 py-1 bg-amber-600 hover:bg-amber-700 text-white rounded-lg font-bold text-[11px] shadow-2xs"
                    >
                      +20 Stock
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
