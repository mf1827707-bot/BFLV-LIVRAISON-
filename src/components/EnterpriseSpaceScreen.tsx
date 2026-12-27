import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Product, Enterprise, Order, EnterpriseLossRecord, EnterpriseInstructions } from '../types';
import { ProductEditModal } from './ProductEditModal';
import { EnterpriseEditModal } from './EnterpriseEditModal';
import { InvoiceAndDeliveryReceiptModal } from './InvoiceAndDeliveryReceiptModal';
import { ShareTrackingModal } from './ShareTrackingModal';
import { EnterpriseOverviewTab } from './enterprise/EnterpriseOverviewTab';
import { EnterpriseConsignesTab } from './enterprise/EnterpriseConsignesTab';
import { EnterpriseProfitsTab } from './enterprise/EnterpriseProfitsTab';
import { EnterpriseLossesTab } from './enterprise/EnterpriseLossesTab';
import { EnterpriseDriversDashboard } from './enterprise/EnterpriseDriversDashboard';
import { B2BOrderModal } from './B2BOrderModal';
import { BflvSmartEtaTracker } from './BflvSmartEtaTracker';
import { EnterpriseBillingExportModal } from './enterprise/EnterpriseBillingExportModal';
import { StockAutoReplenishModal } from './enterprise/StockAutoReplenishModal';
import { SecuritySystemDashboardModal } from './SecuritySystemDashboardModal';
import { EventVendorManagerModal } from './events/EventVendorManagerModal';
import {
  Store,
  Crown,
  Plus,
  Package,
  Clock,
  CheckCircle,
  CheckCircle2,
  TrendingUp,
  DollarSign,
  AlertCircle,
  AlertTriangle,
  Edit2,
  Trash2,
  ToggleLeft,
  ToggleRight,
  Eye,
  ArrowRight,
  ArrowUpRight,
  Sparkles,
  Camera,
  Edit3,
  Building2,
  Sliders,
  FileText,
  Printer,
  Share2,
  Wallet,
  CreditCard,
  Download,
  BarChart3,
  Layers,
  Truck,
  Gift,
  Percent,
  ShoppingBag,
  Zap,
  Check,
  RotateCcw,
  Users,
  Star,
  MessageSquare,
  Reply,
  Award,
  Send,
  MapPin,
  Lock,
  ExternalLink,
  ShieldAlert,
  TrendingDown,
  ShieldCheck,
  Bot,
  X,
} from 'lucide-react';

