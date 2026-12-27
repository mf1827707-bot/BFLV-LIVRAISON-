import React, { useState, useRef, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { Product, Enterprise } from '../types';
import { ProductEditModal } from './ProductEditModal';
import {
  ArrowLeft,
  Bot,
  Sparkles,
  Plus,
  Package,
  Layers,
  Camera,
  Upload,
  DollarSign,
  ShieldCheck,
  AlertTriangle,
  CheckCircle2,
  Sliders,
  Image as ImageIcon,
  FileText,
  Info,
  Check,
  X,
  ChevronRight,
  TrendingUp,
} from 'lucide-react';

export const EnterpriseAddProductsScreen: React.FC = () => {
  const {
    currentUser,
    enterprises,
    products,
    selectedEnterpriseId,
    setSelectedEnterpriseId,
    addProduct,
    addEmptyCages,
    updateProduct,
    deleteProduct,
    selectedCountry,
    showToast,
    navigateTo,
  } = useApp();

  // Find the active enterprise
  const currentEnterprise: Enterprise = useMemo(() => {
    if (selectedEnterpriseId) {
      const found = enterprises.find((e) => e.id === selectedEnterpriseId);
      if (found) return found;
    }
    if (currentUser?.enterpriseId) {
      const found = enterprises.find((e) => e.id === currentUser.enterpriseId);
      if (found) return found;
    }
    return enterprises[0] || {
      id: 'ent_default',
      ownerId: currentUser?.id || 'usr_default',
      name: 'Mon Entreprise BFLV',
      logo: 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=200&auto=format&fit=crop&q=80',
      coverImage: 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=800&auto=format&fit=crop&q=80',
      description: 'Commerce partenaire officiel BFLV',
      category: 'autre' as const,
      categoryLabel: 'Commerce',
      city: 'Dakar',
      district: 'Centre',
      address: 'Avenue Principale',
      phone: '+221 77 000 00 00',
      rating: 5.0,
      reviewCount: 1,
      deliveryTimeMin: '20-35 min',
      deliveryFee: 1000,
      isOpen: true,
      isVerified: true,
      productCount: 0,
      coordinates: { lat: 14.71, lng: -17.46 },
    };
  }, [selectedEnterpriseId, currentUser, enterprises]);

  const currencySymbol = currentEnterprise.currency || selectedCountry?.currencySymbol || 'FCFA';

  // Filter products for this enterprise
  const enterpriseProducts = useMemo(() => {
    return products.filter((p) => p.enterpriseId === currentEnterprise.id);
  }, [products, currentEnterprise.id]);

  // State management
  const [filterType, setFilterType] = useState<'all' | 'empty' | 'filled' | 'out'>('all');
  const [isAiCageModalOpen, setIsAiCageModalOpen] = useState(false);
  const [selectedCageQuantity, setSelectedCageQuantity] = useState<number>(10);
  const [customCageQuantity, setCustomCageQuantity] = useState<string>('');
  const [isCustomQty, setIsCustomQty] = useState(false);

  // Edit / Add modal state
  const [activeEditingProduct, setActiveEditingProduct] = useState<Product | null>(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  // Direct Quick Add form state
  const [isQuickAddOpen, setIsQuickAddOpen] = useState(false);
  const [quickForm, setQuickForm] = useState({
    name: '',
    category: currentEnterprise.categoryLabel || 'Général',
    price: '',
    stock: '25',
    image: '',
    description: '',
    safetyInstructions: '',
    sellerNotes: '',
  });

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const cameraInputRef = useRef<HTMLInputElement | null>(null);

  // Cage counts
  const emptyCages = enterpriseProducts.filter((p) => p.isEmptyCage || (!p.name && !p.image && p.price === 0));
  const filledProducts = enterpriseProducts.filter((p) => !p.isEmptyCage && (p.name || p.image || p.price > 0));
  const outOfStockProducts = filledProducts.filter((p) => p.stock === 0);

  // Filtered list
  const displayedProducts = useMemo(() => {
    switch (filterType) {
      case 'empty':
        return emptyCages;
      case 'filled':
        return filledProducts;
      case 'out':
        return outOfStockProducts;
      case 'all':
      default:
        return enterpriseProducts;
    }
  }, [filterType, emptyCages, filledProducts, outOfStockProducts, enterpriseProducts]);

  // Handle cage additions from AI prompt
  const handleConfirmAddCages = () => {
    const qty = isCustomQty ? parseInt(customCageQuantity, 10) : selectedCageQuantity;
    if (!qty || isNaN(qty) || qty <= 0) {
      showToast('Veuillez spécifier un nombre valide de cages.');
      return;
    }
    if (qty > 200) {
      showToast('Maximum 200 cages en une seule fois pour garantir la fluidité.');
      return;
    }

    addEmptyCages(currentEnterprise.id, qty);
    setIsAiCageModalOpen(false);
    setIsCustomQty(false);
    setCustomCageQuantity('');
    // Switch filter to show all or empty cages so the vendor sees their new slots
    setFilterType('empty');
  };

  // Direct image file upload
  const handleQuickImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 10 * 1024 * 1024) {
        showToast('Image trop lourde (max 10 Mo).');
        return;
      }
      const reader = new FileReader();
      reader.onload = (event) => {
        const base64 = event.target?.result as string;
        if (base64) {
          setQuickForm((prev) => ({ ...prev, image: base64 }));
          showToast('📸 Photo du produit chargée avec succès !');
        }
      };
      reader.readAsDataURL(file);
    }
  };

  // Submit Quick Add Form
  const handleQuickFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickForm.name.trim()) {
      showToast('Veuillez indiquer le nom du produit.');
      return;
    }
    const priceNum = parseFloat(quickForm.price);
    if (isNaN(priceNum) || priceNum < 0) {
      showToast('Veuillez entrer un prix valide.');
      return;
    }
    const stockNum = parseInt(quickForm.stock, 10) || 10;

    // Check if there is an empty cage to fill first, otherwise add new
    if (emptyCages.length > 0) {
      const targetCage = emptyCages[0];
      updateProduct({
        ...targetCage,
        name: quickForm.name.trim(),
        category: quickForm.category,
        price: priceNum,
        stock: stockNum,
        image: quickForm.image || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=700&auto=format&fit=crop&q=80',
        description: quickForm.description.trim() || `Produit officiel proposé par ${currentEnterprise.name}`,
        safetyInstructions: quickForm.safetyInstructions.trim() || 'Conserver dans un endroit sec et manipuler avec soin.',
        sellerNotes: quickForm.sellerNotes.trim(),
        isEmptyCage: false,
        isAvailable: true,
      });
      showToast(`✅ Cage #${targetCage.cageNumber || 1} configurée avec "${quickForm.name}" !`);
    } else {
      addProduct({
        enterpriseId: currentEnterprise.id,
        name: quickForm.name.trim(),
        category: quickForm.category,
        price: priceNum,
        stock: stockNum,
        image: quickForm.image || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=700&auto=format&fit=crop&q=80',
        description: quickForm.description.trim() || `Produit officiel proposé par ${currentEnterprise.name}`,
        safetyInstructions: quickForm.safetyInstructions.trim() || 'Conserver dans un endroit sec et manipuler avec soin.',
        sellerNotes: quickForm.sellerNotes.trim(),
        isEmptyCage: false,
        isAvailable: true,
        currency: currencySymbol,
      });
      showToast(`✅ Nouveau produit "${quickForm.name}" ajouté à votre catalogue !`);
    }

    // Reset quick form
    setQuickForm({
      name: '',
      category: currentEnterprise.categoryLabel || 'Général',
      price: '',
      stock: '25',
      image: '',
      description: '',
      safetyInstructions: '',
      sellerNotes: '',
    });
    setIsQuickAddOpen(false);
  };

  // Open modal to configure a specific empty or existing cage
  const handleOpenConfigForCage = (prod: Product) => {
    setActiveEditingProduct(prod);
    setIsEditModalOpen(true);
  };

  return (
    <div className="min-h-screen bg-slate-50 pb-24 animate-in fade-in">
      {/* Top Header Bar */}
      <div className="bg-white border-b border-slate-200 sticky top-0 z-30 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigateTo('enterprise_space')}
              className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors cursor-pointer flex items-center gap-1 text-xs font-bold"
              title="Retour au Tableau de Bord"
            >
              <ArrowLeft className="w-4 h-4" />
              <span className="hidden sm:inline">Tableau de bord</span>
            </button>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base sm:text-lg font-black text-slate-900 leading-tight">
                  Atelier Produits & Gestion des Cages
                </h1>
                <span className="bg-orange-100 text-orange-800 text-[10px] font-black px-2 py-0.5 rounded-full border border-orange-200 uppercase">
                  IA BFLV
                </span>
              </div>
              <p className="text-[11px] text-slate-500 font-medium">
                {currentEnterprise.name} &bull; {currentEnterprise.city} ({enterpriseProducts.length} cages d'inventaire)
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsAiCageModalOpen(true)}
              className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 text-white text-xs font-black shadow-md flex items-center gap-1.5 cursor-pointer transition-all active:scale-95"
            >
              <Plus className="w-4 h-4" />
              <span>➕ de cages</span>
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        {/* AI BFLV Guidance & Direct Action Hero Banner */}
        <div className="bg-gradient-to-r from-slate-900 via-orange-950 to-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden">
          <div className="absolute -right-10 -bottom-10 w-80 h-80 bg-orange-500/15 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <div className="flex items-center gap-2">
                <span className="px-3 py-1 rounded-full bg-orange-500/25 text-amber-300 border border-orange-500/30 text-xs font-black tracking-wide flex items-center gap-1.5">
                  <Bot className="w-4 h-4 text-amber-400" />
                  <span>INTELLIGENCE ARTIFICIELLE BFLV &bull; GESTION DE STOCK</span>
                </span>
                <span className="text-xs text-slate-400 font-semibold">• Actif</span>
              </div>

              <h2 className="text-xl sm:text-2xl lg:text-3xl font-black tracking-tight text-white">
                Ajoutez vos Produits, Photos, Prix & Consignes
              </h2>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                L'IA BFLV organise votre stock par <strong className="text-white">cages d'inventaire</strong>. Vous pouvez augmenter vos cages en 1 clic (+10, +20, +30, +40) pour les entreprises avec un gros volume de stock. Les cages sont laissées blanches et prêtes pour vos propres photos et consignes.
              </p>
            </div>

            {/* Quick Action Group */}
            <div className="flex flex-col sm:flex-row gap-3">
              <button
                type="button"
                onClick={() => setIsQuickAddOpen(true)}
                className="px-5 py-3 bg-orange-600 hover:bg-orange-500 text-white font-black text-xs sm:text-sm rounded-2xl shadow-lg transition-all active:scale-95 flex items-center justify-center gap-2 cursor-pointer border border-orange-400/30"
              >
                <Plus className="w-4 h-4" />
                <span>Ajouter un produit immédiatement</span>
              </button>

              <button
                type="button"
                onClick={() => setIsAiCageModalOpen(true)}
                className="px-5 py-3 bg-white/10 hover:bg-white/20 text-amber-300 font-black text-xs sm:text-sm rounded-2xl border border-amber-400/30 shadow-md transition-all active:scale-95 flex items-center justify-center gap-2 cursor-pointer"
              >
                <Sparkles className="w-4 h-4 text-amber-400" />
                <span>➕ de cages (Demander à l'IA)</span>
              </button>
            </div>
          </div>

          {/* Quick Metrics Bar */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6 pt-6 border-t border-white/10 text-xs">
            <div className="bg-white/5 p-3 rounded-xl border border-white/10">
              <span className="text-slate-400 font-bold block text-[10px] uppercase">Total Cages</span>
              <span className="text-lg font-black text-white">{enterpriseProducts.length} cages</span>
            </div>
            <div className="bg-white/5 p-3 rounded-xl border border-white/10">
              <span className="text-slate-400 font-bold block text-[10px] uppercase">⚪ Cages Blanches Vides</span>
              <span className="text-lg font-black text-amber-300">{emptyCages.length} à remplir</span>
            </div>
            <div className="bg-white/5 p-3 rounded-xl border border-white/10">
              <span className="text-slate-400 font-bold block text-[10px] uppercase">🟢 Produits en Vente</span>
              <span className="text-lg font-black text-emerald-400">{filledProducts.length} actifs</span>
            </div>
            <div className="bg-white/5 p-3 rounded-xl border border-white/10">
              <span className="text-slate-400 font-bold block text-[10px] uppercase">🔴 Ruptures de stock</span>
              <span className="text-lg font-black text-rose-400">{outOfStockProducts.length} alertes</span>
            </div>
          </div>
        </div>

        {/* Filter Pills & Controls */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setFilterType('all')}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                filterType === 'all'
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              Toutes les cages ({enterpriseProducts.length})
            </button>

            <button
              onClick={() => setFilterType('empty')}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                filterType === 'empty'
                  ? 'bg-amber-600 text-white shadow-xs'
                  : 'bg-amber-50 text-amber-900 border border-amber-200 hover:bg-amber-100'
              }`}
            >
              <span>⚪ Cages Blanches Vides ({emptyCages.length})</span>
            </button>

            <button
              onClick={() => setFilterType('filled')}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                filterType === 'filled'
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'bg-emerald-50 text-emerald-900 border border-emerald-200 hover:bg-emerald-100'
              }`}
            >
              <span>🟢 Cages Remplies ({filledProducts.length})</span>
            </button>

            {outOfStockProducts.length > 0 && (
              <button
                onClick={() => setFilterType('out')}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                  filterType === 'out'
                    ? 'bg-rose-600 text-white shadow-xs'
                    : 'bg-rose-50 text-rose-900 border border-rose-200 hover:bg-rose-100'
                }`}
              >
                <span>🔴 En Rupture ({outOfStockProducts.length})</span>
              </button>
            )}
          </div>

          <button
            onClick={() => setIsAiCageModalOpen(true)}
            className="text-xs font-black text-orange-600 hover:text-orange-700 flex items-center gap-1 cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Besoin de plus d'emplacements ? ➕ de cages</span>
          </button>
        </div>

        {/* Quick Add Product Card / Drawer if opened */}
        {isQuickAddOpen && (
          <div className="bg-white rounded-3xl p-6 sm:p-8 border-2 border-orange-500/40 shadow-xl space-y-6 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-orange-100 text-orange-600 flex items-center justify-center font-black">
                  <Package className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-black text-slate-900">
                    Configuration d'un Nouveau Produit d'Entreprise
                  </h3>
                  <p className="text-xs text-slate-500">
                    Renseignez vos photos réelles, le prix et les consignes particulières du produit.
                  </p>
                </div>
              </div>

              <button
                onClick={() => setIsQuickAddOpen(false)}
                className="p-2 rounded-xl hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleQuickFormSubmit} className="space-y-5">
              {/* Photo Upload Section */}
              <div className="space-y-2">
                <label className="block text-xs font-extrabold text-slate-700 uppercase tracking-wide">
                  1. Photo du Produit (Votre propre photo)
                </label>
                <div className="flex flex-col sm:flex-row items-center gap-4 p-4 rounded-2xl bg-slate-50 border border-slate-200">
                  {quickForm.image ? (
                    <div className="relative w-32 h-32 rounded-2xl overflow-hidden border border-slate-300 shadow-sm flex-shrink-0 bg-white">
                      <img
                        src={quickForm.image}
                        alt="Aperçu"
                        className="w-full h-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => setQuickForm((prev) => ({ ...prev, image: '' }))}
                        className="absolute top-1 right-1 p-1 bg-red-600 text-white rounded-full shadow-md hover:bg-red-700 cursor-pointer"
                        title="Supprimer la photo"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ) : (
                    <div className="w-32 h-32 rounded-2xl bg-white border-2 border-dashed border-slate-300 flex flex-col items-center justify-center text-slate-400 p-2 text-center flex-shrink-0">
                      <Camera className="w-8 h-8 text-slate-300 mb-1" />
                      <span className="text-[10px] font-bold">Aucune photo</span>
                      <span className="text-[9px] text-slate-400">Cage blanche</span>
                    </div>
                  )}

                  <div className="space-y-2 flex-1 w-full">
                    <p className="text-xs text-slate-600 leading-relaxed">
                      Prenez une photo en direct avec votre appareil photo ou importez une image depuis votre galerie de téléphone ou ordinateur.
                    </p>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => cameraInputRef.current?.click()}
                        className="px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 cursor-pointer shadow-xs"
                      >
                        <Camera className="w-4 h-4 text-amber-400" />
                        <span>Prendre une photo (Appareil)</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="px-3.5 py-2 bg-white border border-slate-300 hover:bg-slate-100 text-slate-700 text-xs font-bold rounded-xl flex items-center gap-1.5 cursor-pointer shadow-xs"
                      >
                        <Upload className="w-4 h-4 text-orange-600" />
                        <span>Importer un fichier</span>
                      </button>
                    </div>
                    {/* Hidden inputs */}
                    <input
                      ref={cameraInputRef}
                      type="file"
                      accept="image/*"
                      capture="environment"
                      onChange={handleQuickImageUpload}
                      className="hidden"
                    />
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleQuickImageUpload}
                      className="hidden"
                    />
                  </div>
                </div>
              </div>

              {/* Product Info Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-extrabold text-slate-700 mb-1">
                    Nom du Produit *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Ex: Sac de Ciment 50kg, Baguette de Pain, Ordinateur Pro..."
                    value={quickForm.name}
                    onChange={(e) => setQuickForm({ ...quickForm, name: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-semibold focus:ring-2 focus:ring-orange-500 focus:border-transparent outline-hidden"
                  />
                </div>

                <div>
                  <label className="block text-xs font-extrabold text-slate-700 mb-1">
                    Catégorie
                  </label>
                  <input
                    type="text"
                    placeholder="Ex: Matériaux, Alimentation, High-Tech..."
                    value={quickForm.category}
                    onChange={(e) => setQuickForm({ ...quickForm, category: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-semibold focus:ring-2 focus:ring-orange-500 focus:border-transparent outline-hidden"
                  />
                </div>

                <div>
                  <label className="block text-xs font-extrabold text-slate-700 mb-1">
                    Prix de vente ({currencySymbol}) *
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      required
                      min="0"
                      step="any"
                      placeholder="Ex: 5000"
                      value={quickForm.price}
                      onChange={(e) => setQuickForm({ ...quickForm, price: e.target.value })}
                      className="w-full px-3.5 py-2.5 pl-9 rounded-xl border border-slate-300 text-sm font-black focus:ring-2 focus:ring-orange-500 focus:border-transparent outline-hidden"
                    />
                    <DollarSign className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-extrabold text-slate-700 mb-1">
                    Stock Initial (Quantité disponible)
                  </label>
                  <input
                    type="number"
                    min="0"
                    placeholder="Ex: 50"
                    value={quickForm.stock}
                    onChange={(e) => setQuickForm({ ...quickForm, stock: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-bold focus:ring-2 focus:ring-orange-500 focus:border-transparent outline-hidden"
                  />
                </div>
              </div>

              {/* Consignes du Produit (Crucial User Requirement) */}
              <div className="p-4 rounded-2xl bg-indigo-50/70 border border-indigo-200/80 space-y-3">
                <div className="flex items-center gap-2 text-indigo-950 font-black text-xs uppercase tracking-wide">
                  <ShieldCheck className="w-4 h-4 text-indigo-600" />
                  <span>Consignes du Produit, Sécurité & Manipulation</span>
                </div>
                <p className="text-xs text-indigo-800 leading-relaxed">
                  Indiquez au livreur et au client comment manipuler ce produit (ex: "Manipuler avec soin", "Maintenir au frais", "Produit fragile", "Vérifier le sceau de garantie à la livraison").
                </p>
                <textarea
                  rows={2}
                  placeholder="Ex: Consignes de transport : Manipuler debout, ne pas empiler plus de 3 colis. Consigne client : Conserver à température ambiante."
                  value={quickForm.safetyInstructions}
                  onChange={(e) => setQuickForm({ ...quickForm, safetyInstructions: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-indigo-200 text-xs text-slate-800 font-medium focus:ring-2 focus:ring-indigo-500 outline-hidden"
                />
              </div>

              {/* Description */}
              <div>
                <label className="block text-xs font-extrabold text-slate-700 mb-1">
                  Description commerciale courte
                </label>
                <textarea
                  rows={2}
                  placeholder="Description détaillée pour les clients sur la boutique..."
                  value={quickForm.description}
                  onChange={(e) => setQuickForm({ ...quickForm, description: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs text-slate-800 font-medium focus:ring-2 focus:ring-orange-500 outline-hidden"
                />
              </div>

              {/* Submit Buttons */}
              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsQuickAddOpen(false)}
                  className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-colors cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-orange-600 hover:bg-orange-500 text-white text-xs font-black shadow-md transition-all active:scale-95 cursor-pointer flex items-center gap-1.5"
                >
                  <Check className="w-4 h-4" />
                  <span>Enregistrer le Produit dans la Boutique</span>
                </button>
              </div>
            </form>
          </div>
        )}

        {/* The Cages & Products Grid */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-black text-slate-900 uppercase tracking-wide flex items-center gap-2">
              <Layers className="w-4 h-4 text-orange-600" />
              <span>Inventaire des Cages ({displayedProducts.length})</span>
            </h3>
            <span className="text-xs text-slate-500 font-medium">
              Cliquez sur une cage blanche pour configurer son produit
            </span>
          </div>

          {displayedProducts.length === 0 ? (
            <div className="bg-white rounded-3xl p-12 text-center border border-dashed border-slate-300 space-y-4">
              <div className="w-14 h-14 rounded-2xl bg-amber-50 border border-amber-200 text-amber-600 flex items-center justify-center mx-auto">
                <Layers className="w-7 h-7" />
              </div>
              <div className="max-w-md mx-auto space-y-1">
                <h4 className="font-black text-base text-slate-900">
                  Aucune cage dans ce filtre
                </h4>
                <p className="text-xs text-slate-500">
                  Vous pouvez ajouter des cages blanches d'inventaire supplémentaires en demandant à l'IA BFLV.
                </p>
              </div>
              <button
                onClick={() => setIsAiCageModalOpen(true)}
                className="px-4 py-2 bg-orange-600 text-white text-xs font-bold rounded-xl shadow-md cursor-pointer hover:bg-orange-500"
              >
                ➕ Ajouter des cages d'inventaire
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {displayedProducts.map((prod, index) => {
                const isEmpty = prod.isEmptyCage || (!prod.name && !prod.image && prod.price === 0);
                const isOutOfStock = !isEmpty && prod.stock === 0;
                const isLowStock = !isEmpty && prod.stock > 0 && prod.stock <= 5;
                const cageIndex = prod.cageNumber || index + 1;

                if (isEmpty) {
                  // Clean White Empty Cage as requested
                  return (
                    <div
                      key={prod.id}
                      className="bg-white rounded-2xl border-2 border-dashed border-slate-300 hover:border-orange-500 hover:shadow-lg transition-all p-5 flex flex-col justify-between min-h-[280px] group relative"
                    >
                      {/* Top Cage Number & Badge */}
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-black text-slate-700 bg-slate-100 px-2.5 py-1 rounded-lg border border-slate-200 font-mono">
                          Cage #{cageIndex}
                        </span>
                        <span className="text-[10px] font-bold text-amber-700 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full">
                          ⚪ Emplacement Libre
                        </span>
                      </div>

                      {/* Middle Empty Canvas (White, No Poster) */}
                      <div className="my-auto py-6 text-center space-y-2">
                        <div className="w-12 h-12 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-center mx-auto text-slate-400 group-hover:text-orange-600 group-hover:bg-orange-50 transition-colors">
                          <Camera className="w-6 h-6" />
                        </div>
                        <div className="text-xs font-black text-slate-800">
                          Cage d'Inventaire Blanche
                        </div>
                        <p className="text-[11px] text-slate-400 max-w-[180px] mx-auto">
                          Prête pour votre propre photo de produit, tarif et consignes.
                        </p>
                      </div>

                      {/* Configure Button */}
                      <button
                        type="button"
                        onClick={() => handleOpenConfigForCage(prod)}
                        className="w-full py-2.5 px-3 bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-500 hover:to-amber-500 text-white rounded-xl text-xs font-black shadow-md flex items-center justify-center gap-1.5 transition-all active:scale-95 cursor-pointer"
                      >
                        <Plus className="w-4 h-4" />
                        <span>Mettre mon produit</span>
                      </button>
                    </div>
                  );
                }

                // Filled Product Card
                return (
                  <div
                    key={prod.id}
                    className={`bg-white rounded-2xl border overflow-hidden shadow-xs flex flex-col justify-between group transition-all ${
                      isOutOfStock
                        ? 'border-red-300 ring-2 ring-red-100'
                        : isLowStock
                        ? 'border-amber-300 ring-2 ring-amber-100'
                        : 'border-slate-200 hover:shadow-md'
                    }`}
                  >
                    <div>
                      {/* Image Frame */}
                      <div className="relative h-44 w-full bg-slate-100 overflow-hidden">
                        <img
                          src={prod.image}
                          alt={prod.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />

                        {/* Top Overlay Badges */}
                        <div className="absolute top-2 left-2 flex flex-col gap-1">
                          <span className="text-[10px] font-black text-white bg-black/75 backdrop-blur-xs px-2 py-0.5 rounded-md font-mono shadow-sm">
                            Cage #{cageIndex}
                          </span>

                          {isOutOfStock ? (
                            <span className="bg-red-600 text-white text-[9px] font-black px-2 py-0.5 rounded-full shadow-md uppercase">
                              🔴 Rupture (0)
                            </span>
                          ) : isLowStock ? (
                            <span className="bg-amber-500 text-white text-[9px] font-black px-2 py-0.5 rounded-full shadow-md uppercase flex items-center gap-1">
                              <AlertTriangle className="w-2.5 h-2.5" />
                              <span>Stock Faible ({prod.stock})</span>
                            </span>
                          ) : (
                            <span className="bg-emerald-600 text-white text-[9px] font-black px-2 py-0.5 rounded-full shadow-md uppercase">
                              En Stock ({prod.stock})
                            </span>
                          )}
                        </div>

                        {/* Direct Edit Photo Button */}
                        <button
                          type="button"
                          onClick={() => handleOpenConfigForCage(prod)}
                          className="absolute bottom-2 right-2 bg-black/80 hover:bg-orange-600 text-white px-2.5 py-1 rounded-lg text-[10px] font-black shadow-md flex items-center gap-1 backdrop-blur-xs transition-all cursor-pointer"
                        >
                          <Camera className="w-3 h-3 text-amber-300" />
                          <span>Modifier / Photo</span>
                        </button>
                      </div>

                      {/* Info Body */}
                      <div className="p-4 space-y-2">
                        <div>
                          <span className="text-[10px] font-bold text-orange-600 uppercase tracking-wide">
                            {prod.category}
                          </span>
                          <h4 className="font-bold text-sm text-slate-900 line-clamp-1">
                            {prod.name}
                          </h4>
                          <div className="text-sm font-black text-slate-900 mt-0.5">
                            {prod.price.toLocaleString()} {currencySymbol}
                          </div>
                        </div>

                        {/* Consignes du Produit Badge if present */}
                        {prod.safetyInstructions && (
                          <div className="p-2 rounded-xl bg-indigo-50/80 border border-indigo-100 text-[11px] text-indigo-900 leading-tight">
                            <span className="font-black flex items-center gap-1 text-[10px] text-indigo-700 uppercase">
                              <ShieldCheck className="w-3 h-3" />
                              <span>Consigne :</span>
                            </span>
                            <p className="line-clamp-2 mt-0.5 text-slate-700">
                              {prod.safetyInstructions}
                            </p>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Stock Adjustment Controls */}
                    <div className="p-3 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
                      <span className="text-[11px] font-bold text-slate-600">
                        Stock : <strong className="text-slate-900">{prod.stock} unités</strong>
                      </span>

                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            const newStock = Math.max(0, prod.stock - 1);
                            updateProduct({ ...prod, stock: newStock });
                          }}
                          disabled={prod.stock === 0}
                          className="w-6 h-6 rounded-lg bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 font-black text-xs flex items-center justify-center cursor-pointer disabled:opacity-30"
                          title="Diminuer stock"
                        >
                          -
                        </button>
                        <span className="w-7 text-center text-xs font-black text-slate-900 font-mono">
                          {prod.stock}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            updateProduct({ ...prod, stock: prod.stock + 1 });
                          }}
                          className="w-6 h-6 rounded-lg bg-orange-100 hover:bg-orange-200 text-orange-900 font-black text-xs flex items-center justify-center cursor-pointer"
                          title="Ajouter stock"
                        >
                          +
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
                    const isSelected = !isCustomQty && selectedCageQuantity === qty;
                    return (
                      <button
                        key={qty}
                        type="button"
                        onClick={() => {
                          setSelectedCageQuantity(qty);
                          setIsCustomQty(false);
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
                    onClick={() => setIsCustomQty(!isCustomQty)}
                    className="text-xs text-orange-600 font-bold hover:underline cursor-pointer"
                  >
                    {isCustomQty ? 'Utiliser les boutons rapides' : 'Saisir un nombre libre'}
                  </button>
                </div>

                {isCustomQty && (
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
                  <CheckCircle2 className="w-4 h-4" />
                  <span>
                    Générer +{isCustomQty ? customCageQuantity || '0' : selectedCageQuantity} Cages Blanches
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Product Edit / Configure Modal */}
      {isEditModalOpen && activeEditingProduct && (
        <ProductEditModal
          isOpen={isEditModalOpen}
          product={activeEditingProduct}
          onClose={() => {
            setIsEditModalOpen(false);
            setActiveEditingProduct(null);
          }}
          onSave={(updated) => {
            updateProduct(updated);
            setIsEditModalOpen(false);
            setActiveEditingProduct(null);
          }}
        />
      )}
    </div>
  );
};
