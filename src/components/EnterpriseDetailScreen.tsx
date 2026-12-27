import React, { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { useI18n } from '../i18n/I18nContext';
import { getLocalizedInstructions } from '../i18n/translations/instructionsTranslator';
import { Product } from '../types';
import { DirectOrderSecurityModal } from './DirectOrderSecurityModal';
import { ProductEditModal } from './ProductEditModal';
import { generateEnterprisesAndProductsForLocation } from '../utils/geoEnterpriseGenerator';
import {
  ArrowLeft,
  Star,
  Clock,
  Bike,
  MapPin,
  Plus,
  Minus,
  CheckCircle,
  ShoppingCart,
  Phone,
  Info,
  Package,
  ShieldCheck,
  AlertTriangle,
  Zap,
  Camera,
  Edit3,
  Sparkles,
  Bot,
  X,
  Check,
  Globe,
  Building2,
} from 'lucide-react';

export const EnterpriseDetailScreen: React.FC = () => {
  const { language, currentLanguage, t } = useI18n();
  const localizedConsignes = getLocalizedInstructions(language);

  const {
    selectedEnterpriseId,
    setSelectedEnterpriseId,
    enterprises,
    products,
    addEmptyCages,
    getFilteredEnterprises,
    selectedCity,
    selectedCountryCode,
    selectedCountry,
    addToCart,
    cart,
    navigateTo,
    showToast,
    loginAsRole,
  } = useApp();

  const [selectedCategory, setSelectedCategory] = useState<string>('Toutes');
  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const [directOrderProduct, setDirectOrderProduct] = useState<Product | null>(null);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  // AI Cage addition modal state (+10, +20, +30, +40)
  const [isAiCageModalOpen, setIsAiCageModalOpen] = useState(false);
  const [selectedCageQuantity, setSelectedCageQuantity] = useState(10);
  const [customCageQuantity, setCustomCageQuantity] = useState('');
  const [isCustomCageQty, setIsCustomCageQty] = useState(false);

  // Check static enterprises or geo-scoped enterprises
  const enterprise = useMemo(() => {
    const direct = enterprises.find((e) => e.id === selectedEnterpriseId);
    if (direct) return direct;
    const geoEnts = getFilteredEnterprises();
    return geoEnts.find((e) => e.id === selectedEnterpriseId);
  }, [enterprises, selectedEnterpriseId, getFilteredEnterprises]);

  const enterpriseProducts = useMemo(() => {
    const directProducts = products.filter((p) => p.enterpriseId === selectedEnterpriseId);
    if (directProducts.length > 0) return directProducts;

    const { products: genProds } = generateEnterprisesAndProductsForLocation(
      selectedCity,
      selectedCountryCode,
      selectedCountry.name,
      selectedCountry.currencySymbol,
      selectedCountry.phoneCode
    );
    return genProds.filter((p) => p.enterpriseId === selectedEnterpriseId);
  }, [products, selectedEnterpriseId, selectedCity, selectedCountryCode, selectedCountry]);

  // Group categories within this enterprise
  const productCategories = [
    'Toutes',
    ...Array.from(new Set(enterpriseProducts.map((p) => p.category))),
  ];

  const filteredProducts = enterpriseProducts.filter(
    (p) => selectedCategory === 'Toutes' || p.category === selectedCategory
  );

  const totalCartItems = cart.reduce((sum, item) => sum + item.quantity, 0);

  const handleConfirmAddCages = () => {
    if (!enterprise) return;
    const qty = isCustomCageQty ? parseInt(customCageQuantity, 10) : selectedCageQuantity;
    if (!qty || isNaN(qty) || qty <= 0) {
      showToast('Veuillez spécifier une quantité valide.');
      return;
    }
    addEmptyCages(enterprise.id, qty);
    setIsAiCageModalOpen(false);
    setIsCustomCageQty(false);
    setCustomCageQuantity('');
    showToast(`✅ +${qty} cages d'inventaire blanches ajoutées avec succès pour ${enterprise.name} !`);
  };

  if (!enterprise) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="text-center bg-white p-8 rounded-3xl shadow-md">
          <p className="text-slate-600 font-bold mb-4">Entreprise introuvable.</p>
          <button
            onClick={() => navigateTo('home')}
            className="px-4 py-2 bg-orange-600 text-white rounded-xl text-xs font-bold"
          >
            Retour à l'accueil
          </button>
        </div>
      </div>
    );
  }

  const handleQuantityChange = (productId: string, delta: number) => {
    setQuantities((prev) => {
      const current = prev[productId] || 1;
      const next = Math.max(1, current + delta);
      return { ...prev, [productId]: next };
    });
  };

  const handleAddToCart = (product: Product) => {
    const qty = quantities[product.id] || 1;
    addToCart(product, qty);
    setQuantities((prev) => ({ ...prev, [product.id]: 1 }));
  };

  return (
    <div className="min-h-screen bg-slate-50/70 pb-28">
      {/* Cover Banner */}
      <div className="relative h-52 sm:h-72 w-full bg-slate-900 overflow-hidden">
        <img
          src={enterprise.coverImage}
          alt={enterprise.name}
          className="w-full h-full object-cover opacity-85"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />

        {/* Back navigation & Cart Floating */}
        <div className="absolute top-4 left-4 right-4 flex items-center justify-between z-10">
          <button
            onClick={() => navigateTo('home')}
            className="p-2.5 rounded-full bg-black/40 hover:bg-black/60 backdrop-blur-md text-white border border-white/20 transition-all active:scale-95"
            title="Retour"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>

          <button
            onClick={() => navigateTo('cart')}
            className="flex items-center gap-2 px-3.5 py-2 rounded-full bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold shadow-lg transition-all active:scale-95"
          >
            <ShoppingCart className="w-4 h-4" />
            <span>Mon Panier</span>
            {totalCartItems > 0 && (
              <span className="bg-white text-orange-600 text-[10px] font-black px-1.5 py-0.5 rounded-full">
                {totalCartItems}
              </span>
            )}
          </button>
        </div>

        {/* Store Title & Logo overlaid */}
        <div className="absolute bottom-4 left-4 right-4 max-w-6xl mx-auto flex items-end gap-3 sm:gap-4">
          <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl border-2 border-white bg-white overflow-hidden shadow-lg flex-shrink-0">
            <img
              src={enterprise.logo}
              alt={enterprise.name}
              className="w-full h-full object-cover"
            />
          </div>
          <div className="text-white flex-1 min-w-0">
            <span className="text-[11px] uppercase font-extrabold tracking-wider text-amber-300">
              {enterprise.categoryLabel}
            </span>
            <h1 className="text-xl sm:text-3xl font-black truncate">{enterprise.name}</h1>
            <p className="text-xs text-slate-200 flex items-center gap-1.5 mt-0.5">
              <MapPin className="w-3.5 h-3.5 text-orange-400" />
              <span>{enterprise.address}</span>
            </p>
          </div>
        </div>
      </div>

      {/* Store Info Ribbon */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4">
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-200/80 flex flex-wrap items-center justify-between gap-4 mb-6">
          <div className="flex flex-wrap items-center gap-4 text-xs font-semibold text-slate-700">
            <div className="flex items-center gap-1">
              <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
              <strong className="text-slate-900">{enterprise.rating}</strong>
              <span className="text-slate-400">({enterprise.reviewCount} avis)</span>
            </div>

            <div className="flex items-center gap-1.5 text-slate-600">
              <Clock className="w-4 h-4 text-slate-400" />
              <span>Préparation : <strong>{enterprise.deliveryTimeMin}</strong></span>
            </div>

            <div className="flex items-center gap-1.5 text-slate-600">
              <Bike className="w-4 h-4 text-orange-500" />
              <span>Livraison : <strong>{enterprise.deliveryFee.toLocaleString()} FCFA</strong></span>
            </div>

            <div className="flex items-center gap-1.5 text-slate-600">
              <Phone className="w-4 h-4 text-slate-400" />
              <span>{enterprise.phone}</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {enterprise.isOpen ? (
              <span className="inline-flex items-center gap-1 text-xs font-extrabold px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                <CheckCircle className="w-3.5 h-3.5 text-emerald-600" />
                <span>Ouvert aux commandes</span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 text-xs font-bold px-3 py-1 rounded-full bg-slate-100 text-slate-600 border border-slate-200">
                <span>Fermé temporairement</span>
              </span>
            )}

            {/* Direct Link to Enterprise Management Dashboard */}
            <button
              type="button"
              id="btn-open-enterprise-dashboard-from-detail"
              onClick={() => {
                loginAsRole('entreprise');
                navigateTo('enterprise_space');
              }}
              className="inline-flex items-center gap-1.5 text-xs font-black px-3.5 py-1.5 rounded-full bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-500 hover:to-amber-500 text-white shadow-xs hover:shadow-md transition-all cursor-pointer border border-amber-300/40"
              title="Accéder au tableau de bord de gestion et aux livreurs de cette entreprise"
            >
              <Building2 className="w-3.5 h-3.5" />
              <span>Tableau de bord Entreprise &gt;</span>
            </button>
          </div>
        </div>

        {/* Enterprise Description */}
        <div className="bg-amber-50/70 border border-amber-200/70 rounded-2xl p-4 text-xs sm:text-sm text-slate-700 mb-6 flex items-start gap-3">
          <Info className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
          <p className="leading-relaxed">{enterprise.description}</p>
        </div>

        {/* Category Filter within Store */}
        {productCategories.length > 1 && (
          <div className="flex items-center gap-2 overflow-x-auto pb-3 mb-6 scrollbar-none">
            {productCategories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all border ${
                  selectedCategory === cat
                    ? 'bg-orange-600 text-white border-orange-600 shadow-sm'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        )}

        {/* Products Grid */}
        <div className="mb-8">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-4">
            <div>
              <h2 className="text-lg font-black text-slate-900 tracking-tight flex items-center gap-2">
                <span>Produits disponibles</span>
                <span className="text-xs font-bold text-slate-500 bg-slate-100 px-2.5 py-0.5 rounded-full border border-slate-200">
                  {filteredProducts.length} articles
                </span>
              </h2>
            </div>

            {/* Direct Action Buttons: Entrer et ajouter vos produits > */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setSelectedEnterpriseId(enterprise.id);
                  navigateTo('enterprise_add_products');
                }}
                className="flex items-center gap-1.5 px-4 py-2 bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-500 hover:to-amber-500 text-white rounded-xl text-xs sm:text-sm font-black shadow-md transition-all active:scale-95 cursor-pointer border border-amber-300/40"
              >
                <Sparkles className="w-4 h-4 text-amber-200 animate-pulse" />
                <span>Entrer et ajouter vos produits &gt;</span>
              </button>

              <button
                type="button"
                onClick={() => setIsAiCageModalOpen(true)}
                className="flex items-center gap-1.5 px-3 py-2 bg-slate-900 hover:bg-slate-800 text-amber-300 rounded-xl text-xs font-black shadow-xs transition-all active:scale-95 cursor-pointer border border-amber-400/30"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>➕ de cages</span>
              </button>
            </div>
          </div>

          {filteredProducts.length === 0 ? (
            <div className="bg-white rounded-3xl p-8 sm:p-12 text-center border border-slate-200 shadow-sm space-y-6">
              <div className="w-16 h-16 rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-center mx-auto text-amber-600">
                <Package className="w-8 h-8" />
              </div>

              <div className="space-y-1.5 max-w-md mx-auto">
                <h3 className="font-black text-slate-900 text-base sm:text-lg">
                  Aucun produit dans ce catalogue pour le moment
                </h3>
                <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
                  Cette entreprise n'a pas encore ajouté ses fiches produits ou ils sont actuellement indisponibles.
                </p>
              </div>

              {/* Prominent Action Buttons on Empty Store */}
              <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedEnterpriseId(enterprise.id);
                    navigateTo('enterprise_add_products');
                  }}
                  className="w-full sm:w-auto px-6 py-3.5 bg-gradient-to-r from-orange-600 via-amber-500 to-orange-600 hover:from-orange-500 hover:to-amber-400 text-white font-black text-sm sm:text-base rounded-2xl shadow-xl hover:shadow-2xl transition-all active:scale-95 flex items-center justify-center gap-2.5 cursor-pointer border border-amber-300/40"
                >
                  <Sparkles className="w-5 h-5 text-amber-200" />
                  <span>Entrer et ajouter vos produits &gt;</span>
                </button>

                <button
                  type="button"
                  onClick={() => setIsAiCageModalOpen(true)}
                  className="w-full sm:w-auto px-5 py-3.5 bg-slate-900 hover:bg-slate-800 text-amber-300 font-black text-xs sm:text-sm rounded-2xl shadow-md transition-all active:scale-95 flex items-center justify-center gap-2 cursor-pointer border border-amber-400/30"
                >
                  <Plus className="w-4 h-4" />
                  <span>➕ de cages (IA BFLV)</span>
                </button>
              </div>

              <p className="text-[11px] text-slate-400">
                Accessible aux gérants et utilisateurs pour configurer les articles, photos, tarifs et consignes.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredProducts.map((product, idx) => {
                const currentQty = quantities[product.id] || 1;
                const isEmptyCage = product.isEmptyCage || (!product.name && !product.image && product.price === 0);
                const cageIndex = product.cageNumber || idx + 1;

                if (isEmptyCage) {
                  return (
                    <div
                      key={product.id}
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
                          Prête pour votre propre photo, tarif et consignes de vente.
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          setEditingProduct(product);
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
                    key={product.id}
                    className="bg-white rounded-2xl border border-slate-200/90 shadow-xs hover:shadow-md transition-all flex flex-col justify-between overflow-hidden"
                  >
                    <div>
                      {/* Product Image */}
                      <div className="relative h-44 w-full bg-slate-100 overflow-hidden group/img">
                        <img
                          src={product.image}
                          alt={product.name}
                          className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                        />
                        <div className="absolute top-3 left-3 bg-white/90 backdrop-blur-xs px-2.5 py-0.5 rounded-full text-[10px] font-bold text-slate-700 shadow-xs">
                          {product.category}
                        </div>
                        {product.stock > 0 ? (
                          <div className="absolute top-3 right-3 bg-emerald-500 text-white px-2 py-0.5 rounded-full text-[10px] font-extrabold shadow-xs">
                            En stock ({product.stock})
                          </div>
                        ) : (
                          <div className="absolute top-3 right-3 bg-red-500 text-white px-2 py-0.5 rounded-full text-[10px] font-bold shadow-xs">
                            Épuisé
                          </div>
                        )}

                        {/* Quick Edit / Camera Button on Image */}
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setEditingProduct(product);
                            setIsEditModalOpen(true);
                          }}
                          className="absolute bottom-2.5 right-2.5 bg-black/75 hover:bg-orange-600 text-white px-2.5 py-1.5 rounded-xl text-[10px] font-black shadow-lg backdrop-blur-xs flex items-center gap-1.5 border border-white/20 transition-all cursor-pointer hover:scale-105"
                          title="Modifier la photo ou la fiche"
                        >
                          <Camera className="w-3.5 h-3.5 text-amber-300" />
                          <span>Photo / Modifier</span>
                        </button>
                      </div>

                      {/* Info */}
                      <div className="p-4">
                        <div className="flex items-start justify-between gap-2 mb-1">
                          <h3 className="font-extrabold text-sm text-slate-900 leading-snug">
                            {product.name}
                          </h3>
                        </div>

                        <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed mb-3">
                          {product.description}
                        </p>

                        {/* Seller Safety Instructions & Guidelines */}
                        <div className="p-2.5 bg-amber-50/80 rounded-xl border border-amber-200/80 text-[11px] space-y-1 mb-3">
                          <div className="flex items-center gap-1 font-black text-amber-900">
                            <ShieldCheck className="w-3.5 h-3.5 text-amber-600" />
                            <span>{localizedConsignes.safetyTitle} :</span>
                          </div>
                          <p className="text-slate-700 text-[10px] leading-relaxed">
                            {product.safetyInstructions || localizedConsignes.pinSecurityDesc}
                          </p>
                        </div>

                        <div className="flex items-baseline gap-1 mb-2">
                          <span className="text-base font-black text-orange-600">
                            {product.price.toLocaleString()}
                          </span>
                          <span className="text-xs font-bold text-slate-600">FCFA</span>
                        </div>
                      </div>
                    </div>

                    {/* Actions: Commander (Direct Security Flow) + Add to Cart */}
                    <div className="p-4 pt-0 space-y-2">
                      {/* Direct Order Button */}
                      <button
                        type="button"
                        onClick={() => setDirectOrderProduct(product)}
                        disabled={!product.isAvailable || product.stock <= 0}
                        className="w-full py-2.5 px-3 bg-slate-900 hover:bg-slate-800 disabled:opacity-50 text-white font-black text-xs rounded-xl shadow-md flex items-center justify-center gap-1.5 transition-all cursor-pointer group"
                      >
                        <Zap className="w-3.5 h-3.5 text-amber-400 group-hover:scale-110 transition-transform" />
                        <span>{t('cart.order_now', 'Commander')} ({localizedConsignes.statusLabelVerified})</span>
                      </button>

                      <div className="flex items-center gap-2 pt-2 border-t border-slate-100">
                        {/* Quantity selector */}
                        <div className="flex items-center border border-slate-200 rounded-xl bg-slate-50 p-0.5">
                          <button
                            type="button"
                            onClick={() => handleQuantityChange(product.id, -1)}
                            className="p-1 text-slate-600 hover:text-orange-600 rounded-lg"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="px-2 text-xs font-black text-slate-800 min-w-5 text-center">
                            {currentQty}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleQuantityChange(product.id, 1)}
                            className="p-1 text-slate-600 hover:text-orange-600 rounded-lg"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        {/* Add to Cart Button */}
                        <button
                          type="button"
                          onClick={() => handleAddToCart(product)}
                          disabled={!product.isAvailable || product.stock <= 0}
                          className="flex-1 bg-orange-600 hover:bg-orange-700 disabled:opacity-50 text-white font-bold text-xs py-2 px-2.5 rounded-xl shadow-xs transition-all active:scale-95 flex items-center justify-center gap-1 cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Ajouter Panier</span>
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Product Edit & Camera Modal */}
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

      {/* Direct Order Security Verification Modal */}
      {directOrderProduct && (
        <DirectOrderSecurityModal
          isOpen={true}
          onClose={() => setDirectOrderProduct(null)}
          product={directOrderProduct}
          enterprise={enterprise}
          quantity={quantities[directOrderProduct.id] || 1}
        />
      )}

      {/* AI Cage addition modal (+10, +20, +30, +40) */}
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
                  <span>Génération instantanée pour {enterprise.name}</span>
                </p>
                <p className="text-slate-600 text-[11px] leading-relaxed">
                  L'intelligence artificielle BFLV va créer le nombre choisi de cages blanches prêtes à recevoir vos photos et vos consignes sur votre boutique.
                </p>
              </div>

              {/* The 4 Core Selection Buttons: +10, +20, +30, +40 */}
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
    </div>
  );
};