export const EnterpriseSpaceScreen: React.FC = () => {
  const {
    enterprises,
    products,
    orders,
    addProduct,
    addEmptyCages,
    updateProduct,
    deleteProduct,
    advanceOrderStatus,
    updateEnterpriseStatus,
    updateEnterprise,
    navigateTo,
    selectedCountry,
    showToast,
    deliverySettings,
    setEnterpriseFreeDeliveryPolicy,
    getEffectiveFreeDeliveryThreshold,
    isEnterpriseFreeDeliveryEnabled,
    calculateAverageOrderValue,
    enterpriseReviews,
    respondToEnterpriseReview,
    currentUser,
  } = useApp();

  const fallbackEnterprise: Enterprise = {
    id: 'ent_touba',
    ownerId: currentUser?.id || 'usr_vendor_1',
    name: currentUser?.name ? `${currentUser.name} Commerce` : 'Boulangerie & Pâtisserie Touba',
    category: 'boulangerie',
    categoryLabel: 'Boulangerie & Pâtisserie',
    rating: 4.9,
    reviewCount: 48,
    deliveryTimeMin: '20-35 min',
    deliveryFee: 1000,
    freeDeliveryEnabled: true,
    customFreeDeliveryThreshold: 10000,
    isOpen: true,
    address: currentUser?.address || '14 Rue Félix Faure, Plateau',
    city: currentUser?.city || 'Dakar',
    district: currentUser?.district || 'Plateau',
    country: currentUser?.country || 'Sénégal',
    phone: currentUser?.phone || '+221 77 123 45 67',
    description: 'Boutique & Établissement partenaire certifié sur le réseau BFLV Livraison.',
    logo: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=200&auto=format&fit=crop&q=80',
    coverImage: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=800&auto=format&fit=crop&q=80',
    isVerified: true,
    productCount: 12,
    coordinates: { lat: 14.671, lng: -17.438 },
  };

  const myEnterpriseId =
    currentUser?.enterpriseId ||
    (currentUser?.role === 'entreprise'
      ? enterprises.find((e) => e.ownerId === currentUser.id || e.id === currentUser.enterpriseId)?.id
      : null);

  const [selectedEntId, setSelectedEntId] = useState<string>(myEnterpriseId || enterprises[0]?.id || 'ent_touba');

  // React to currentUser change (e.g. loginAsRole)
  React.useEffect(() => {
    if (myEnterpriseId && myEnterpriseId !== selectedEntId) {
      setSelectedEntId(myEnterpriseId);
    }
  }, [myEnterpriseId]);

  const currentEnterprise: Enterprise =
    enterprises.find((e) => e.id === selectedEntId) ||
    enterprises.find((e) => e.id === myEnterpriseId) ||
    enterprises[0] ||
    fallbackEnterprise;

  const enterpriseProducts = products.filter(
    (p) => p.enterpriseId === currentEnterprise.id
  );
  const enterpriseOrders = orders.filter(
    (o) => o.enterpriseId === currentEnterprise.id
  );

  const [activeTab, setActiveTab] = useState<
    | 'overview'
    | 'orders'
    | 'products'
    | 'consignes'
    | 'profits'
    | 'losses'
    | 'stock'
    | 'sales'
    | 'clients'
    | 'deliveries'
    | 'drivers_dashboard'
    | 'stats'
    | 'reviews'
    | 'topproducts'
    | 'finance'
    | 'delivery'
  >('overview');

  // Losses & Deductions State
  const [losses, setLosses] = useState<EnterpriseLossRecord[]>([
    {
      id: 'loss_1',
      enterpriseId: currentEnterprise.id,
      productName: enterpriseProducts[0]?.name || 'Pack Fraîcheur Maison',
      quantity: 2,
      unitCost: enterpriseProducts[0]?.costPrice || 2500,
      totalLossAmount: 2 * (enterpriseProducts[0]?.costPrice || 2500),
      reason: 'peremption',
      reasonLabel: '⏳ Date limite / Péremption',
      date: 'Aujourd\'hui 09:15',
      notes: 'Non écoulé lors du roulement de stock hebdomadaire.',
    },
    {
      id: 'loss_2',
      enterpriseId: currentEnterprise.id,
      productName: enterpriseProducts[1]?.name || 'Article Sélection Fragile',
      quantity: 1,
      unitCost: enterpriseProducts[1]?.costPrice || 3800,
      totalLossAmount: enterpriseProducts[1]?.costPrice || 3800,
      reason: 'casse_avarie',
      reasonLabel: '💥 Casse / Avarie transport',
      date: 'Hier 17:40',
      notes: 'Choc constaté lors du déchargement livreur.',
    },
  ]);

  // Merchant Safety & Preparation Guidelines
  const [instructions, setInstructions] = useState<EnterpriseInstructions>({
    packagingGuidelines: 'Tous les colis doivent être hermétiquement scellés avec ruban adhésif de sécurité et emballés dans un sac certifié BFLV.',
    fragileHandling: 'Manipuler avec une extrême précaution, maintenir à la verticale et éviter tout choc ou empilement excessif.',
    coldChainRequired: true,
    coldChainTemperature: 'Entre +2°C et +6°C en sac isotherme sécurisé',
    driverHandoverNotes: 'Exiger la confirmation d\'arrivée et vérification de la commande sur smartphone avant départ.',
    clientUnpackingAdvice: 'Vérifier l\'intégrité des scellés avant de communiquer le code PIN secret au livreur.',
    securityPinRequired: true,
    returnPolicyDays: 7,
  });

  const handleAddLoss = (newLoss: Omit<EnterpriseLossRecord, 'id'>) => {
    const lossRecord: EnterpriseLossRecord = {
      ...newLoss,
      id: `loss_${Date.now()}`,
    };
    setLosses((prev) => [lossRecord, ...prev]);
    showToast(`Déclaration de perte enregistrée : -${newLoss.totalLossAmount.toLocaleString()} ${currencySymbol}`);
  };

  const handleDeleteLoss = (id: string) => {
    setLosses((prev) => prev.filter((l) => l.id !== id));
    showToast('Ligne de perte supprimée du journal.');
  };

  const handleUpdateProductSafety = (productId: string, safetyNotes: string, sellerNotes: string) => {
    const p = products.find((x) => x.id === productId);
    if (p) {
      updateProduct({
        ...p,
        safetyInstructions: safetyNotes,
        sellerNotes: sellerNotes,
      });
      showToast(`Consignes de sécurité mises à jour pour « ${p.name} »`);
    }
  };

  const [stockFilter, setStockFilter] = useState<'all' | 'low' | 'out' | 'in_stock'>('all');
  const [showSecurityModal, setShowSecurityModal] = useState<boolean>(false);
  const [replyTextMap, setReplyTextMap] = useState<Record<string, string>>({});
  const [replyingReviewId, setReplyingReviewId] = useState<string | null>(null);

  // Delivery & AOV Management State
  const [deliveryPeriod, setDeliveryPeriod] = useState<'today' | '7days' | '30days' | 'month' | 'all'>('30days');
  const [simulatedCartAmount, setSimulatedCartAmount] = useState<number>(7500);
  const [storeDeliveryFee, setStoreDeliveryFee] = useState<number>(currentEnterprise.deliveryFee || 1000);
  const [storeFreeDeliveryActive, setStoreFreeDeliveryActive] = useState<boolean>(
    currentEnterprise.freeDeliveryEnabled ?? true
  );
  const [storeCustomThreshold, setStoreCustomThreshold] = useState<number>(
    currentEnterprise.customFreeDeliveryThreshold || deliverySettings.globalFreeDeliveryThreshold || 10000
  );
  const [useStoreCustomThreshold, setUseStoreCustomThreshold] = useState<boolean>(
    !!(currentEnterprise.customFreeDeliveryThreshold && currentEnterprise.customFreeDeliveryThreshold > 0)
  );

  // Sync state when currentEnterprise changes
  React.useEffect(() => {
    setStoreDeliveryFee(currentEnterprise.deliveryFee || 1000);
    setStoreFreeDeliveryActive(currentEnterprise.freeDeliveryEnabled ?? true);
    setStoreCustomThreshold(
      currentEnterprise.customFreeDeliveryThreshold || deliverySettings.globalFreeDeliveryThreshold || 10000
    );
    setUseStoreCustomThreshold(
      !!(currentEnterprise.customFreeDeliveryThreshold && currentEnterprise.customFreeDeliveryThreshold > 0)
    );
  }, [currentEnterprise.id, currentEnterprise.freeDeliveryEnabled, currentEnterprise.customFreeDeliveryThreshold, currentEnterprise.deliveryFee, deliverySettings.globalFreeDeliveryThreshold]);

  // Document modal state
  const [showB2BOrderModal, setShowB2BOrderModal] = useState(false);
  const [showBillingExportModal, setShowBillingExportModal] = useState(false);
  const [showStockAutoReplenishModal, setShowStockAutoReplenishModal] = useState(false);
  const [selectedOrderForDoc, setSelectedOrderForDoc] = useState<Order | null>(null);
  const [isInvoiceModalOpen, setIsInvoiceModalOpen] = useState(false);
  const [invoiceInitialTab, setInvoiceInitialTab] = useState<'invoice' | 'receipt'>('invoice');
  const [selectedOrderForShare, setSelectedOrderForShare] = useState<Order | null>(null);
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);

  // Enterprise edit & create modal state
  const [isEnterpriseEditModalOpen, setIsEnterpriseEditModalOpen] = useState(false);
  const [enterpriseToEdit, setEnterpriseToEdit] = useState<Enterprise | null>(null);
  const [isEventVendorModalOpen, setIsEventVendorModalOpen] = useState(false);

  // Product edit modal state
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  // AI Cage addition modal state (+10, +20, +30, +40)
  const [isAiCageModalOpen, setIsAiCageModalOpen] = useState(false);
  const [selectedCageQuantity, setSelectedCageQuantity] = useState(10);
  const [customCageQuantity, setCustomCageQuantity] = useState('');
  const [isCustomCageQty, setIsCustomCageQty] = useState(false);

  // Stock counts & alerts
  const emptyCages = enterpriseProducts.filter((p) => p.isEmptyCage || (!p.name && !p.image && p.price === 0));
  const filledProducts = enterpriseProducts.filter((p) => !p.isEmptyCage && (p.name || p.image || p.price > 0));
  const lowStockProducts = filledProducts.filter((p) => p.stock > 0 && p.stock <= 5);
  const outOfStockProducts = filledProducts.filter((p) => p.stock === 0);
  const inStockProducts = filledProducts.filter((p) => p.stock > 5);

  const currencySymbol = selectedCountry?.currencySymbol || 'FCFA';

  const handleConfirmAddCages = () => {
    const qty = isCustomCageQty ? parseInt(customCageQuantity, 10) : selectedCageQuantity;
    if (!qty || isNaN(qty) || qty <= 0) {
      showToast('Veuillez spécifier une quantité valide.');
      return;
    }
    addEmptyCages(currentEnterprise.id, qty);
    setIsAiCageModalOpen(false);
    setIsCustomCageQty(false);
    setCustomCageQuantity('');
  };

  const handleAdjustStock = (prod: Product, delta: number) => {
    const newStock = Math.max(0, prod.stock + delta);
    updateProduct({
      ...prod,
      stock: newStock,
      isAvailable: newStock > 0,
    });
    showToast(`Stock de « ${prod.name} » mis à jour : ${newStock} unités`);
  };

  const handleQuickRestock = (prod: Product, quantityToAdd: number) => {
    const newStock = prod.stock + quantityToAdd;
    updateProduct({
      ...prod,
      stock: newStock,
      isAvailable: true,
    });
    showToast(`✅ +${quantityToAdd} unités ajoutées à « ${prod.name} » (Total: ${newStock})`);
  };

  // New product modal state
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newProduct, setNewProduct] = useState({
    name: '',
    category: 'Alimentation & Frais',
    price: 2500,
    description: '',
    safetyInstructions: '',
    sellerNotes: '',
    stock: 25,
    image: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=600&auto=format&fit=crop&q=80',
  });

  const handleCreateProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProduct.name || !newProduct.price) {
      showToast('Veuillez remplir le nom et le prix du produit.');
      return;
    }

    addProduct({
      enterpriseId: currentEnterprise.id,
      name: newProduct.name,
      category: newProduct.category,
      price: Number(newProduct.price),
      description: newProduct.description || 'Produit authentique de qualité supérieure.',
      safetyInstructions:
        newProduct.safetyInstructions ||
        'Manipulation soigneuse, transport vertical et sécurisé. Remise en main propre.',
      sellerNotes: newProduct.sellerNotes || 'Vérifier l\'intégrité de l\'emballage à la réception.',
      image: newProduct.image,
      isAvailable: true,
      stock: Number(newProduct.stock) || 10,
    });

    setIsAddModalOpen(false);
    showToast('Produit ajouté avec succès à votre cage de vente !');
    setNewProduct({
      name: '',
      category: 'Alimentation & Frais',
      price: 2500,
      description: '',
      safetyInstructions: '',
      sellerNotes: '',
      stock: 25,
      image: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=600&auto=format&fit=crop&q=80',
    });
  };

  const totalRevenue = enterpriseOrders.reduce((sum, o) => sum + o.subtotal, 0);

  return (
    <div className="min-h-screen bg-slate-50/70 py-8 px-4 sm:px-6 pb-28">
      <div className="max-w-5xl mx-auto">
        {/* Pro Header Banner */}
        <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-orange-950 text-white rounded-3xl p-6 sm:p-8 shadow-xl mb-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-white p-1 shadow-md overflow-hidden flex-shrink-0">
              <img
                src={currentEnterprise.logo}
                alt={currentEnterprise.name}
                className="w-full h-full object-cover rounded-xl"
              />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-orange-500/20 text-orange-400 text-xs font-bold border border-orange-500/30">
                  <Store className="w-3 h-3" />
                  <span>Espace Partenaire Pro</span>
                </span>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-bold border border-emerald-500/30">
                  <Sparkles className="w-3 h-3 text-amber-300" />
                  <span>Licence IA Active</span>
                </span>
              </div>
              <div className="flex items-center gap-2 mt-1">
                <select
                  value={currentEnterprise.id}
                  onChange={(e) => setSelectedEntId(e.target.value)}
                  className="bg-white/10 text-white border border-white/20 rounded-xl px-3 py-1.5 text-xs font-bold focus:outline-hidden focus:ring-2 focus:ring-orange-400"
                >
                  {enterprises.map((ent) => (
                    <option key={ent.id} value={ent.id} className="bg-slate-900 text-white">
                      {ent.name} ({ent.city})
                    </option>
                  ))}
                </select>
              </div>
              <p className="text-xs text-slate-300 mt-1">
                {currentEnterprise.categoryLabel} • {currentEnterprise.district} ({currentEnterprise.city})
              </p>
            </div>
          </div>

          {/* Action buttons & Toggle */}
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              onClick={() => {
                setEnterpriseToEdit(currentEnterprise);
                setIsEnterpriseEditModalOpen(true);
              }}
              className="bg-white/15 hover:bg-white/25 text-white border border-white/20 px-3 py-2 rounded-2xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-2xs"
            >
              <Edit3 className="w-3.5 h-3.5 text-amber-300" />
              <span>Modifier cette Entreprise</span>
            </button>

            <button
              onClick={() => {
                setEnterpriseToEdit(null);
                setIsEnterpriseEditModalOpen(true);
              }}
              className="bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white px-3.5 py-2 rounded-2xl text-xs font-black transition-all shadow-md flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>+ Enregistrer une Entreprise</span>
            </button>

            {/* BFLV Événementiel Supplier Management Trigger */}
            <button
              onClick={() => setIsEventVendorModalOpen(true)}
              className="bg-gradient-to-r from-amber-500 via-orange-500 to-yellow-500 hover:from-amber-600 hover:to-orange-600 text-slate-950 px-3.5 py-2 rounded-2xl text-xs font-black transition-all shadow-md flex items-center gap-1.5 cursor-pointer ring-2 ring-yellow-400/50 active:scale-95"
              title="Gérer les prestations et devis BFLV Événementiel (Traiteurs, Décorateurs, Loueurs)"
            >
              <Crown className="w-3.5 h-3.5 text-slate-950" />
              <span>👑 Gérer BFLV Événementiel</span>
            </button>

            <button
              onClick={() => setShowBillingExportModal(true)}
              className="bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white shadow-md border border-emerald-400/30 px-3.5 py-2 rounded-2xl text-xs font-black transition-all flex items-center gap-1.5 cursor-pointer active:scale-95"
              title="Exporter les écritures comptables et générer des factures fiscales"
            >
              <DollarSign className="w-3.5 h-3.5 text-emerald-200" />
              <span>📋 Factures & Export Fiscal</span>
            </button>

            <button
              onClick={() => setShowStockAutoReplenishModal(true)}
              className="bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white shadow-md border border-amber-400/30 px-3.5 py-2 rounded-2xl text-xs font-black transition-all flex items-center gap-1.5 cursor-pointer active:scale-95"
              title="Réapprovisionnement automatique des stocks sous le seuil critique"
            >
              <Package className="w-3.5 h-3.5 text-amber-200" />
              <span>⚡ Réappro Stock B2B</span>
            </button>

            <button
              onClick={() => setShowB2BOrderModal(true)}
              className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white shadow-md border border-blue-400/30 px-3.5 py-2 rounded-2xl text-xs font-black transition-all flex items-center gap-1.5 cursor-pointer active:scale-95"
              title="Passer une commande inter-entreprises B2B avec estimation ETA"
            >
              <Truck className="w-3.5 h-3.5 text-blue-200" />
              <span>📦 Approvisionnement B2B & Fret</span>
            </button>

            <button
              onClick={() => navigateTo('driver_marketplace')}
              className="bg-amber-400 hover:bg-amber-300 text-slate-950 px-3.5 py-2 rounded-2xl text-xs font-black transition-all flex items-center gap-1.5 cursor-pointer shadow-md"
            >
              <span>🛵 Recruter Livreurs (5300 F)</span>
            </button>

            <button
              onClick={() => setShowSecurityModal(true)}
              className="bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-400/40 px-3.5 py-2 rounded-2xl text-xs font-black transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              <span>🛡️ Sécurité 100%</span>
            </button>

            <button
              onClick={() => navigateTo('enterprise_license_view')}
              className="bg-white/15 hover:bg-white/25 text-amber-200 border border-amber-300/30 px-3.5 py-2 rounded-2xl text-xs font-bold transition-all flex items-center gap-1.5"
            >
              <span>📜 Voir Certificat Officiel</span>
            </button>

            {/* Toggle Open/Closed */}
            <div className="flex items-center gap-2 bg-white/10 backdrop-blur-md px-3 py-1.5 rounded-2xl border border-white/15">
              <button
                onClick={() =>
                  updateEnterpriseStatus(
                    currentEnterprise.id,
                    !currentEnterprise.isOpen
                  )
                }
                className={`flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-black transition-all ${
                  currentEnterprise.isOpen
                    ? 'bg-emerald-500 text-white shadow-xs'
                    : 'bg-slate-700 text-slate-300'
                }`}
              >
                {currentEnterprise.isOpen ? (
                  <>
                    <CheckCircle className="w-3.5 h-3.5" />
                    <span>OUVERT</span>
                  </>
                ) : (
                  <span>FERMÉ</span>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Low-Stock Alert Warning Banner if any item is low or out */}
        {(lowStockProducts.length > 0 || outOfStockProducts.length > 0) && (
          <div className="mb-6 p-4 rounded-2xl bg-gradient-to-r from-amber-500/15 via-orange-500/10 to-red-500/15 border border-amber-300/80 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 animate-in fade-in">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-500 text-white flex items-center justify-center font-bold flex-shrink-0 shadow-xs">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-extrabold text-xs sm:text-sm text-slate-900 flex items-center gap-2">
                  <span>Alerte Stock Marchand BFLV</span>
                  {outOfStockProducts.length > 0 && (
                    <span className="bg-red-600 text-white text-[10px] font-black px-2 py-0.5 rounded-full">
                      {outOfStockProducts.length} en rupture
                    </span>
                  )}
                  {lowStockProducts.length > 0 && (
                    <span className="bg-amber-500 text-white text-[10px] font-black px-2 py-0.5 rounded-full">
                      {lowStockProducts.length} stock critique (&le; 5)
                    </span>
                  )}
                </h3>
                <p className="text-xs text-slate-600 mt-0.5">
                  Des articles nécessitent un réapprovisionnement immédiat pour éviter des pertes de commandes.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setActiveTab('products');
                setStockFilter('low');
              }}
              className="px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-black shadow-xs flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <span>Voir & Réapprovisionner ➔</span>
            </button>
          </div>
        )}

        {/* Quick KPI Stat Cards */}
        {(() => {
          const totalUnitsSold = enterpriseOrders.reduce(
            (sum, o) => sum + o.items.reduce((s, i) => s + i.quantity, 0),
            0
          );
          const totalLossAmount = losses.reduce((sum, l) => sum + l.totalLossAmount, 0);
          const totalCostOfGoods = enterpriseOrders.reduce((sum, o) => {
            return (
              sum +
              o.items.reduce((itemSum, item) => {
                const prod = enterpriseProducts.find((p) => p.name === item.name || p.id === (item as any).productId);
                const cost = prod?.costPrice || Math.round(item.price * 0.62);
                return itemSum + cost * item.quantity;
              }, 0)
            );
          }, 0);
          const netProfit = Math.max(0, totalRevenue - totalCostOfGoods - Math.round(totalRevenue * 0.05) - totalLossAmount);

          return (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mb-6">
              <div
                onClick={() => setActiveTab('sales')}
                className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs cursor-pointer hover:border-orange-300 transition-all"
              >
                <span className="text-[11px] font-bold text-slate-400 uppercase">
                  🛍️ Ventes Totales
                </span>
                <div className="text-xl font-black text-slate-900 mt-1">
                  {totalUnitsSold} <span className="text-xs font-normal text-slate-500">unités</span>
                </div>
                <span className="text-[10px] text-orange-600 font-bold">
                  {totalRevenue.toLocaleString()} {currencySymbol} CA
                </span>
              </div>

              <div
                onClick={() => setActiveTab('profits')}
                className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs cursor-pointer hover:border-emerald-300 transition-all"
              >
                <span className="text-[11px] font-bold text-slate-400 uppercase">
                  💰 Profits & Bénéfices
                </span>
                <div className="text-xl font-black text-emerald-600 mt-1">
                  +{netProfit.toLocaleString()} <span className="text-xs">{currencySymbol}</span>
                </div>
                <span className="text-[10px] text-emerald-700 font-semibold">
                  Marge nette calculée
                </span>
              </div>

              <div
                onClick={() => setActiveTab('losses')}
                className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs cursor-pointer hover:border-rose-300 transition-all"
              >
                <span className="text-[11px] font-bold text-slate-400 uppercase">
                  📉 Pertes Déclarées
                </span>
                <div className="text-xl font-black text-rose-600 mt-1">
                  -{totalLossAmount.toLocaleString()} <span className="text-xs">{currencySymbol}</span>
                </div>
                <span className="text-[10px] text-slate-400">
                  {losses.length} motif(s) d'avarie
                </span>
              </div>

              <div
                onClick={() => setActiveTab('consignes')}
                className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs cursor-pointer hover:border-indigo-300 transition-all"
              >
                <span className="text-[11px] font-bold text-slate-400 uppercase">
                  🛡️ Consignes Sécurité
                </span>
                <div className="text-base font-black text-indigo-900 mt-1">
                  {instructions.securityPinRequired ? 'PIN Exigé' : 'Standard'}
                </div>
                <span className="text-[10px] text-indigo-600 font-semibold">
                  {instructions.coldChainRequired ? 'Froid + Scellé' : 'Scellé certifié'}
                </span>
              </div>

              <div
                onClick={() => setActiveTab('products')}
                className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs cursor-pointer hover:border-orange-300 transition-all"
              >
                <span className="text-[11px] font-bold text-slate-400 uppercase">
                  📦 Catalogue Articles
                </span>
                <div className="text-xl font-black text-slate-900 mt-1">
                  {enterpriseProducts.length}
                </div>
                <span className="text-[10px] text-emerald-600 font-semibold">
                  {inStockProducts.length} en stock
                </span>
              </div>

              {/* Direct Card to Livreurs Fleet Dashboard */}
              <div
                id="kpi-card-drivers-dashboard"
                onClick={() => setActiveTab('drivers_dashboard')}
                className="bg-gradient-to-br from-emerald-50 to-teal-50/80 p-4 rounded-2xl border border-emerald-300 shadow-xs cursor-pointer hover:border-emerald-500 hover:shadow-md transition-all group"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-black text-emerald-800 uppercase flex items-center gap-1">
                    <Users className="w-3.5 h-3.5 text-emerald-600" />
                    Équipe Livreurs
                  </span>
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
                </div>
                <div className="text-base font-black text-slate-900 mt-1 flex items-center justify-between">
                  <span>Tableau Livreurs</span>
                  <ArrowRight className="w-4 h-4 text-emerald-600 group-hover:translate-x-1 transition-transform" />
                </div>
                <span className="text-[10px] text-emerald-700 font-black flex items-center gap-1">
                  🟢 12 en service • 5 hors service
                </span>
              </div>
            </div>
          );
        })()}

        {/* Navigation Tabs - Full Professional Sections */}
        <div className="flex items-center gap-1.5 border-b border-slate-200 mb-6 pb-2 overflow-x-auto scrollbar-none">
          <button
            onClick={() => setActiveTab('overview')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'overview'
                ? 'bg-gradient-to-r from-orange-600 to-amber-600 text-white shadow-xs'
                : 'text-slate-700 bg-orange-50/60 hover:bg-orange-100/80 border border-orange-200'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            <span>📊 [ TBL de bord entreprise ]</span>
          </button>

          <button
            onClick={() => setActiveTab('orders')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'orders'
                ? 'bg-orange-600 text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>Commandes ({enterpriseOrders.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('products')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'products'
                ? 'bg-orange-600 text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Package className="w-3.5 h-3.5" />
            <span>Produits & Prix ({enterpriseProducts.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('consignes')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'consignes'
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200'
            }`}
          >
            <ShieldAlert className="w-3.5 h-3.5" />
            <span>🛡️ Consignes & Sécurité</span>
          </button>

          <button
            onClick={() => setActiveTab('profits')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'profits'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200'
            }`}
          >
            <DollarSign className="w-3.5 h-3.5" />
            <span>💰 Profits & Marges</span>
          </button>

          <button
            onClick={() => setActiveTab('losses')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'losses'
                ? 'bg-rose-600 text-white shadow-xs'
                : 'text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200'
            }`}
          >
            <TrendingDown className="w-3.5 h-3.5" />
            <span>📉 Pertes & Avaries ({losses.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('stock')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'stock'
                ? 'bg-orange-600 text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Stock & Ruptures</span>
            {lowStockProducts.length + outOfStockProducts.length > 0 && (
              <span className="bg-amber-500 text-white text-[10px] font-black px-1.5 py-0.2 rounded-full">
                {lowStockProducts.length + outOfStockProducts.length}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('sales')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'sales'
                ? 'bg-orange-600 text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <TrendingUp className="w-3.5 h-3.5" />
            <span>Ventes</span>
          </button>

          <button
            onClick={() => setActiveTab('clients')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'clients'
                ? 'bg-orange-600 text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>Clients</span>
          </button>

          <button
            onClick={() => setActiveTab('deliveries')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'deliveries'
                ? 'bg-orange-600 text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Truck className="w-3.5 h-3.5" />
            <span>Livraisons</span>
          </button>

          <button
            id="tab-btn-drivers-dashboard"
            onClick={() => setActiveTab('drivers_dashboard')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'drivers_dashboard'
                ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-xs'
                : 'text-emerald-700 bg-emerald-50/80 hover:bg-emerald-100/80 border border-emerald-200'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>🛵 Tableau de bord Livreurs</span>
            <span className="bg-emerald-500 text-white text-[9px] font-black px-1.5 py-0.2 rounded-full">
              PRO
            </span>
          </button>

          <button
            onClick={() => setActiveTab('stats')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'stats'
                ? 'bg-orange-600 text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <BarChart3 className="w-3.5 h-3.5" />
            <span>Statistiques</span>
          </button>

          <button
            onClick={() => setActiveTab('reviews')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'reviews'
                ? 'bg-orange-600 text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Star className="w-3.5 h-3.5 text-amber-500" />
            <span>Évaluations & Avis ({enterpriseReviews.filter((r) => r.enterpriseId === currentEnterprise.id).length})</span>
          </button>

          <button
            onClick={() => setActiveTab('topproducts')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'topproducts'
                ? 'bg-orange-600 text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Award className="w-3.5 h-3.5" />
            <span>Top Produits</span>
          </button>

          <button
            onClick={() => setActiveTab('finance')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'finance'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Wallet className="w-3.5 h-3.5" />
            <span>Finances Wave</span>
          </button>

          <button
            onClick={() => setActiveTab('delivery')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'delivery'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200'
            }`}
          >
            <Gift className="w-3.5 h-3.5" />
            <span>Livraison Offerte</span>
          </button>
        </div>

        {/* Tab 0: Overview Master Dashboard */}
        {activeTab === 'overview' && (
          <EnterpriseOverviewTab
            enterprise={currentEnterprise}
            orders={enterpriseOrders}
            products={enterpriseProducts}
            losses={losses}
            instructions={instructions}
            currencySymbol={currencySymbol}
            onNavigateTab={setActiveTab}
            onQuickRestock={handleQuickRestock}
          />
        )}

        {/* Tab: Consignes & Instructions */}
        {activeTab === 'consignes' && (
          <EnterpriseConsignesTab
            enterprise={currentEnterprise}
            products={enterpriseProducts}
            instructions={instructions}
            onUpdateInstructions={(newInst) => {
              setInstructions(newInst);
              showToast('Consignes d\'établissement enregistrées avec succès !');
            }}
            onUpdateProductSafety={handleUpdateProductSafety}
          />
        )}

        {/* Tab: Profits & Margins */}
        {activeTab === 'profits' && (
          <EnterpriseProfitsTab
            orders={enterpriseOrders}
            products={enterpriseProducts}
            currencySymbol={currencySymbol}
            totalLossesAmount={losses.reduce((s, l) => s + l.totalLossAmount, 0)}
          />
        )}

        {/* Tab: Losses & Deductions */}
        {activeTab === 'losses' && (
          <EnterpriseLossesTab
            losses={losses}
            products={enterpriseProducts}
            currencySymbol={currencySymbol}
            onAddLoss={handleAddLoss}
            onDeleteLoss={handleDeleteLoss}
          />
        )}

        {/* Tab 1: Orders Management */}
        {activeTab === 'orders' && (
          <div className="space-y-4">
            {enterpriseOrders.length === 0 ? (
              <div className="bg-white p-12 rounded-3xl text-center border border-slate-200">
                <Package className="w-12 h-12 text-slate-300 mx-auto mb-2" />
                <p className="text-sm font-bold text-slate-700">
                  Aucune commande en attente pour le moment.
                </p>
                <p className="text-xs text-slate-400">
                  Les nouvelles commandes des clients apparaîtront ici automatiquement.
                </p>
              </div>
            ) : (
              enterpriseOrders.map((order) => (
                <div
                  key={order.id}
                  className="bg-white rounded-2xl border border-slate-200/90 shadow-xs p-5 hover:border-orange-200 transition-all space-y-4"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold text-orange-600 bg-orange-50 px-2 py-0.5 rounded-md">
                          #{order.orderNumber}
                        </span>
                        <h3 className="font-extrabold text-sm text-slate-900">
                          Client : {order.deliveryAddress.recipientName}
                        </h3>
                        <span className="text-xs text-slate-400">
                          ({order.deliveryAddress.phone})
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 mt-1">
                        Adresse : {order.deliveryAddress.street}, {order.deliveryAddress.district}
                      </p>

                      {/* Gift / Recipient & Scheduled Timing Badges */}
                      {(order.isGiftOrForOther || order.isScheduled) && (
                        <div className="flex flex-wrap items-center gap-2 mt-2">
                          {order.isGiftOrForOther && order.recipientInfo && (
                            <span className="inline-flex items-center gap-1 text-[11px] font-black bg-rose-50 border border-rose-200 text-rose-700 px-2.5 py-0.5 rounded-lg">
                              <Gift className="w-3.5 h-3.5 text-rose-500" />
                              <span>Cadeau pour : {order.recipientInfo.name} ({order.recipientInfo.relationship || 'Proche'})</span>
                              {order.recipientInfo.hidePriceOnDeliveryNote && <span className="text-[10px] text-rose-500">(Prix masqué)</span>}
                            </span>
                          )}

                          {order.isScheduled && order.scheduledTiming && (
                            <span className="inline-flex items-center gap-1 text-[11px] font-black bg-indigo-50 border border-indigo-200 text-indigo-700 px-2.5 py-0.5 rounded-lg">
                              <span>📅 Planifié : {order.scheduledTiming.displayLabel}</span>
                              <span className="text-[10px] px-1 rounded bg-indigo-200/70 text-indigo-900 font-bold">{order.scheduledTiming.occasion || 'Programmé'}</span>
                            </span>
                          )}
                        </div>
                      )}
                    </div>

                    <div className="text-right">
                      <div className="text-sm font-black text-slate-900">
                        {order.total.toLocaleString()} {currencySymbol}
                      </div>
                      <span className="text-[11px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">
                        {order.paymentMethod.toUpperCase()} • Séquestre Garanti
                      </span>
                    </div>
                  </div>

                  {/* Order items */}
                  <div className="text-xs space-y-1 text-slate-700">
                    {order.items.map((item, idx) => (
                      <div key={idx} className="flex justify-between">
                        <span>
                          <strong>x{item.quantity}</strong> {item.name}
                        </span>
                        <span className="font-mono font-bold text-slate-900">
                          {(item.price * item.quantity).toLocaleString()} {currencySymbol}
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* Pro Document Buttons & Status Progress */}
                  <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2.5">
                    {/* Official Document Buttons */}
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedOrderForDoc(order);
                          setInvoiceInitialTab('invoice');
                          setIsInvoiceModalOpen(true);
                        }}
                        className="px-3 py-1.5 rounded-xl bg-orange-50 hover:bg-orange-100 text-orange-800 border border-orange-200 text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-all active:scale-98"
                      >
                        <FileText className="w-3.5 h-3.5 text-orange-600" />
                        <span>Facture Fiscale</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setSelectedOrderForDoc(order);
                          setInvoiceInitialTab('receipt');
                          setIsInvoiceModalOpen(true);
                        }}
                        className="px-3 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-all active:scale-98"
                      >
                        <Printer className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Bon de Livraison</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setSelectedOrderForShare(order);
                          setIsShareModalOpen(true);
                        }}
                        className="p-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer transition-colors"
                        title="Partager le suivi GPS"
                      >
                        <Share2 className="w-4 h-4 text-slate-600" />
                      </button>
                    </div>

                    {/* Status Management & BFLV Dispatch Info */}
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-bold text-slate-500">
                        Statut : <span className="text-orange-600 uppercase font-black">{order.status.replace(/_/g, ' ')}</span>
                      </span>

                      {order.driverName && (
                        <span className="text-[11px] font-bold text-indigo-700 bg-indigo-50 border border-indigo-200 px-2 py-0.5 rounded-full flex items-center gap-1">
                          <span>🛵 {order.driverName}</span>
                          {order.assignedVehicleCode && <span className="font-mono font-bold">({order.assignedVehicleCode})</span>}
                        </span>
                      )}

                      {order.status === 'recue' && (
                        <button
                          onClick={() => advanceOrderStatus(order.id, 'preparee')}
                          className="px-3 py-1.5 bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold rounded-xl transition-all cursor-pointer shadow-xs"
                        >
                          👨‍🍳 1. Marquer En préparation
                        </button>
                      )}
                      {order.status === 'preparee' && (
                        <button
                          onClick={() => advanceOrderStatus(order.id, 'prete')}
                          className="px-3.5 py-1.5 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white text-xs font-black rounded-xl transition-all cursor-pointer shadow-md flex items-center gap-1.5 active:scale-98"
                        >
                          <Zap className="w-3.5 h-3.5 text-amber-300" />
                          <span>2. Commande Prête • Déclencher Dispatch BFLV</span>
                        </button>
                      )}
                      {order.status === 'prete' && (
                        <span className="text-xs font-black text-amber-700 bg-amber-100 px-3 py-1 rounded-xl animate-pulse">
                          ⚡ Recherche & Attribution Livreur BFLV...
                        </span>
                      )}
                      {order.status === 'attribuee' && (
                        <span className="text-xs font-black text-indigo-700 bg-indigo-100 px-3 py-1 rounded-xl">
                          ✓ Livreur BFLV attribué • En attente de départ
                        </span>
                      )}
                      {order.status === 'en_route_recuperation' && (
                        <span className="text-xs font-black text-blue-700 bg-blue-100 px-3 py-1 rounded-xl">
                          🛵 Livreur BFLV en route vers votre magasin
                        </span>
                      )}
                      {order.status === 'arrive_recuperation' && (
                        <button
                          onClick={() => advanceOrderStatus(order.id, 'recuperee')}
                          className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black rounded-xl transition-all cursor-pointer shadow-md"
                        >
                          📦 Valider Remise du Colis au Livreur
                        </button>
                      )}
                      {order.status === 'recuperee' && (
                        <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-xl">
                          ✓ Colis récupéré par {order.driverName || 'le livreur'}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* Tab 2: Products & Stock Inventory Management */}
        {activeTab === 'products' && (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-xs">
              <div>
                <h2 className="text-base font-extrabold text-slate-900">
                  Gestion des Stocks & Catalogue de Vente
                </h2>
                <p className="text-xs text-slate-500">
                  Modifiez les niveaux de stock en 1 clic pour éviter les ruptures, ajoutez des cages blanches et configurez vos prix.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => navigateTo('enterprise_add_products')}
                  className="flex items-center gap-1.5 px-3.5 py-2 bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-500 hover:to-amber-500 text-white rounded-xl text-xs font-black shadow-sm transition-all cursor-pointer border border-amber-400/30"
                >
                  <Sparkles className="w-4 h-4 text-amber-300 animate-pulse" />
                  <span>Ajouter vos produits d'entreprise &gt;</span>
                </button>

                <button
                  type="button"
                  onClick={() => setIsAiCageModalOpen(true)}
                  className="flex items-center gap-1.5 px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-amber-300 rounded-xl text-xs font-black shadow-xs transition-all cursor-pointer border border-amber-400/30"
                >
                  <Plus className="w-4 h-4" />
                  <span>➕ de cages</span>
                </button>

                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(true)}
                  className="flex items-center gap-1.5 px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition-all cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Ajout rapide</span>
                </button>
              </div>
            </div>

            {/* Stock Category Filter Pills */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setStockFilter('all')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  stockFilter === 'all'
                    ? 'bg-slate-900 text-white'
                    : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
                }`}
              >
                Tous les articles ({enterpriseProducts.length})
              </button>

              <button
                type="button"
                onClick={() => setStockFilter('empty' as any)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                  stockFilter === ('empty' as any)
                    ? 'bg-amber-600 text-white'
                    : 'bg-amber-50 border border-amber-200 text-amber-900 hover:bg-amber-100'
                }`}
              >
                <span>⚪ Cages Blanches Vides ({emptyCages.length})</span>
              </button>

              <button
                type="button"
                onClick={() => setStockFilter('low')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                  stockFilter === 'low'
                    ? 'bg-amber-500 text-white'
                    : 'bg-amber-50 border border-amber-200 text-amber-900 hover:bg-amber-100'
                }`}
              >
                <AlertTriangle className="w-3.5 h-3.5" />
                <span>Stock Faible &le; 5 ({lowStockProducts.length})</span>
              </button>

              <button
                type="button"
                onClick={() => setStockFilter('out')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                  stockFilter === 'out'
                    ? 'bg-red-600 text-white'
                    : 'bg-red-50 border border-red-200 text-red-900 hover:bg-red-100'
                }`}
              >
                <span>🔴 En Rupture ({outOfStockProducts.length})</span>
              </button>

              <button
                type="button"
                onClick={() => setStockFilter('in_stock')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  stockFilter === 'in_stock'
                    ? 'bg-emerald-600 text-white'
                    : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
                }`}
              >
                <span>En Stock ({inStockProducts.length})</span>
              </button>
            </div>

            {/* Products Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {enterpriseProducts
                .filter((prod) => {
                  const isEmpty = prod.isEmptyCage || (!prod.name && !prod.image && prod.price === 0);
                  if (stockFilter === ('empty' as any)) return isEmpty;
                  if (stockFilter === 'low') return !isEmpty && prod.stock > 0 && prod.stock <= 5;
                  if (stockFilter === 'out') return !isEmpty && prod.stock === 0;
                  if (stockFilter === 'in_stock') return !isEmpty && prod.stock > 5;
                  return true;
                })
                .map((prod, idx) => {
                  const isEmpty = prod.isEmptyCage || (!prod.name && !prod.image && prod.price === 0);
                  const isOutOfStock = !isEmpty && prod.stock === 0;
                  const isLowStock = !isEmpty && prod.stock > 0 && prod.stock <= 5;
                  const cageIndex = prod.cageNumber || idx + 1;

                  if (isEmpty) {
                    return (
                      <div
                        key={prod.id}
                        className="bg-white rounded-2xl border-2 border-dashed border-slate-300 hover:border-orange-500 hover:shadow-md transition-all p-5 flex flex-col justify-between min-h-[280px] group"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-black text-slate-700 bg-slate-100 px-2.5 py-1 rounded-lg border border-slate-200 font-mono">
                            Cage #{cageIndex}
                          </span>
                          <span className="text-[10px] font-bold text-amber-700 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full">
                            ⚪ Emplacement Libre
                          </span>
                        </div>

                        <div className="my-auto py-6 text-center space-y-2">
                          <div className="w-12 h-12 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-center mx-auto text-slate-400 group-hover:text-orange-600 group-hover:bg-orange-50 transition-colors">
                            <Camera className="w-6 h-6" />
                          </div>
                          <div className="text-xs font-black text-slate-800">
                            Cage d'Inventaire Blanche
                          </div>
                          <p className="text-[11px] text-slate-400 max-w-[180px] mx-auto">
                            Prête pour votre propre photo, tarif et consignes.
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => {
                            setEditingProduct(prod);
                            setIsEditModalOpen(true);
                          }}
                          className="w-full py-2.5 px-3 bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-500 hover:to-amber-500 text-white rounded-xl text-xs font-black shadow-md flex items-center justify-center gap-1.5 transition-all active:scale-95 cursor-pointer"
                        >
                          <Plus className="w-4 h-4" />
                          <span>Mettre mon produit</span>
                        </button>
                      </div>
                    );
                  }

                  return (
                    <div
                      key={prod.id}
                      className={`bg-white rounded-2xl border overflow-hidden shadow-xs flex flex-col justify-between group transition-all ${
                        isOutOfStock
                          ? 'border-red-300 ring-2 ring-red-100'
                          : isLowStock
                          ? 'border-amber-300 ring-2 ring-amber-100'
                          : 'border-slate-200'
                      }`}
                    >
                      <div>
                        <div className="relative h-40 w-full bg-slate-100 overflow-hidden">
                          <img
                            src={prod.image}
                            alt={prod.name}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                          />

                          {/* Stock Badge Overlay */}
                          <div className="absolute top-2 left-2 flex flex-col gap-1">
                            <span className="text-[9px] font-black text-white bg-black/75 px-2 py-0.5 rounded-md font-mono">
                              Cage #{cageIndex}
                            </span>
                            {isOutOfStock ? (
                              <span className="bg-red-600 text-white text-[10px] font-black px-2 py-0.5 rounded-full shadow-md uppercase">
                                🔴 Rupture (0)
                              </span>
                            ) : isLowStock ? (
                              <span className="bg-amber-500 text-white text-[10px] font-black px-2 py-0.5 rounded-full shadow-md uppercase flex items-center gap-1">
                                <AlertTriangle className="w-3 h-3" />
                                <span>Faible ({prod.stock})</span>
                              </span>
                            ) : (
                              <span className="bg-emerald-600 text-white text-[10px] font-black px-2 py-0.5 rounded-full shadow-md uppercase">
                                En Stock ({prod.stock})
                              </span>
                            )}
                          </div>

                          <button
                            type="button"
                            onClick={() => {
                              setEditingProduct(prod);
                              setIsEditModalOpen(true);
                            }}
                            className="absolute bottom-2 right-2 bg-black/75 hover:bg-orange-600 text-white px-2.5 py-1 rounded-lg text-[10px] font-black shadow-md flex items-center gap-1 backdrop-blur-xs transition-all cursor-pointer"
                          >
                            <Camera className="w-3 h-3 text-amber-300" />
                            <span>Photo / Modifier</span>
                          </button>
                        </div>

                        <div className="p-4">
                          <span className="text-[10px] font-bold text-orange-600 uppercase">
                            {prod.category}
                          </span>
                          <h3 className="font-bold text-sm text-slate-900 mt-0.5">
                            {prod.name}
                          </h3>
                          <p className="text-xs text-slate-500 line-clamp-2 mt-1">
                            {prod.description}
                          </p>
                          <div className="mt-2 text-sm font-black text-slate-900">
                            {prod.price.toLocaleString()} {currencySymbol}
                          </div>

                          {prod.safetyInstructions && (
                            <div className="mt-2 p-2 rounded-lg bg-indigo-50 border border-indigo-100 text-[10px] text-indigo-900">
                              <span className="font-bold">Consigne : </span>
                              <span>{prod.safetyInstructions}</span>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Stock Stepper & Quick Reload Controls */}
                      <div className="p-3 bg-slate-50 border-t border-slate-100 space-y-2">
                        {/* Stepper */}
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-bold text-slate-600">
                            Cage Stock : <strong className="text-slate-900">{prod.stock} unités</strong>
                          </span>

                          <div className="flex items-center gap-1 bg-white border border-slate-200 rounded-xl p-0.5">
                            <button
                              type="button"
                              onClick={() => handleAdjustStock(prod, -1)}
                              disabled={prod.stock === 0}
                              className="w-6 h-6 rounded-lg bg-slate-100 hover:bg-slate-200 disabled:opacity-30 text-slate-800 font-black text-xs flex items-center justify-center cursor-pointer"
                              title="Diminuer stock (-1)"
                            >
                              -
                            </button>
                            <span className="w-8 text-center text-xs font-black text-slate-900 font-mono">
                              {prod.stock}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleAdjustStock(prod, 1)}
                              className="w-6 h-6 rounded-lg bg-orange-100 hover:bg-orange-200 text-orange-900 font-black text-xs flex items-center justify-center cursor-pointer"
                              title="Augmenter stock (+1)"
                            >
                              +
                            </button>
                          </div>
                        </div>

                        {/* Quick Restock Buttons */}
                        <div className="flex items-center justify-between gap-1 pt-1 border-t border-slate-200/60">
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => handleQuickRestock(prod, 10)}
                              className="px-2 py-0.5 rounded-md bg-white hover:bg-emerald-50 text-emerald-800 border border-emerald-200 text-[10px] font-bold cursor-pointer transition-colors"
                            >
                              +10
                            </button>
                            <button
                              type="button"
                              onClick={() => handleQuickRestock(prod, 50)}
                              className="px-2 py-0.5 rounded-md bg-white hover:bg-emerald-50 text-emerald-800 border border-emerald-200 text-[10px] font-bold cursor-pointer transition-colors"
                            >
                              +50
                            </button>
                          </div>

                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingProduct(prod);
                                setIsEditModalOpen(true);
                              }}
                              className="px-2 py-1 bg-white hover:bg-orange-50 text-orange-600 border border-orange-200 rounded-lg text-xs font-bold flex items-center gap-1 cursor-pointer transition-colors"
                            >
                              <Edit3 className="w-3 h-3" />
                              <span>Éditer</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => {
                                if (confirm(`Supprimer le produit « ${prod.name} » du catalogue ?`)) {
                                  deleteProduct(prod.id);
                                }
                              }}
                              className="p-1 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                              title="Supprimer ce produit"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
            </div>
          </div>
        )}

        {/* Tab 3: Financial Dashboard & Wave Payouts */}
        {activeTab === 'finance' && (
          <div className="space-y-6">
            {/* Financial Summary Banner */}
            <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-emerald-950 text-white rounded-3xl p-6 sm:p-8 shadow-xl border border-slate-700">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b border-white/10">
                <div>
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-bold border border-emerald-500/30 mb-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Compte Marchand Certifié Wave & Bancaire</span>
                  </div>
                  <h2 className="text-xl sm:text-2xl font-black text-white">
                    Relevé & Versements en Direct
                  </h2>
                  <p className="text-xs text-slate-300 mt-1">
                    Numéro de versement Wave relié : <strong className="text-amber-300 font-mono">{currentEnterprise.payoutDetails?.accountNumber || '+221 77 123 45 67'}</strong> ({currentEnterprise.payoutDetails?.accountName || currentEnterprise.name})
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      showToast(`Demande de virement immédiat de ${(totalRevenue * 0.95).toLocaleString()} ${currencySymbol} envoyée sur votre compte Wave !`);
                    }}
                    className="px-4 py-2.5 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white font-black text-xs shadow-lg shadow-emerald-500/20 flex items-center gap-1.5 cursor-pointer active:scale-98"
                  >
                    <Wallet className="w-4 h-4 text-amber-300" />
                    <span>Demander Virement Wave Immédiat</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      window.print();
                    }}
                    className="p-2.5 rounded-2xl bg-white/10 hover:bg-white/20 text-white cursor-pointer"
                    title="Imprimer / Exporter Relevé"
                  >
                    <Download className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* 3 Financial KPIs */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-6">
                <div className="bg-white/5 border border-white/10 rounded-2xl p-4">
                  <span className="text-[10px] font-bold uppercase text-slate-400">
                    Chiffre d'Affaires Brut Cumulé
                  </span>
                  <div className="text-xl sm:text-2xl font-black text-white mt-1">
                    {totalRevenue.toLocaleString()} {currencySymbol}
                  </div>
                  <span className="text-[10px] text-emerald-400 font-semibold flex items-center gap-1 mt-1">
                    <TrendingUp className="w-3 h-3" />
                    <span>100% garanti sous séquestre</span>
                  </span>
                </div>

                <div className="bg-white/5 border border-white/10 rounded-2xl p-4">
                  <span className="text-[10px] font-bold uppercase text-slate-400">
                    Revenus Nets Reçus (Après com. 5%)
                  </span>
                  <div className="text-xl sm:text-2xl font-black text-emerald-400 mt-1">
                    {(totalRevenue * 0.95).toLocaleString()} {currencySymbol}
                  </div>
                  <span className="text-[10px] text-slate-300 mt-1 block">
                    Versé directement sur Wave / Compte Pro
                  </span>
                </div>

                <div className="bg-white/5 border border-white/10 rounded-2xl p-4">
                  <span className="text-[10px] font-bold uppercase text-slate-400">
                    Panier Moyen par Commande
                  </span>
                  <div className="text-xl sm:text-2xl font-black text-amber-300 mt-1">
                    {enterpriseOrders.length > 0
                      ? Math.round(totalRevenue / enterpriseOrders.length).toLocaleString()
                      : 0}{' '}
                    {currencySymbol}
                  </div>
                  <span className="text-[10px] text-slate-300 mt-1 block">
                    Sur {enterpriseOrders.length} commandes enregistrées
                  </span>
                </div>
              </div>
            </div>

            {/* Payouts Log Table */}
            <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-black text-slate-900">
                    Historique des Versements Directs (Wave & Virements)
                  </h3>
                  <p className="text-xs text-slate-500">
                    Traçabilité cryptographique et références de transaction conformes
                  </p>
                </div>
                <span className="text-xs font-mono font-bold text-emerald-600 bg-emerald-50 px-3 py-1 rounded-xl border border-emerald-200">
                  Séquestre Actif ✓
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-slate-700">
                      <th className="py-2.5 px-3 font-bold">Réf. Virement Wave</th>
                      <th className="py-2.5 px-3 font-bold">Date & Heure</th>
                      <th className="py-2.5 px-3 font-bold">Compte Bénéficiaire</th>
                      <th className="py-2.5 px-3 text-right font-bold">Montant Net</th>
                      <th className="py-2.5 px-3 text-center font-bold">Statut</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-mono">
                    <tr className="hover:bg-slate-50/70">
                      <td className="py-3 px-3 font-bold text-orange-600">
                        WAVE-BFLV-2026-9812
                      </td>
                      <td className="py-3 px-3 text-slate-600 font-sans">
                        Aujourd'hui, 14:32
                      </td>
                      <td className="py-3 px-3 text-slate-800">
                        {currentEnterprise.payoutDetails?.accountNumber || '+221 77 123 45 67'} (Wave Direct)
                      </td>
                      <td className="py-3 px-3 text-right font-black text-slate-900">
                        {(totalRevenue * 0.95).toLocaleString()} {currencySymbol}
                      </td>
                      <td className="py-3 px-3 text-center">
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200 font-sans">
                          <CheckCircle2 className="w-3 h-3" />
                          Effectué en Direct
                        </span>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Tab 4: Free Delivery Strategy & Average Order Value (Panier Moyen) */}
        {activeTab === 'delivery' && (
          <div className="space-y-6">
            {/* Header Banner */}
            <div className="bg-gradient-to-r from-emerald-900 via-teal-900 to-slate-900 text-white rounded-3xl p-6 sm:p-7 shadow-lg relative overflow-hidden">
              <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-[10px] font-black uppercase tracking-wider bg-emerald-500/20 text-emerald-300 px-2.5 py-1 rounded-full border border-emerald-500/30 flex items-center gap-1.5">
                      <Gift className="w-3 h-3" />
                      <span>Autonomie & Stratégie Marchand BFLV</span>
                    </span>
                  </div>
                  <h2 className="text-xl sm:text-2xl font-black tracking-tight">
                    Livraison Gratuite & Augmentation du Panier Moyen
                  </h2>
                  <p className="text-xs sm:text-sm text-emerald-100/80 mt-1 max-w-2xl leading-relaxed">
                    Vous avez le contrôle total sur la politique de livraison de « <strong>{currentEnterprise.name}</strong> ».
                    Activez la livraison offerte et fixez un montant minimum de panier pour inciter vos acheteurs à commander plus d'articles.
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <div className="bg-white/10 backdrop-blur-xs border border-white/20 p-3.5 rounded-2xl text-center">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-200 block">
                      Statut pour votre boutique
                    </span>
                    <div className="text-sm font-black mt-0.5 flex items-center justify-center gap-1.5">
                      {storeFreeDeliveryActive ? (
                        <span className="text-emerald-300 flex items-center gap-1">
                          <CheckCircle2 className="w-4 h-4" /> ACTIVÉ
                        </span>
                      ) : (
                        <span className="text-rose-300 flex items-center gap-1">
                          <AlertCircle className="w-4 h-4" /> DÉSACTIVÉ
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Section 1: Average Order Value & Shop Analytics */}
            {(() => {
              const aovStats = calculateAverageOrderValue(deliveryPeriod, undefined, currentEnterprise.id);
              const effectiveStoreThresh = storeFreeDeliveryActive
                ? useStoreCustomThreshold
                  ? storeCustomThreshold
                  : deliverySettings.globalFreeDeliveryThreshold
                : 0;
              const qualifyingOrders = aovStats.ordersList.filter(
                (o) => (o.subtotal || o.total) >= effectiveStoreThresh
              ).length;
              const qualificationPercent =
                aovStats.totalOrders > 0 ? Math.round((qualifyingOrders / aovStats.totalOrders) * 100) : 0;

              return (
                <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
                    <div>
                      <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
                        <BarChart3 className="w-5 h-5 text-emerald-600" />
                        <span>Panier Moyen & Rentabilité de Votre Boutique</span>
                      </h3>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Statistiques basées sur les commandes réelles de {currentEnterprise.name}
                      </p>
                    </div>

                    {/* Period Selector */}
                    <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl text-xs font-bold overflow-x-auto">
                      {(
                        [
                          { id: 'today', label: "Aujourd'hui" },
                          { id: '7days', label: '7 jours' },
                          { id: '30days', label: '30 jours' },
                          { id: 'month', label: 'Ce mois' },
                          { id: 'all', label: 'Global' },
                        ] as const
                      ).map((p) => (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => setDeliveryPeriod(p.id)}
                          className={`px-3 py-1.5 rounded-lg transition-all whitespace-nowrap cursor-pointer ${
                            deliveryPeriod === p.id
                              ? 'bg-white text-slate-900 shadow-xs'
                              : 'text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          {p.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Stat Cards */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
                    <div className="bg-gradient-to-br from-emerald-50 to-teal-50/40 p-4 rounded-2xl border border-emerald-100">
                      <span className="text-[10px] font-black uppercase text-emerald-800 tracking-wider">
                        Panier Moyen (AOV)
                      </span>
                      <div className="text-2xl font-black text-emerald-700 mt-1">
                        {aovStats.aov.toLocaleString()} <span className="text-xs">{currencySymbol}</span>
                      </div>
                      <span className="text-[11px] text-emerald-600 font-semibold mt-0.5 block">
                        Par commande passée
                      </span>
                    </div>

                    <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200">
                      <span className="text-[10px] font-black uppercase text-slate-500 tracking-wider">
                        Commandes Reçues
                      </span>
                      <div className="text-2xl font-black text-slate-900 mt-1">
                        {aovStats.totalOrders}
                      </div>
                      <span className="text-[11px] text-slate-500 font-semibold mt-0.5 block">
                        Sur la période sélectionnée
                      </span>
                    </div>

                    <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200">
                      <span className="text-[10px] font-black uppercase text-slate-500 tracking-wider">
                        Chiffre d'Affaires
                      </span>
                      <div className="text-2xl font-black text-slate-900 mt-1">
                        {aovStats.totalRevenue.toLocaleString()} <span className="text-xs">{currencySymbol}</span>
                      </div>
                      <span className="text-[11px] text-slate-500 font-semibold mt-0.5 block">
                        Ventes générées
                      </span>
                    </div>

                    <div className="bg-gradient-to-br from-amber-50 to-orange-50/40 p-4 rounded-2xl border border-amber-100">
                      <span className="text-[10px] font-black uppercase text-amber-800 tracking-wider">
                        Taux Seuil Atteint
                      </span>
                      <div className="text-2xl font-black text-amber-700 mt-1">
                        {qualificationPercent}%
                      </div>
                      <span className="text-[11px] text-amber-600 font-semibold mt-0.5 block">
                        {qualifyingOrders} / {aovStats.totalOrders} commandes
                      </span>
                    </div>
                  </div>
                </div>
              );
            })()}

            {/* Section 2: Store Configuration Form */}
            <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-6">
              <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                <div>
                  <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
                    <Sliders className="w-5 h-5 text-emerald-600" />
                    <span>Configuration de la Politique de « {currentEnterprise.name} »</span>
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Modifiez vos préférences et enregistrez pour mettre à jour instantanément la boutique
                  </p>
                </div>
              </div>

              {/* Toggle 1: Free Delivery Enable / Disable */}
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center flex-shrink-0 font-bold">
                    <Truck className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-sm font-extrabold text-slate-900">
                      Offrir la livraison gratuite aux clients de votre boutique
                    </h4>
                    <p className="text-xs text-slate-600 mt-0.5">
                      {storeFreeDeliveryActive
                        ? "Activé : Les clients qui atteignent votre seuil ne paieront pas de frais de livraison."
                        : "Désactivé : Tous les clients paient les frais de livraison normaux sans exception."}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setStoreFreeDeliveryActive(!storeFreeDeliveryActive)}
                  className={`px-4 py-2 rounded-xl text-xs font-black transition-all cursor-pointer whitespace-nowrap ${
                    storeFreeDeliveryActive
                      ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs'
                      : 'bg-slate-300 hover:bg-slate-400 text-slate-800'
                  }`}
                >
                  {storeFreeDeliveryActive ? 'ACTIVÉE POUR MA BOUTIQUE ✓' : 'DÉSACTIVÉE'}
                </button>
              </div>

              {/* Base Delivery Fee */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                  <label className="block text-xs font-bold text-slate-800 mb-1">
                    Frais de livraison standard par défaut ({currencySymbol})
                  </label>
                  <p className="text-[11px] text-slate-500 mb-2">
                    Montant facturé si le panier est en-dessous du seuil ou si la livraison gratuite est désactivée.
                  </p>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      min="0"
                      step="100"
                      value={storeDeliveryFee}
                      onChange={(e) => setStoreDeliveryFee(Number(e.target.value))}
                      className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs font-black text-slate-900"
                    />
                    <span className="text-xs font-bold text-slate-500">{currencySymbol}</span>
                  </div>
                </div>

                {storeFreeDeliveryActive && (
                  <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200 space-y-3">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-bold text-emerald-950">
                        Choix du Seuil de Gratuité
                      </label>
                      <span className="text-[10px] font-bold bg-emerald-200/80 text-emerald-900 px-2 py-0.5 rounded-full">
                        {useStoreCustomThreshold ? 'Spécifique Boutique' : 'Standard Plateforme'}
                      </span>
                    </div>

                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => setUseStoreCustomThreshold(false)}
                        className={`flex-1 py-1.5 px-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                          !useStoreCustomThreshold
                            ? 'bg-emerald-700 text-white shadow-xs'
                            : 'bg-white text-slate-700 border border-slate-200'
                        }`}
                      >
                        Seuil BFLV ({deliverySettings.globalFreeDeliveryThreshold.toLocaleString()} {currencySymbol})
                      </button>

                      <button
                        type="button"
                        onClick={() => setUseStoreCustomThreshold(true)}
                        className={`flex-1 py-1.5 px-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                          useStoreCustomThreshold
                            ? 'bg-emerald-700 text-white shadow-xs'
                            : 'bg-white text-slate-700 border border-slate-200'
                        }`}
                      >
                        Seuil Personnalisé
                      </button>
                    </div>

                    {useStoreCustomThreshold && (
                      <div className="space-y-2 pt-1">
                        <div className="flex items-center gap-2">
                          <input
                            type="number"
                            min="1000"
                            step="500"
                            value={storeCustomThreshold}
                            onChange={(e) => setStoreCustomThreshold(Number(e.target.value))}
                            className="w-full px-3 py-2 bg-white border border-emerald-300 rounded-xl text-xs font-black text-slate-900"
                          />
                          <span className="text-xs font-bold text-slate-600">{currencySymbol}</span>
                        </div>

                        {/* Quick preset buttons */}
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="text-[10px] text-slate-500 font-bold">Raccourcis :</span>
                          {[5000, 8000, 10000, 12000, 15000, 20000].map((amount) => (
                            <button
                              key={amount}
                              type="button"
                              onClick={() => setStoreCustomThreshold(amount)}
                              className={`px-2 py-0.5 rounded-lg text-[10px] font-bold cursor-pointer transition-all ${
                                storeCustomThreshold === amount
                                  ? 'bg-emerald-800 text-white'
                                  : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
                              }`}
                            >
                              {amount.toLocaleString()}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Advice Box */}
              <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200/80 flex items-start gap-3">
                <div className="w-8 h-8 rounded-xl bg-amber-500 text-white flex items-center justify-center flex-shrink-0 font-bold text-sm">
                  💡
                </div>
                <div className="text-xs text-amber-900 leading-relaxed">
                  <strong>Conseil Stratégique BFLV :</strong> Fixez votre seuil de livraison gratuite environ{' '}
                  <strong>20% à 40% au-dessus</strong> de votre panier moyen actuel. Par exemple, si votre panier moyen est de{' '}
                  <strong>6 500 {currencySymbol}</strong>, un seuil à <strong>10 000 {currencySymbol}</strong> incitera naturellement vos clients à ajouter 1 ou 2 articles complémentaires !
                </div>
              </div>

              {/* Save Button */}
              <div className="pt-2 flex justify-end">
                <button
                  type="button"
                  onClick={() => {
                    const customThresholdVal =
                      storeFreeDeliveryActive && useStoreCustomThreshold && storeCustomThreshold > 0
                        ? storeCustomThreshold
                        : null;

                    updateEnterprise({
                      ...currentEnterprise,
                      deliveryFee: storeDeliveryFee,
                      freeDeliveryEnabled: storeFreeDeliveryActive,
                      customFreeDeliveryThreshold: customThresholdVal || undefined,
                    });

                    setEnterpriseFreeDeliveryPolicy(
                      currentEnterprise.id,
                      storeFreeDeliveryActive,
                      customThresholdVal
                    );
                  }}
                  className="w-full sm:w-auto px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs rounded-2xl shadow-md flex items-center justify-center gap-2 cursor-pointer transition-all"
                >
                  <Check className="w-4 h-4" />
                  <span>Enregistrer la politique de livraison pour {currentEnterprise.name}</span>
                </button>
              </div>
            </div>

            {/* Section 3: Interactive Live Simulator (What the customer sees in their cart) */}
            <div className="bg-slate-900 text-white rounded-3xl p-6 sm:p-7 shadow-xl space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-800">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-black uppercase tracking-wider bg-orange-500/20 text-orange-400 px-2 py-0.5 rounded-full border border-orange-500/30">
                      Simulateur Temps Réel
                    </span>
                  </div>
                  <h3 className="text-base font-black mt-1 text-white flex items-center gap-2">
                    <Eye className="w-4 h-4 text-orange-400" />
                    <span>Aperçu en Direct : Ce que vos clients voient dans leur Panier</span>
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Déplacez le curseur ci-dessous pour tester le comportement de la barre de progression pour un acheteur
                  </p>
                </div>

                <div className="flex items-center gap-2 bg-slate-800 px-3 py-2 rounded-2xl border border-slate-700">
                  <span className="text-xs text-slate-300 font-bold">Panier simulé :</span>
                  <span className="text-sm font-black text-orange-400 font-mono">
                    {simulatedCartAmount.toLocaleString()} {currencySymbol}
                  </span>
                </div>
              </div>

              {/* Slider simulation */}
              <div className="space-y-2">
                <div className="flex justify-between text-xs text-slate-400 font-bold">
                  <span>0 {currencySymbol}</span>
                  <span>10 000 {currencySymbol}</span>
                  <span>20 000 {currencySymbol}</span>
                  <span>30 000 {currencySymbol}</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="30000"
                  step="500"
                  value={simulatedCartAmount}
                  onChange={(e) => setSimulatedCartAmount(Number(e.target.value))}
                  className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-orange-500"
                />
              </div>

              {/* Live Rendered Widget */}
              {(() => {
                const effectiveThreshold = storeFreeDeliveryActive
                  ? useStoreCustomThreshold
                    ? storeCustomThreshold
                    : deliverySettings.globalFreeDeliveryThreshold
                  : 0;
                const isFree = storeFreeDeliveryActive && simulatedCartAmount >= effectiveThreshold && effectiveThreshold > 0;
                const remaining = Math.max(0, effectiveThreshold - simulatedCartAmount);
                const progressPct =
                  effectiveThreshold > 0
                    ? Math.min(100, Math.round((simulatedCartAmount / effectiveThreshold) * 100))
                    : 100;

                return (
                  <div className="bg-slate-800/90 rounded-2xl p-4 sm:p-5 border border-slate-700 space-y-4">
                    <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider block">
                      Rendu de la bannière dans l'application client (Panier) :
                    </span>

                    {!storeFreeDeliveryActive ? (
                      <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 flex items-center justify-between text-slate-300">
                        <div className="flex items-center gap-3">
                          <Truck className="w-5 h-5 text-slate-500" />
                          <div>
                            <h4 className="text-xs font-bold text-slate-200">
                              Livraison par {currentEnterprise.name}
                            </h4>
                            <p className="text-[11px] text-slate-400">
                              Frais fixes : {storeDeliveryFee.toLocaleString()} {currencySymbol} (Pas d'offre de gratuité)
                            </p>
                          </div>
                        </div>
                        <span className="text-xs font-black font-mono text-slate-400">
                          +{storeDeliveryFee.toLocaleString()} {currencySymbol}
                        </span>
                      </div>
                    ) : isFree ? (
                      <div className="bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700 text-white p-4 rounded-2xl border border-emerald-400/30 space-y-3 animate-in fade-in">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center text-lg">
                              🎉
                            </div>
                            <div>
                              <span className="text-[10px] font-black uppercase tracking-wider bg-white/20 px-2 py-0.5 rounded-full">
                                Privilège BFLV Débloqué
                              </span>
                              <h4 className="text-xs sm:text-sm font-black tracking-tight mt-0.5">
                                Félicitations ! Vous bénéficiez de la livraison offerte par {currentEnterprise.name} !
                              </h4>
                              <p className="text-[11px] text-emerald-100">
                                Frais de livraison : 0 {currencySymbol} (Économie de {storeDeliveryFee.toLocaleString()} {currencySymbol})
                              </p>
                            </div>
                          </div>
                          <span className="text-xs font-black bg-white text-emerald-800 px-2.5 py-1 rounded-lg">
                            0 {currencySymbol}
                          </span>
                        </div>

                        <div className="w-full bg-white/20 rounded-full h-2 overflow-hidden">
                          <div className="bg-white h-2 rounded-full w-full" />
                        </div>
                        <div className="flex justify-between text-[10px] text-emerald-100 font-bold">
                          <span>Panier : {simulatedCartAmount.toLocaleString()} {currencySymbol}</span>
                          <span>Seuil atteint ({effectiveThreshold.toLocaleString()} {currencySymbol}) ✓</span>
                        </div>
                      </div>
                    ) : (
                      <div className="bg-gradient-to-r from-orange-500 via-amber-500 to-orange-600 text-white p-4 rounded-2xl border border-orange-400/30 space-y-3 animate-in fade-in">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center">
                              <Truck className="w-5 h-5 text-white" />
                            </div>
                            <div>
                              <span className="text-[10px] font-black uppercase tracking-wider bg-white/20 px-2 py-0.5 rounded-full">
                                Livraison Gratuite Offerte
                              </span>
                              <h4 className="text-xs sm:text-sm font-black tracking-tight mt-0.5">
                                Plus que <span className="underline font-black">{remaining.toLocaleString()} {currencySymbol}</span> pour débloquer la livraison gratuite !
                              </h4>
                              <p className="text-[11px] text-orange-100">
                                Offre valable pour toute commande atteignant {effectiveThreshold.toLocaleString()} {currencySymbol} chez {currentEnterprise.name}
                              </p>
                            </div>
                          </div>
                          <span className="text-xs font-black bg-white text-orange-700 px-2.5 py-1 rounded-lg">
                            +{storeDeliveryFee.toLocaleString()} {currencySymbol}
                          </span>
                        </div>

                        <div className="w-full bg-black/20 rounded-full h-2 overflow-hidden">
                          <div
                            className="bg-white h-2 rounded-full transition-all duration-300"
                            style={{ width: `${progressPct}%` }}
                          />
                        </div>
                        <div className="flex justify-between text-[10px] text-orange-100 font-bold">
                          <span>Progression : {progressPct}% ({simulatedCartAmount.toLocaleString()} {currencySymbol})</span>
                          <span>Objectif : {effectiveThreshold.toLocaleString()} {currencySymbol}</span>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })()}
            </div>
          </div>
        )}

        {/* Tab: Stock & Ruptures */}
        {activeTab === 'stock' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                  <Layers className="w-5 h-5 text-orange-600" />
                  <span>Niveau des Stocks & Alertes de Réapprovisionnement</span>
                </h2>
                <p className="text-xs text-slate-500">
                  Surveillez vos stocks en direct pour ne jamais manquer une vente.
                </p>
              </div>

              <button
                onClick={() => setIsAddModalOpen(true)}
                className="flex items-center gap-1.5 px-3.5 py-2 bg-orange-600 hover:bg-orange-700 text-white rounded-xl text-xs font-bold shadow-xs transition-all cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Nouveau Produit</span>
              </button>
            </div>

            {/* Quick KPI grid for stock */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4">
                <span className="text-[10px] font-bold uppercase text-emerald-800">Articles en Stock Normal</span>
                <div className="text-2xl font-black text-emerald-700 mt-1">{inStockProducts.length}</div>
                <span className="text-[10px] text-emerald-600 font-semibold">Stock &gt; 5 unités</span>
              </div>
              <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4">
                <span className="text-[10px] font-bold uppercase text-amber-800">Articles en Stock Faible</span>
                <div className="text-2xl font-black text-amber-700 mt-1">{lowStockProducts.length}</div>
                <span className="text-[10px] text-amber-600 font-semibold">Stock critique (&le; 5 unités)</span>
              </div>
              <div className="bg-red-50 border border-red-200 rounded-2xl p-4">
                <span className="text-[10px] font-bold uppercase text-red-800">Articles en Rupture</span>
                <div className="text-2xl font-black text-red-700 mt-1">{outOfStockProducts.length}</div>
                <span className="text-[10px] text-red-600 font-semibold">0 unité disponible</span>
              </div>
            </div>

            {/* Detailed inventory table */}
            <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-4">
              <h3 className="text-sm font-black text-slate-900">Tableau d'inventaire détaillé</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-slate-700">
                      <th className="py-2.5 px-3 font-bold">Produit</th>
                      <th className="py-2.5 px-3 font-bold">Catégorie</th>
                      <th className="py-2.5 px-3 font-bold">Prix Vente</th>
                      <th className="py-2.5 px-3 font-bold">Stock Actuel</th>
                      <th className="py-2.5 px-3 font-bold">Statut</th>
                      <th className="py-2.5 px-3 text-right font-bold">Actions Réappro</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {enterpriseProducts.map((p) => {
                      const isZero = p.stock === 0;
                      const isLow = p.stock > 0 && p.stock <= 5;
                      return (
                        <tr key={p.id} className="hover:bg-slate-50/70">
                          <td className="py-3 px-3">
                            <div className="flex items-center gap-2.5">
                              <img src={p.image} alt={p.name} className="w-9 h-9 rounded-lg object-cover" />
                              <div>
                                <span className="font-bold text-slate-900 block">{p.name}</span>
                                <span className="text-[10px] text-slate-400">Réf: #{p.id.slice(0, 6)}</span>
                              </div>
                            </div>
                          </td>
                          <td className="py-3 px-3 text-slate-600 font-medium">{p.category}</td>
                          <td className="py-3 px-3 font-bold text-slate-900">{p.price.toLocaleString()} {currencySymbol}</td>
                          <td className="py-3 px-3 font-mono font-bold text-sm">
                            <span className={isZero ? 'text-red-600' : isLow ? 'text-amber-600' : 'text-emerald-700'}>
                              {p.stock} unités
                            </span>
                          </td>
                          <td className="py-3 px-3">
                            {isZero ? (
                              <span className="bg-red-100 text-red-700 px-2 py-0.5 rounded-full text-[10px] font-bold">Rupture</span>
                            ) : isLow ? (
                              <span className="bg-amber-100 text-amber-800 px-2 py-0.5 rounded-full text-[10px] font-bold">Faible</span>
                            ) : (
                              <span className="bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full text-[10px] font-bold">Disponible</span>
                            )}
                          </td>
                          <td className="py-3 px-3 text-right">
                            <div className="flex items-center justify-end gap-1">
                              <button
                                type="button"
                                onClick={() => handleAdjustStock(p, -1)}
                                disabled={p.stock === 0}
                                className="w-6 h-6 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold flex items-center justify-center disabled:opacity-30"
                              >
                                -
                              </button>
                              <button
                                type="button"
                                onClick={() => handleAdjustStock(p, 1)}
                                className="w-6 h-6 rounded bg-orange-100 hover:bg-orange-200 text-orange-900 font-bold flex items-center justify-center"
                              >
                                +
                              </button>
                              <button
                                type="button"
                                onClick={() => handleQuickRestock(p, 20)}
                                className="ml-1.5 px-2 py-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 rounded text-[10px] font-bold"
                              >
                                +20
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Tab: Ventes & Rapports de Commandes */}
        {activeTab === 'sales' && (
          <div className="space-y-6">
            <div className="bg-gradient-to-r from-orange-600 via-amber-600 to-orange-700 text-white rounded-3xl p-6 shadow-md">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                  <span className="text-[10px] font-black uppercase tracking-wider bg-white/20 px-2.5 py-1 rounded-full">
                    Journal des Ventes
                  </span>
                  <h2 className="text-xl sm:text-2xl font-black mt-2">Historique et Analyse des Ventes</h2>
                  <p className="text-xs text-orange-100 mt-0.5">
                    Toutes les transactions passées pour {currentEnterprise.name}.
                  </p>
                </div>
                <div className="text-right bg-white/10 p-4 rounded-2xl border border-white/20">
                  <span className="text-[10px] uppercase font-bold text-orange-200">Volume Total des Ventes</span>
                  <div className="text-2xl font-black">{totalRevenue.toLocaleString()} {currencySymbol}</div>
                  <span className="text-[10px] text-orange-200">{enterpriseOrders.length} commandes validées</span>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-4">
              <h3 className="text-sm font-black text-slate-900">Détail chronologique des ventes</h3>
              {enterpriseOrders.length === 0 ? (
                <p className="text-xs text-slate-400 py-6 text-center">Aucune vente enregistrée pour le moment.</p>
              ) : (
                <div className="divide-y divide-slate-100">
                  {enterpriseOrders.map((ord) => (
                    <div key={ord.id} className="py-3 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-bold text-orange-600 bg-orange-50 px-2 py-0.5 rounded">
                            #{ord.orderNumber}
                          </span>
                          <span className="text-xs font-bold text-slate-900">{ord.deliveryAddress.recipientName}</span>
                          <span className="text-[10px] text-slate-400">({ord.createdAt.slice(0, 10)})</span>
                        </div>
                        <p className="text-[11px] text-slate-500 mt-1">
                          {ord.items.map((it) => `${it.quantity}x ${it.name}`).join(', ')}
                        </p>
                      </div>
                      <div className="flex items-center gap-4 text-right">
                        <div>
                          <div className="text-sm font-black text-slate-900">{ord.total.toLocaleString()} {currencySymbol}</div>
                          <span className="text-[10px] text-emerald-600 font-bold bg-emerald-50 px-2 py-0.5 rounded-full">
                            {ord.paymentMethod.toUpperCase()}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedOrderForDoc(ord);
                            setInvoiceInitialTab('invoice');
                            setIsInvoiceModalOpen(true);
                          }}
                          className="p-2 rounded-xl bg-slate-100 hover:bg-orange-50 text-slate-600 hover:text-orange-600 transition-colors"
                          title="Voir la facture"
                        >
                          <FileText className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Tab: Clients de l'Entreprise */}
        {activeTab === 'clients' && (
          <div className="space-y-6">
            <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-100">
                <div>
                  <h2 className="text-base font-black text-slate-900 flex items-center gap-2">
                    <Users className="w-5 h-5 text-orange-600" />
                    <span>Répertoire Clients & Fidélité ({new Set(enterpriseOrders.map((o) => o.deliveryAddress.phone)).size} clients uniques)</span>
                  </h2>
                  <p className="text-xs text-slate-500">
                    Les coordonnées de vos clients fidèles pour le service après-vente et le suivi.
                  </p>
                </div>
              </div>

              {enterpriseOrders.length === 0 ? (
                <div className="text-center py-10 text-slate-400 text-xs">
                  Aucun client n'a encore passé commande dans votre boutique.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 bg-slate-50 text-slate-700">
                        <th className="py-2.5 px-3 font-bold">Nom du Client</th>
                        <th className="py-2.5 px-3 font-bold">Téléphone</th>
                        <th className="py-2.5 px-3 font-bold">Quartier & Adresse</th>
                        <th className="py-2.5 px-3 font-bold">Commandes passées</th>
                        <th className="py-2.5 px-3 text-right font-bold">Total Dépensé</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {Array.from(
                        enterpriseOrders.reduce((acc, ord) => {
                          const key = ord.deliveryAddress.phone || ord.deliveryAddress.recipientName;
                          if (!acc.has(key)) {
                            acc.set(key, {
                              name: ord.deliveryAddress.recipientName,
                              phone: ord.deliveryAddress.phone,
                              district: `${ord.deliveryAddress.street}, ${ord.deliveryAddress.district}`,
                              orderCount: 0,
                              totalSpent: 0,
                            });
                          }
                          const existing = acc.get(key)!;
                          existing.orderCount += 1;
                          existing.totalSpent += ord.total;
                          return acc;
                        }, new Map<string, { name: string; phone: string; district: string; orderCount: number; totalSpent: number }>())
                      ).map(([key, client]) => (
                        <tr key={key} className="hover:bg-slate-50/70">
                          <td className="py-3 px-3 font-bold text-slate-900">{client.name}</td>
                          <td className="py-3 px-3 font-mono text-slate-600">{client.phone}</td>
                          <td className="py-3 px-3 text-slate-600">{client.district}</td>
                          <td className="py-3 px-3 font-bold text-orange-600">{client.orderCount} commande(s)</td>
                          <td className="py-3 px-3 text-right font-black text-slate-900">
                            {client.totalSpent.toLocaleString()} {currencySymbol}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Tab: Livraisons & Suivi Colis */}
        {activeTab === 'deliveries' && (
          <div className="space-y-6">
            <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
                <div>
                  <h2 className="text-base font-black text-slate-900 flex items-center gap-2">
                    <Truck className="w-5 h-5 text-orange-600" />
                    <span>Suivi et État des Livraisons en Direct</span>
                  </h2>
                  <p className="text-xs text-slate-500">
                    Contrôlez les livreurs assignés, les codes PIN sécurisés et les étapes de remise.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-slate-600 bg-slate-100 px-3 py-1.5 rounded-xl">
                    Délai Moyen Préparation : <strong>{currentEnterprise.deliveryTimeMin}</strong>
                  </span>
                </div>
              </div>

              {enterpriseOrders.length === 0 ? (
                <div className="text-center py-10 text-slate-400 text-xs">
                  Aucune livraison en cours pour votre établissement.
                </div>
              ) : (
                <div className="space-y-3">
                  {enterpriseOrders.map((ord) => (
                    <div key={ord.id} className="p-4 rounded-2xl border border-slate-200 bg-slate-50/50 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-black text-orange-600">#{ord.orderNumber}</span>
                          <span className="text-xs font-bold text-slate-900">Destination : {ord.deliveryAddress.recipientName}</span>
                          <span className="text-[10px] bg-slate-200 text-slate-700 px-2 py-0.5 rounded-full font-bold">
                            PIN Requis : {ord.deliveryPin || '****'}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 mt-1">
                          📍 {ord.deliveryAddress.street}, {ord.deliveryAddress.district}, {ord.deliveryAddress.city}
                        </p>
                        <p className="text-[11px] text-slate-400 mt-0.5">
                          Livreur assigné : <strong>{ord.assignedDriverName || 'Recherche de livreur sécurisé'}</strong>
                        </p>
                      </div>

                      <div className="flex items-center gap-3">
                        <span className={`px-2.5 py-1 rounded-full text-xs font-bold uppercase ${
                          ord.status === 'livree' ? 'bg-emerald-100 text-emerald-800' :
                          ord.status === 'en_route' ? 'bg-blue-100 text-blue-800' :
                          ord.status === 'recuperee' ? 'bg-purple-100 text-purple-800' :
                          'bg-amber-100 text-amber-800'
                        }`}>
                          {ord.status}
                        </span>

                        <button
                          type="button"
                          onClick={() => {
                            setSelectedOrderForDoc(ord);
                            setInvoiceInitialTab('receipt');
                            setIsInvoiceModalOpen(true);
                          }}
                          className="px-3 py-1.5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                        >
                          <Printer className="w-3.5 h-3.5 text-slate-500" />
                          <span>Bon Livraison</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setSelectedOrderForShare(ord);
                            setIsShareModalOpen(true);
                          }}
                          className="p-1.5 rounded-xl bg-orange-100 text-orange-700 hover:bg-orange-200 cursor-pointer"
                          title="Partager le suivi"
                        >
                          <Share2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Tab: Tableau de Bord Professionnel des Livreurs de l'Entreprise */}
        {activeTab === 'drivers_dashboard' && (
          <EnterpriseDriversDashboard
            enterprise={currentEnterprise}
            currencySymbol={currencySymbol}
          />
        )}

        {/* Tab: Statistiques Générales */}
        {activeTab === 'stats' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
                <span className="text-[10px] font-bold uppercase text-slate-400">Total Commandes</span>
                <div className="text-2xl font-black text-slate-900 mt-1">{enterpriseOrders.length}</div>
                <span className="text-[10px] text-emerald-600 font-semibold">Taux de conversion : 100%</span>
              </div>
              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
                <span className="text-[10px] font-bold uppercase text-slate-400">Revenus Cumulés</span>
                <div className="text-2xl font-black text-orange-600 mt-1">{totalRevenue.toLocaleString()} {currencySymbol}</div>
                <span className="text-[10px] text-slate-500">Sous garantie séquestre</span>
              </div>
              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
                <span className="text-[10px] font-bold uppercase text-slate-400">Panier Moyen</span>
                <div className="text-2xl font-black text-slate-900 mt-1">
                  {enterpriseOrders.length > 0 ? Math.round(totalRevenue / enterpriseOrders.length).toLocaleString() : 0} {currencySymbol}
                </div>
                <span className="text-[10px] text-slate-500">Par commande enregistrée</span>
              </div>
              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
                <span className="text-[10px] font-bold uppercase text-slate-400">Articles Référencés</span>
                <div className="text-2xl font-black text-slate-900 mt-1">{enterpriseProducts.length}</div>
                <span className="text-[10px] text-slate-500">Catalogue actif</span>
              </div>
            </div>

            <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-4">
              <h3 className="text-sm font-black text-slate-900">Répartition par statut de commande</h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <span className="text-[10px] text-slate-500 font-bold block">Reçues</span>
                  <span className="text-lg font-black text-slate-900">{enterpriseOrders.filter((o) => o.status === 'recue').length}</span>
                </div>
                <div className="p-3 rounded-xl bg-amber-50 border border-amber-200">
                  <span className="text-[10px] text-amber-700 font-bold block">En Préparation</span>
                  <span className="text-lg font-black text-amber-900">{enterpriseOrders.filter((o) => o.status === 'preparee').length}</span>
                </div>
                <div className="p-3 rounded-xl bg-blue-50 border border-blue-200">
                  <span className="text-[10px] text-blue-700 font-bold block">En Livraison</span>
                  <span className="text-lg font-black text-blue-900">{enterpriseOrders.filter((o) => o.status === 'en_route' || o.status === 'recuperee').length}</span>
                </div>
                <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200">
                  <span className="text-[10px] text-emerald-700 font-bold block">Livrées</span>
                  <span className="text-lg font-black text-emerald-900">{enterpriseOrders.filter((o) => o.status === 'livree').length}</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab: Évaluations & Avis Clients */}
        {activeTab === 'reviews' && (
          <div className="space-y-6">
            <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
                <div>
                  <h2 className="text-base font-black text-slate-900 flex items-center gap-2">
                    <Star className="w-5 h-5 text-amber-500 fill-amber-500" />
                    <span>Avis & Retours d'Expérience Clients</span>
                  </h2>
                  <p className="text-xs text-slate-500">
                    Consultez les appréciations laissées par vos acheteurs et répondez-leur publiquement.
                  </p>
                </div>
                <div className="flex items-center gap-3 bg-amber-50 border border-amber-200 px-4 py-2 rounded-2xl">
                  <div className="text-2xl font-black text-amber-900">★ {currentEnterprise.rating}</div>
                  <div className="text-left text-[11px] text-amber-800">
                    <strong>{currentEnterprise.reviewCount} avis reçus</strong>
                    <div className="text-[10px] text-amber-600">Note certifiée BFLV</div>
                  </div>
                </div>
              </div>

              {(() => {
                const currentReviews = enterpriseReviews.filter((r) => r.enterpriseId === currentEnterprise.id);

                if (currentReviews.length === 0) {
                  return (
                    <div className="text-center py-12 text-slate-400 text-xs">
                      Aucun avis pour cette entreprise pour l'instant. Les nouveaux avis s'afficheront ici.
                    </div>
                  );
                }

                return (
                  <div className="space-y-4">
                    {currentReviews.map((rev) => (
                      <div key={rev.id} className="p-4 rounded-2xl border border-slate-200 bg-slate-50/50 space-y-3">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <div className="w-7 h-7 rounded-full bg-orange-100 text-orange-700 font-bold text-xs flex items-center justify-center">
                              {rev.clientName.charAt(0)}
                            </div>
                            <div>
                              <span className="font-bold text-xs text-slate-900 block">{rev.clientName}</span>
                              <span className="text-[10px] text-slate-400">{rev.date}</span>
                            </div>
                          </div>
                          <div className="flex items-center gap-1 bg-amber-100 text-amber-800 px-2 py-0.5 rounded-full text-xs font-black">
                            <Star className="w-3 h-3 fill-amber-500 text-amber-500" />
                            <span>{rev.rating} / 5</span>
                          </div>
                        </div>

                        <p className="text-xs text-slate-700 leading-relaxed">{rev.comment}</p>

                        {/* Existing Response */}
                        {rev.response ? (
                          <div className="p-3 bg-white rounded-xl border border-slate-200 text-xs space-y-1">
                            <div className="flex items-center gap-1.5 font-bold text-slate-900 text-[11px]">
                              <Reply className="w-3.5 h-3.5 text-orange-600" />
                              <span>Votre réponse ({rev.responseDate || "Aujourd'hui"}) :</span>
                            </div>
                            <p className="text-slate-600 text-[11px] leading-relaxed">{rev.response}</p>
                          </div>
                        ) : replyingReviewId === rev.id ? (
                          <div className="p-3 bg-white rounded-xl border border-orange-200 space-y-2">
                            <label className="text-[11px] font-bold text-slate-700 block">
                              Répondre publiquement à {rev.clientName} :
                            </label>
                            <textarea
                              rows={2}
                              value={replyTextMap[rev.id] || ''}
                              onChange={(e) => setReplyTextMap({ ...replyTextMap, [rev.id]: e.target.value })}
                              placeholder="Merci pour votre confiance..."
                              className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-xs"
                            />
                            <div className="flex items-center justify-end gap-2">
                              <button
                                type="button"
                                onClick={() => setReplyingReviewId(null)}
                                className="px-3 py-1 text-xs text-slate-600 hover:bg-slate-100 rounded-lg"
                              >
                                Annuler
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  const text = replyTextMap[rev.id];
                                  if (text?.trim()) {
                                    respondToEnterpriseReview(rev.id, text.trim());
                                    setReplyingReviewId(null);
                                    showToast('Réponse publiée avec succès !');
                                  }
                                }}
                                className="px-3 py-1 bg-orange-600 hover:bg-orange-700 text-white rounded-lg text-xs font-bold flex items-center gap-1 cursor-pointer"
                              >
                                <Send className="w-3 h-3" />
                                <span>Publier Réponse</span>
                              </button>
                            </div>
                          </div>
                        ) : (
                          <div className="text-right">
                            <button
                              type="button"
                              onClick={() => setReplyingReviewId(rev.id)}
                              className="px-3 py-1 bg-white hover:bg-orange-50 text-orange-600 border border-orange-200 rounded-lg text-xs font-bold flex items-center gap-1 ml-auto cursor-pointer"
                            >
                              <Reply className="w-3 h-3" />
                              <span>Répondre à cet avis</span>
                            </button>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                );
              })()}
            </div>
          </div>
        )}

        {/* Tab: Produits les Plus Commandés */}
        {activeTab === 'topproducts' && (
          <div className="space-y-6">
            <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
                <div>
                  <h2 className="text-base font-black text-slate-900 flex items-center gap-2">
                    <Award className="w-5 h-5 text-amber-500" />
                    <span>Palmarès des Produits les Plus Commandés</span>
                  </h2>
                  <p className="text-xs text-slate-500">
                    Vos meilleures ventes classées par quantité totale écoulée et chiffre d'affaires généré.
                  </p>
                </div>
              </div>

              {enterpriseProducts.length === 0 ? (
                <div className="text-center py-10 text-slate-400 text-xs">
                  Aucun produit dans votre catalogue pour calculer les statistiques de vente.
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {enterpriseProducts
                    .map((prod) => {
                      // Calculate sales volume from orders
                      const totalQtyOrdered = enterpriseOrders.reduce((sum, ord) => {
                        const it = ord.items.find((i) => i.productId === prod.id || i.name === prod.name);
                        return sum + (it ? it.quantity : 0);
                      }, 0);

                      const revenueGenerated = totalQtyOrdered * prod.price;

                      return {
                        ...prod,
                        totalQtyOrdered,
                        revenueGenerated,
                      };
                    })
                    .sort((a, b) => b.totalQtyOrdered - a.totalQtyOrdered)
                    .map((p, index) => (
                      <div key={p.id} className="p-4 rounded-2xl border border-slate-200 bg-slate-50/50 flex items-center gap-4">
                        <div className={`w-8 h-8 rounded-xl font-black text-xs flex items-center justify-center flex-shrink-0 ${
                          index === 0 ? 'bg-amber-400 text-slate-900' :
                          index === 1 ? 'bg-slate-300 text-slate-900' :
                          index === 2 ? 'bg-amber-700 text-white' :
                          'bg-slate-100 text-slate-600'
                        }`}>
                          #{index + 1}
                        </div>

                        <img src={p.image} alt={p.name} className="w-14 h-14 rounded-xl object-cover flex-shrink-0 border border-slate-200" />

                        <div className="flex-1 min-w-0">
                          <h4 className="font-black text-xs sm:text-sm text-slate-900 truncate">{p.name}</h4>
                          <span className="text-[10px] text-orange-600 font-bold uppercase block">{p.category}</span>
                          <div className="text-xs font-bold text-slate-700 mt-1">
                            Prix unitaire : <strong>{p.price.toLocaleString()} {currencySymbol}</strong>
                          </div>
                        </div>

                        <div className="text-right flex-shrink-0">
                          <span className="text-xs font-black text-emerald-700 bg-emerald-50 px-2 py-1 rounded-lg block">
                            {p.totalQtyOrdered} commandé(s)
                          </span>
                          <span className="text-[10px] font-bold text-slate-500 mt-1 block">
                            {p.revenueGenerated.toLocaleString()} {currencySymbol}
                          </span>
                        </div>
                      </div>
                    ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* 1. Modal Facture & Bon de Livraison Pro */}
      {isInvoiceModalOpen && selectedOrderForDoc && (
        <InvoiceAndDeliveryReceiptModal
          isOpen={isInvoiceModalOpen}
          onClose={() => {
            setIsInvoiceModalOpen(false);
            setSelectedOrderForDoc(null);
          }}
          order={selectedOrderForDoc}
          initialTab={invoiceInitialTab}
        />
      )}

      {/* 2. Modal Partage Suivi */}
      {isShareModalOpen && selectedOrderForShare && (
        <ShareTrackingModal
          isOpen={isShareModalOpen}
          onClose={() => {
            setIsShareModalOpen(false);
            setSelectedOrderForShare(null);
          }}
          order={selectedOrderForShare}
        />
      )}

      {/* Add Product Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-100">
            <h2 className="text-lg font-black text-slate-900 mb-4">
              Ajouter un nouveau produit
            </h2>

            <form onSubmit={handleCreateProduct} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Nom du produit
                </label>
                <input
                  type="text"
                  placeholder="Ex : Croissant artisanal pur beurre"
                  value={newProduct.name}
                  onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Prix (FCFA)
                  </label>
                  <input
                    type="number"
                    value={newProduct.price}
                    onChange={(e) =>
                      setNewProduct({ ...newProduct, price: Number(e.target.value) })
                    }
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Stock initial
                  </label>
                  <input
                    type="number"
                    value={newProduct.stock}
                    onChange={(e) =>
                      setNewProduct({ ...newProduct, stock: Number(e.target.value) })
                    }
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Catégorie
                </label>
                <input
                  type="text"
                  value={newProduct.category}
                  onChange={(e) =>
                    setNewProduct({ ...newProduct, category: e.target.value })
                  }
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Description du produit
                </label>
                <textarea
                  rows={2}
                  value={newProduct.description}
                  onChange={(e) =>
                    setNewProduct({ ...newProduct, description: e.target.value })
                  }
                  placeholder="Détails, caractéristiques ou spécifications du produit..."
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-amber-800 mb-1 flex items-center gap-1">
                  <span>Consignes de sécurité & Transport (Vendeur)</span>
                </label>
                <input
                  type="text"
                  value={newProduct.safetyInstructions}
                  onChange={(e) =>
                    setNewProduct({ ...newProduct, safetyInstructions: e.target.value })
                  }
                  placeholder="Ex: Transport délicat, ne pas secouer, garder au sec, remise contre signature..."
                  className="w-full px-3 py-2 bg-amber-50/60 border border-amber-300/80 rounded-xl text-xs text-amber-950"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Consignes d'utilisation / Remarques vendeur
                </label>
                <input
                  type="text"
                  value={newProduct.sellerNotes}
                  onChange={(e) =>
                    setNewProduct({ ...newProduct, sellerNotes: e.target.value })
                  }
                  placeholder="Ex: À consommer chaud, garantie 1 an constructeur..."
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                />
              </div>

              <div className="flex gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="flex-1 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs rounded-xl shadow-xs"
                >
                  Publier le produit
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* Product Edit & Photo Camera Modal */}
      {isEditModalOpen && (
        <ProductEditModal
          isOpen={isEditModalOpen}
          onClose={() => {
            setIsEditModalOpen(false);
            setEditingProduct(null);
          }}
          product={editingProduct}
        />
      )}

      {/* Enterprise Edit & Create Any Enterprise Modal */}
      {isEnterpriseEditModalOpen && (
        <EnterpriseEditModal
          isOpen={isEnterpriseEditModalOpen}
          onClose={() => {
            setIsEnterpriseEditModalOpen(false);
            setEnterpriseToEdit(null);
          }}
          enterpriseToEdit={enterpriseToEdit}
        />
      )}

      {/* AI Prompt Modal: "➕ de cages" (+10, +20, +30, +40) */}
      {isAiCageModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-lg w-full shadow-2xl border border-slate-200 overflow-hidden animate-in zoom-in-95 duration-150">
            {/* Modal Header */}
            <div className="bg-gradient-to-r from-slate-900 via-orange-950 to-slate-900 text-white p-6 relative overflow-hidden">
              <div className="relative z-10 flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-orange-600/30 border border-orange-500/50 flex items-center justify-center text-amber-300">
                  <Bot className="w-6 h-6" />
                </div>
                <div>
                  <span className="text-[10px] font-black uppercase tracking-wider text-amber-300">
                    ASSISTANT IA BFLV &bull; GESTION DU STOCK
                  </span>
                  <h3 className="text-lg font-black text-white">
                    Combien de cages d'inventaire veux-tu ?
                  </h3>
                </div>
              </div>
              <button
                onClick={() => setIsAiCageModalOpen(false)}
                className="absolute top-4 right-4 p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Content */}
            <div className="p-6 space-y-6">
              <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200/80 text-xs text-amber-900 space-y-1">
                <p className="font-bold flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-amber-600" />
                  <span>Génération instantanée d'emplacements de stock</span>
                </p>
                <p className="text-slate-600 text-[11px] leading-relaxed">
                  L'intelligence artificielle BFLV va créer le nombre choisi de cages blanches prêtes à recevoir vos photos et vos consignes sur votre boutique.
                </p>
              </div>

              {/* The 4 Core Selection Buttons as requested: +10, +20, +30, +40 */}
              <div className="space-y-3">
                <label className="block text-xs font-black text-slate-800 uppercase tracking-wide">
                  Choisissez la quantité de cages à ajouter :
                </label>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {[10, 20, 30, 40].map((qty) => {
                    const isSelected = !isCustomCageQty && selectedCageQuantity === qty;
                    return (
                      <button
                        key={qty}
                        type="button"
                        onClick={() => {
                          setSelectedCageQuantity(qty);
                          setIsCustomCageQty(false);
                        }}
                        className={`p-4 rounded-2xl font-black text-sm transition-all cursor-pointer flex flex-col items-center justify-center gap-1 border ${
                          isSelected
                            ? 'bg-orange-600 text-white border-orange-600 shadow-md scale-105 ring-2 ring-orange-200'
                            : 'bg-slate-50 hover:bg-slate-100 text-slate-800 border-slate-200'
                        }`}
                      >
                        <span className="text-lg">+{qty}</span>
                        <span className="text-[10px] uppercase font-bold opacity-80">cages</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Custom Number Toggle */}
              <div className="pt-2 border-t border-slate-100">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-slate-700">Autre quantité sur-mesure ?</span>
                  <button
                    type="button"
                    onClick={() => setIsCustomCageQty(!isCustomCageQty)}
                    className="text-xs text-orange-600 font-bold hover:underline cursor-pointer"
                  >
                    {isCustomCageQty ? 'Utiliser les boutons rapides' : 'Saisir un nombre libre'}
                  </button>
                </div>

                {isCustomCageQty && (
                  <input
                    type="number"
                    min="1"
                    max="200"
                    placeholder="Ex: 15, 50, 100 cages..."
                    value={customCageQuantity}
                    onChange={(e) => setCustomCageQuantity(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-bold focus:ring-2 focus:ring-orange-500 outline-hidden"
                  />
                )}
              </div>

              {/* Confirmation Button */}
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsAiCageModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="button"
                  onClick={handleConfirmAddCages}
                  className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-500 hover:to-amber-500 text-white text-xs font-black shadow-lg cursor-pointer flex items-center gap-1.5 transition-all active:scale-95"
                >
                  <Check className="w-4 h-4" />
                  <span>
                    Générer +{isCustomCageQty ? customCageQuantity || '0' : selectedCageQuantity} Cages Blanches
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* B2B Wholesale / Inter-Enterprise Order Modal with Dynamic ETA */}
      <B2BOrderModal
        isOpen={showB2BOrderModal}
        onClose={() => setShowB2BOrderModal(false)}
        buyerEnterprise={currentEnterprise}
      />

      {/* Fiscal Normalized Invoices & Accounting CSV/Excel Export */}
      <EnterpriseBillingExportModal
        isOpen={showBillingExportModal}
        onClose={() => setShowBillingExportModal(false)}
        enterprise={currentEnterprise}
        orders={enterpriseOrders}
      />

      {/* Stock Auto Replenishment Modal */}
      <StockAutoReplenishModal
        isOpen={showStockAutoReplenishModal}
        onClose={() => setShowStockAutoReplenishModal(false)}
        enterprise={currentEnterprise}
        products={enterpriseProducts}
      />

      {/* BFLV Événementiel Vendor & Supplier Management Modal */}
      <EventVendorManagerModal
        isOpen={isEventVendorModalOpen}
        onClose={() => setIsEventVendorModalOpen(false)}
        enterpriseId={currentEnterprise.id}
        enterpriseName={currentEnterprise.name}
      />

      {/* Security System Modal */}
      {showSecurityModal && (
        <SecuritySystemDashboardModal onClose={() => setShowSecurityModal(false)} />
      )}
    </div>
  );
};
