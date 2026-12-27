import React, { useState, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { useI18n } from '../../i18n/I18nContext';
import { Order, OrderItem, Product } from '../../types';
import {
  Package,
  FileText,
  RotateCcw,
  MapPin,
  Search,
  Filter,
  Calendar,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  Clock,
  AlertTriangle,
  ShieldCheck,
  ShoppingBag,
  Star,
  Gift,
  Bike,
  CreditCard,
  ArrowRight,
  Sparkles,
  ExternalLink,
  Copy,
  Check,
  ChevronRight,
  TrendingUp,
  Plus,
} from 'lucide-react';

interface OrderHistorySectionProps {
  onOpenInvoice: (order: Order, initialTab?: 'invoice' | 'receipt') => void;
  onOpenRating: (order: Order) => void;
}

export const OrderHistorySection: React.FC<OrderHistorySectionProps> = ({
  onOpenInvoice,
  onOpenRating,
}) => {
  const {
    orders,
    products,
    addToCart,
    navigateTo,
    setSelectedOrderId,
    showToast,
    selectedCountry,
    currentUser,
  } = useApp();

  const { t, formatDate } = useI18n();

  // Local states
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'delivered' | 'in_progress' | 'scheduled_or_gift' | 'cancelled'>('all');
  const [sortBy, setSortBy] = useState<'newest' | 'oldest' | 'amount_desc' | 'amount_asc'>('newest');
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);
  const [copiedOrderId, setCopiedOrderId] = useState<string | null>(null);
  const [lastReorderedOrder, setLastReorderedOrder] = useState<Order | null>(null);

  // Relevant orders for current user (or fallback to all platform orders if none specific)
  const userOrders = useMemo(() => {
    if (!orders || orders.length === 0) return [];
    const matching = orders.filter((o) => o.clientId === currentUser?.id);
    return matching.length > 0 ? matching : orders;
  }, [orders, currentUser?.id]);

  // Summary Metrics
  const metrics = useMemo(() => {
    const totalCount = userOrders.length;
    const totalSpent = userOrders.reduce((sum, o) => sum + (o.total || 0), 0);
    const deliveredCount = userOrders.filter((o) => o.status === 'livree').length;
    const inProgressCount = userOrders.filter(
      (o) =>
        o.status !== 'livree' && o.status !== 'annulee'
    ).length;

    return { totalCount, totalSpent, deliveredCount, inProgressCount };
  }, [userOrders]);

  // Filtered & Sorted orders
  const filteredOrders = useMemo(() => {
    let result = [...userOrders];

    // Status filter
    if (statusFilter === 'delivered') {
      result = result.filter((o) => o.status === 'livree');
    } else if (statusFilter === 'in_progress') {
      result = result.filter(
        (o) => o.status !== 'livree' && o.status !== 'annulee'
      );
    } else if (statusFilter === 'scheduled_or_gift') {
      result = result.filter((o) => o.isGiftOrForOther || o.isScheduled);
    } else if (statusFilter === 'cancelled') {
      result = result.filter((o) => o.status === 'annulee');
    }

    // Search query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      result = result.filter(
        (o) =>
          o.orderNumber.toLowerCase().includes(q) ||
          o.enterpriseName.toLowerCase().includes(q) ||
          (o.driverName && o.driverName.toLowerCase().includes(q)) ||
          o.items.some((item) => item.name.toLowerCase().includes(q)) ||
          (o.deliveryAddress?.city && o.deliveryAddress.city.toLowerCase().includes(q)) ||
          (o.deliveryAddress?.district && o.deliveryAddress.district.toLowerCase().includes(q))
      );
    }

    // Sorting
    result.sort((a, b) => {
      const dateA = new Date(a.createdAt).getTime();
      const dateB = new Date(b.createdAt).getTime();

      if (sortBy === 'newest') return dateB - dateA;
      if (sortBy === 'oldest') return dateA - dateB;
      if (sortBy === 'amount_desc') return (b.total || 0) - (a.total || 0);
      if (sortBy === 'amount_asc') return (a.total || 0) - (b.total || 0);
      return dateB - dateA;
    });

    return result;
  }, [userOrders, statusFilter, searchQuery, sortBy]);

  // Copy order number helper
  const handleCopyOrderNumber = (e: React.MouseEvent, orderNumber: string) => {
    e.stopPropagation();
    navigator.clipboard.writeText(orderNumber);
    setCopiedOrderId(orderNumber);
    showToast(`Numéro #${orderNumber} copié dans le presse-papier !`);
    setTimeout(() => setCopiedOrderId(null), 2500);
  };

  // Re-order entire order
  const handleReorderEntireOrder = (e: React.MouseEvent, order: Order) => {
    e.stopPropagation();
    if (!order.items || order.items.length === 0) {
      showToast('Cette commande ne contient aucun article réutilisable.');
      return;
    }

    let addedItemsCount = 0;
    order.items.forEach((item) => {
      const existingProduct = products.find((p) => p.id === item.productId);
      if (existingProduct) {
        addToCart(existingProduct, item.quantity);
        addedItemsCount += item.quantity;
      } else {
        // Fallback product representation
        const fallbackProduct: Product = {
          id: item.productId,
          enterpriseId: order.enterpriseId,
          name: item.name,
          description: `Article renouvelé de votre commande #${order.orderNumber}`,
          price: item.price,
          category: 'general',
          image: item.image || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=500&auto=format&fit=crop&q=80',
          stock: 99,
          isAvailable: true,
        };
        addToCart(fallbackProduct, item.quantity);
        addedItemsCount += item.quantity;
      }
    });

    setLastReorderedOrder(order);
    showToast(`🛒 ${addedItemsCount} article(s) de la commande #${order.orderNumber} ajouté(s) à votre panier !`);
  };

  // Re-order single item
  const handleReorderSingleItem = (e: React.MouseEvent, item: OrderItem, order: Order) => {
    e.stopPropagation();
    const existingProduct = products.find((p) => p.id === item.productId);
    if (existingProduct) {
      addToCart(existingProduct, 1);
    } else {
      const fallbackProduct: Product = {
        id: item.productId,
        enterpriseId: order.enterpriseId,
        name: item.name,
        description: `Article renouvelé de votre commande #${order.orderNumber}`,
        price: item.price,
        category: 'general',
        image: item.image || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=500&auto=format&fit=crop&q=80',
        stock: 99,
        isAvailable: true,
      };
      addToCart(fallbackProduct, 1);
    }
    showToast(`1x ${item.name} ajouté au panier ! 🛒`);
  };

  // Track live GPS
  const handleTrackLiveGps = (e: React.MouseEvent, orderId: string) => {
    e.stopPropagation();
    setSelectedOrderId(orderId);
    navigateTo('order_tracking');
  };

  // Status badge config
  const getStatusBadge = (status: Order['status']) => {
    switch (status) {
      case 'livree':
        return {
          label: 'Livrée avec succès',
          color: 'bg-emerald-50 text-emerald-700 border-emerald-200',
          icon: <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />,
        };
      case 'en_route':
      case 'proximite':
        return {
          label: status === 'proximite' ? 'Livreur à proximité (< 3 min)' : 'Livreur en route',
          color: 'bg-amber-50 text-amber-700 border-amber-200 animate-pulse',
          icon: <Bike className="w-3.5 h-3.5 text-amber-600" />,
        };
      case 'recuperee':
      case 'arrive_recuperation':
      case 'en_route_recuperation':
        return {
          label: 'Prise en charge livreur',
          color: 'bg-sky-50 text-sky-700 border-sky-200',
          icon: <Package className="w-3.5 h-3.5 text-sky-600" />,
        };
      case 'preparee':
      case 'prete':
      case 'attribuee':
        return {
          label: 'En préparation boutique',
          color: 'bg-orange-50 text-orange-700 border-orange-200',
          icon: <Clock className="w-3.5 h-3.5 text-orange-600" />,
        };
      case 'recue':
        return {
          label: 'Attente confirmation',
          color: 'bg-slate-100 text-slate-700 border-slate-200',
          icon: <Clock className="w-3.5 h-3.5 text-slate-500" />,
        };
      case 'annulee':
        return {
          label: 'Commande annulée',
          color: 'bg-rose-50 text-rose-700 border-rose-200',
          icon: <AlertTriangle className="w-3.5 h-3.5 text-rose-600" />,
        };
      default:
        return {
          label: String(status).toUpperCase(),
          color: 'bg-slate-50 text-slate-700 border-slate-200',
          icon: <Package className="w-3.5 h-3.5 text-slate-600" />,
        };
    }
  };

  const currencySymbol = selectedCountry?.currencySymbol || 'FCFA';

  return (
    <div className="space-y-6">
      {/* 1. Header & Quick Analytics Banner */}
      <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-orange-950 text-white rounded-3xl p-6 sm:p-7 shadow-xl border border-white/10 relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-orange-500/20 text-orange-300 text-xs font-bold mb-2 border border-orange-500/30">
              <Package className="w-3.5 h-3.5 text-orange-400" />
              <span>Suivi & Facturation Numérisée BFLV</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black tracking-tight">
              Historique de Mes Commandes & Livraisons
            </h2>
            <p className="text-xs text-slate-300 max-w-xl mt-1">
              Consultez l'historique complet de vos livraisons, téléchargez vos factures fiscales PDF officielles et renouvelez vos commandes en un clic.
            </p>
          </div>

          <button
            onClick={() => navigateTo('home')}
            className="px-4 py-2.5 bg-orange-600 hover:bg-orange-500 text-white rounded-xl text-xs font-black flex items-center gap-2 cursor-pointer shadow-md shadow-orange-600/30 transition-all"
          >
            <ShoppingBag className="w-4 h-4" />
            <span>Nouvelle Commande</span>
          </button>
        </div>

        {/* 4 Summary Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6 pt-6 border-t border-white/10">
          <div className="bg-white/5 backdrop-blur-md rounded-2xl p-3 border border-white/10">
            <span className="text-[10px] font-bold uppercase text-slate-400 block">Total Commandes</span>
            <span className="text-lg sm:text-xl font-black text-white">{metrics.totalCount}</span>
            <span className="text-[10px] text-slate-400 block mt-0.5">enregistrées</span>
          </div>

          <div className="bg-white/5 backdrop-blur-md rounded-2xl p-3 border border-white/10">
            <span className="text-[10px] font-bold uppercase text-slate-400 block">Dépenses Totales</span>
            <span className="text-lg sm:text-xl font-black text-orange-400">
              {metrics.totalSpent.toLocaleString()} {currencySymbol}
            </span>
            <span className="text-[10px] text-slate-400 block mt-0.5">toutes boutiques</span>
          </div>

          <div className="bg-white/5 backdrop-blur-md rounded-2xl p-3 border border-white/10">
            <span className="text-[10px] font-bold uppercase text-slate-400 block">Livrées avec Succès</span>
            <span className="text-lg sm:text-xl font-black text-emerald-400">{metrics.deliveredCount}</span>
            <span className="text-[10px] text-emerald-400/80 block mt-0.5">reçues à domicile</span>
          </div>

          <div className="bg-white/5 backdrop-blur-md rounded-2xl p-3 border border-white/10">
            <span className="text-[10px] font-bold uppercase text-slate-400 block">En Cours de Route</span>
            <span className="text-lg sm:text-xl font-black text-sky-400">{metrics.inProgressCount}</span>
            <span className="text-[10px] text-sky-400/80 block mt-0.5">géolocalisées live</span>
          </div>
        </div>
      </div>

      {/* Re-order success notification banner */}
      {lastReorderedOrder && (
        <div className="p-4 bg-orange-50 border border-orange-200 rounded-2xl flex flex-wrap items-center justify-between gap-3 animate-in fade-in">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-orange-600 text-white flex items-center justify-center shadow-xs">
              <RotateCcw className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-xs sm:text-sm font-extrabold text-slate-900">
                Articles de la commande #{lastReorderedOrder.orderNumber} ajoutés au panier !
              </h4>
              <p className="text-[11px] text-slate-500">
                Boutique : {lastReorderedOrder.enterpriseName} • {lastReorderedOrder.items.length} article(s)
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => navigateTo('cart')}
              className="px-4 py-2 bg-orange-600 hover:bg-orange-700 text-white text-xs font-black rounded-xl cursor-pointer flex items-center gap-1.5 shadow-xs"
            >
              <span>Voir mon Panier</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setLastReorderedOrder(null)}
              className="p-2 text-slate-400 hover:text-slate-600 text-xs font-bold"
            >
              Fermer
            </button>
          </div>
        </div>
      )}

      {/* 2. Search & Filtering Controls */}
      <div className="bg-white rounded-3xl p-5 border border-slate-200/90 shadow-sm space-y-4">
        {/* Search bar & Sort */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Rechercher par n° de commande (#BFLV-...), boutique, plat, matériel ou ville..."
              className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs sm:text-sm font-medium text-slate-900 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-orange-500 transition-all"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-3 text-[11px] font-bold text-slate-400 hover:text-slate-600"
              >
                Effacer
              </button>
            )}
          </div>

          {/* Sort Selector */}
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-bold text-slate-400 uppercase hidden md:inline">Trier :</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="px-3 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-700 focus:outline-hidden focus:ring-2 focus:ring-orange-500 cursor-pointer"
            >
              <option value="newest">Plus récentes d'abord</option>
              <option value="oldest">Plus anciennes d'abord</option>
              <option value="amount_desc">Montant le plus élevé</option>
              <option value="amount_asc">Montant le plus bas</option>
            </select>
          </div>
        </div>

        {/* Status Filter Chips */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
          <button
            onClick={() => setStatusFilter('all')}
            className={`px-3.5 py-1.5 rounded-full font-bold whitespace-nowrap transition-all cursor-pointer ${
              statusFilter === 'all'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            Toutes ({userOrders.length})
          </button>

          <button
            onClick={() => setStatusFilter('delivered')}
            className={`px-3.5 py-1.5 rounded-full font-bold whitespace-nowrap transition-all cursor-pointer flex items-center gap-1.5 ${
              statusFilter === 'delivered'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
            }`}
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Livrées ({metrics.deliveredCount})</span>
          </button>

          <button
            onClick={() => setStatusFilter('in_progress')}
            className={`px-3.5 py-1.5 rounded-full font-bold whitespace-nowrap transition-all cursor-pointer flex items-center gap-1.5 ${
              statusFilter === 'in_progress'
                ? 'bg-amber-600 text-white shadow-xs'
                : 'bg-amber-50 text-amber-700 hover:bg-amber-100'
            }`}
          >
            <Bike className="w-3.5 h-3.5" />
            <span>En cours ({metrics.inProgressCount})</span>
          </button>

          <button
            onClick={() => setStatusFilter('scheduled_or_gift')}
            className={`px-3.5 py-1.5 rounded-full font-bold whitespace-nowrap transition-all cursor-pointer flex items-center gap-1.5 ${
              statusFilter === 'scheduled_or_gift'
                ? 'bg-purple-600 text-white shadow-xs'
                : 'bg-purple-50 text-purple-700 hover:bg-purple-100'
            }`}
          >
            <Gift className="w-3.5 h-3.5" />
            <span>Cadeaux & Programmées</span>
          </button>

          <button
            onClick={() => setStatusFilter('cancelled')}
            className={`px-3.5 py-1.5 rounded-full font-bold whitespace-nowrap transition-all cursor-pointer ${
              statusFilter === 'cancelled'
                ? 'bg-rose-600 text-white shadow-xs'
                : 'bg-rose-50 text-rose-700 hover:bg-rose-100'
            }`}
          >
            Annulées
          </button>
        </div>
      </div>

      {/* 3. Orders List */}
      {filteredOrders.length === 0 ? (
        <div className="bg-white rounded-3xl p-10 text-center border border-slate-200 shadow-sm space-y-4">
          <div className="w-16 h-16 rounded-3xl bg-orange-50 text-orange-600 flex items-center justify-center mx-auto">
            <Package className="w-8 h-8 stroke-1" />
          </div>
          <div>
            <h3 className="text-base font-black text-slate-900">Aucune commande trouvée</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1">
              {searchQuery || statusFilter !== 'all'
                ? 'Aucune commande ne correspond à vos filtres actuels. Modifiez votre recherche ou réinitialisez les filtres.'
                : 'Vous n’avez pas encore passé de commande sur BFLV Livraison. Découvrez nos boutiques et restaurants certifiés !'}
            </p>
          </div>
          <div className="flex items-center justify-center gap-3 pt-2">
            {(searchQuery || statusFilter !== 'all') && (
              <button
                onClick={() => {
                  setSearchQuery('');
                  setStatusFilter('all');
                }}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl cursor-pointer"
              >
                Réinitialiser les filtres
              </button>
            )}
            <button
              onClick={() => navigateTo('home')}
              className="px-5 py-2.5 bg-orange-600 hover:bg-orange-700 text-white text-xs font-black rounded-xl cursor-pointer shadow-md shadow-orange-600/20"
            >
              Commander sur BFLV
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredOrders.map((ord) => {
            const badge = getStatusBadge(ord.status);
            const isExpanded = expandedOrderId === ord.id;
            const orderDate = new Date(ord.createdAt);
            const formattedDateStr = orderDate.toLocaleDateString('fr-FR', {
              day: '2-digit',
              month: 'short',
              year: 'numeric',
            });
            const formattedTimeStr = orderDate.toLocaleTimeString('fr-FR', {
              hour: '2-digit',
              minute: '2-digit',
            });

            return (
              <div
                key={ord.id}
                className="bg-white rounded-3xl border border-slate-200/90 shadow-sm hover:shadow-md transition-all overflow-hidden"
              >
                {/* Top Card Header */}
                <div className="p-4 sm:p-5 border-b border-slate-100 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 bg-slate-50/50">
                  <div className="flex items-center gap-3">
                    <img
                      src={ord.enterpriseLogo || 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=100&auto=format&fit=crop&q=80'}
                      alt={ord.enterpriseName}
                      className="w-11 h-11 rounded-2xl object-cover border border-slate-200 shadow-xs"
                    />
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-sm font-black text-slate-900">{ord.enterpriseName}</h3>
                        {/* Copyable Order ID badge */}
                        <button
                          onClick={(e) => handleCopyOrderNumber(e, ord.orderNumber)}
                          className="font-mono text-[11px] font-extrabold text-slate-600 bg-white border border-slate-200 px-2 py-0.5 rounded-md hover:bg-orange-50 hover:text-orange-600 flex items-center gap-1 transition-colors cursor-pointer"
                          title="Cliquer pour copier le numéro"
                        >
                          <span>#{ord.orderNumber}</span>
                          {copiedOrderId === ord.orderNumber ? (
                            <Check className="w-3 h-3 text-emerald-600" />
                          ) : (
                            <Copy className="w-3 h-3 text-slate-400" />
                          )}
                        </button>
                      </div>
                      <div className="flex items-center gap-2 text-[11px] text-slate-400 mt-0.5">
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3 h-3 text-slate-400" />
                          {formattedDateStr} à {formattedTimeStr}
                        </span>
                        <span>•</span>
                        <span>{ord.items.length} article(s)</span>
                      </div>
                    </div>
                  </div>

                  {/* Status Badge & Financial Total */}
                  <div className="flex sm:flex-col items-center sm:items-end justify-between w-full sm:w-auto gap-2">
                    <div className="text-right">
                      <span className="text-base sm:text-lg font-black text-slate-900 block">
                        {ord.total.toLocaleString()} {currencySymbol}
                      </span>
                    </div>

                    <div className={`px-2.5 py-1 rounded-full text-[11px] font-bold border flex items-center gap-1.5 ${badge.color}`}>
                      {badge.icon}
                      <span>{badge.label}</span>
                    </div>
                  </div>
                </div>

                {/* Gift or Scheduled Banner (if applicable) */}
                {(ord.isGiftOrForOther || ord.isScheduled) && (
                  <div className="px-5 py-2.5 bg-gradient-to-r from-purple-50 to-pink-50 border-b border-purple-100 flex flex-wrap items-center justify-between gap-2 text-xs">
                    {ord.isGiftOrForOther && (
                      <div className="flex items-center gap-1.5 text-purple-900 font-bold">
                        <Gift className="w-4 h-4 text-purple-600" />
                        <span>
                          Commande Cadeau Surprise pour : <strong className="text-purple-950">{ord.recipientInfo?.name || 'Destinataire'}</strong> ({ord.recipientInfo?.relationship || 'Proche'})
                        </span>
                      </div>
                    )}
                    {ord.isScheduled && (
                      <div className="flex items-center gap-1.5 text-purple-900 font-bold">
                        <Calendar className="w-4 h-4 text-purple-600" />
                        <span>Créneau programmé : {ord.scheduledTiming?.displayLabel || 'Date planifiée'}</span>
                      </div>
                    )}
                  </div>
                )}

                {/* Products Preview Section */}
                <div className="p-4 sm:p-5">
                  <div className="space-y-3">
                    {ord.items.slice(0, isExpanded ? ord.items.length : 2).map((item, idx) => (
                      <div
                        key={`${item.productId}-${idx}`}
                        className="flex items-center justify-between gap-3 text-xs bg-slate-50/70 p-2.5 rounded-2xl border border-slate-100"
                      >
                        <div className="flex items-center gap-3">
                          <img
                            src={item.image || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=100&auto=format&fit=crop&q=80'}
                            alt={item.name}
                            className="w-10 h-10 rounded-xl object-cover border border-slate-200"
                          />
                          <div>
                            <span className="font-extrabold text-slate-800 line-clamp-1">{item.name}</span>
                            <span className="text-[11px] text-slate-400">
                              Quantité : <strong className="text-slate-700">{item.quantity}x</strong> • {item.price.toLocaleString()} {currencySymbol}/u
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <span className="font-black text-slate-900 whitespace-nowrap">
                            {(item.price * item.quantity).toLocaleString()} {currencySymbol}
                          </span>
                          <button
                            onClick={(e) => handleReorderSingleItem(e, item, ord)}
                            className="p-1.5 bg-white hover:bg-orange-50 text-slate-600 hover:text-orange-600 rounded-lg border border-slate-200 transition-colors cursor-pointer"
                            title="Ajouter cet article au panier"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Expand/Collapse Items Toggle */}
                  {ord.items.length > 2 && (
                    <button
                      onClick={() => setExpandedOrderId(isExpanded ? null : ord.id)}
                      className="mt-2.5 text-[11px] font-bold text-orange-600 hover:text-orange-700 flex items-center gap-1 cursor-pointer"
                    >
                      {isExpanded ? (
                        <>
                          <ChevronUp className="w-3.5 h-3.5" />
                          <span>Masquer les détails ({ord.items.length} articles)</span>
                        </>
                      ) : (
                        <>
                          <ChevronDown className="w-3.5 h-3.5" />
                          <span>Voir les {ord.items.length - 2} autre(s) article(s)</span>
                        </>
                      )}
                    </button>
                  )}

                  {/* Delivery Location & Escrow Status */}
                  <div className="mt-4 pt-3.5 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 gap-3 text-[11px] text-slate-500">
                    <div className="flex items-start gap-2">
                      <MapPin className="w-4 h-4 text-orange-500 flex-shrink-0 mt-0.5" />
                      <div>
                        <span className="font-bold text-slate-700">Adresse de livraison :</span>
                        <p className="text-slate-600 line-clamp-1">
                          {ord.deliveryAddress?.street ? `${ord.deliveryAddress.street}, ` : ''}
                          {ord.deliveryAddress?.district} • {ord.deliveryAddress?.city}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-start sm:justify-end gap-2 text-emerald-700 font-bold">
                      <ShieldCheck className="w-4 h-4 text-emerald-600" />
                      <span>Paiement Sécurisé Séquestre BFLV ({ord.paymentMethod?.toUpperCase()})</span>
                    </div>
                  </div>
                </div>

                {/* Action Buttons Toolbar */}
                <div className="p-4 sm:p-5 bg-slate-50/80 border-t border-slate-200/80 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    {/* 1. VIEW PDF INVOICE & RECEIPT */}
                    <button
                      onClick={() => onOpenInvoice(ord, 'invoice')}
                      className="px-3.5 py-2.5 bg-white hover:bg-slate-100 text-slate-800 text-xs font-black rounded-xl border border-slate-300 shadow-xs flex items-center gap-1.5 transition-all cursor-pointer"
                    >
                      <FileText className="w-4 h-4 text-orange-600" />
                      <span>Facture PDF & Reçu</span>
                    </button>

                    {/* Rate Driver Button (if delivered) */}
                    {ord.status === 'livree' && (
                      <button
                        onClick={() => onOpenRating(ord)}
                        className="px-3 py-2.5 bg-white hover:bg-amber-50 text-amber-700 text-xs font-bold rounded-xl border border-amber-200 shadow-xs flex items-center gap-1.5 transition-all cursor-pointer"
                        title="Évaluer le livreur de cette commande"
                      >
                        <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                        <span className="hidden sm:inline">Noter livreur</span>
                      </button>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    {/* 2. RE-ORDER ITEMS BUTTON */}
                    <button
                      onClick={(e) => handleReorderEntireOrder(e, ord)}
                      className="px-4 py-2.5 bg-orange-600 hover:bg-orange-700 text-white text-xs font-black rounded-xl shadow-md shadow-orange-600/25 flex items-center gap-1.5 transition-all cursor-pointer active:scale-98"
                    >
                      <RotateCcw className="w-4 h-4" />
                      <span>Commander à nouveau</span>
                    </button>

                    {/* 3. LIVE GPS TRACKING BUTTON */}
                    <button
                      onClick={(e) => handleTrackLiveGps(e, ord.id)}
                      className="p-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl shadow-xs transition-all cursor-pointer"
                      title="Suivi GPS sur carte"
                    >
                      <Bike className="w-4 h-4 text-orange-400" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
