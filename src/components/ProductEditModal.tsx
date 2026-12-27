import React, { useState, useRef } from 'react';
import { Product } from '../types';
import { useApp } from '../context/AppContext';
import {
  Camera,
  Upload,
  Image as ImageIcon,
  Check,
  X,
  Trash2,
  Sparkles,
  ShieldCheck,
  Package,
  Layers,
  DollarSign,
  AlertTriangle,
  RotateCcw,
} from 'lucide-react';

interface ProductEditModalProps {
  isOpen: boolean;
  onClose: () => void;
  product: Product | null;
  onSave?: (updatedProduct: Product) => void;
}

// Curated high quality presets for various store categories
const PHOTO_PRESETS = [
  // Boissons & Jus Locaux
  {
    name: 'Jus Locaux (Bissap & Bouye)',
    category: 'Boissons',
    url: 'https://images.unsplash.com/photo-1551024709-8f23befc6f87?w=700&auto=format&fit=crop&q=80',
  },
  {
    name: 'Cocktail Frais & Smoothie',
    category: 'Boissons',
    url: 'https://images.unsplash.com/photo-1546173159-315724a31696?w=700&auto=format&fit=crop&q=80',
  },
  // Farine & Grands Moulins
  {
    name: 'Sacs de Farine de Blé 50kg',
    category: 'Farine & Céréales',
    url: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=700&auto=format&fit=crop&q=80',
  },
  {
    name: 'Grains de Céréales & Mil',
    category: 'Farine & Céréales',
    url: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=700&auto=format&fit=crop&q=80',
  },
  // Quincaillerie & Métaux
  {
    name: 'Fer à Béton & Armatures',
    category: 'Quincaillerie & Métaux',
    url: 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=700&auto=format&fit=crop&q=80',
  },
  {
    name: 'Perceuse & Outillage Pro',
    category: 'Quincaillerie & Métaux',
    url: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=700&auto=format&fit=crop&q=80',
  },
  {
    name: 'Tôles & Matériaux BTP',
    category: 'Quincaillerie & Métaux',
    url: 'https://images.unsplash.com/photo-1589939705384-5185137a7f0f?w=700&auto=format&fit=crop&q=80',
  },
  // Tech & Informatique
  {
    name: 'Ordinateur Portable Ultra 16"',
    category: 'Tech & Informatique',
    url: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=700&auto=format&fit=crop&q=80',
  },
  {
    name: 'Smartphone 5G & Accessoires',
    category: 'Tech & Informatique',
    url: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=700&auto=format&fit=crop&q=80',
  },
  // Automobile & Pièces
  {
    name: 'Batterie Automobile 12V 70Ah',
    category: 'Voitures & Pièces',
    url: 'https://images.unsplash.com/photo-1486006920555-c77dce18193b?w=700&auto=format&fit=crop&q=80',
  },
  {
    name: 'Huile Moteur Synthétique 5W-40',
    category: 'Voitures & Pièces',
    url: 'https://images.unsplash.com/photo-1619642751034-765dfdf7c58e?w=700&auto=format&fit=crop&q=80',
  },
  // Stations & Carburant
  {
    name: 'Carburant Sécurisé & Bouteille Gaz',
    category: 'Carburant & Gaz',
    url: 'https://images.unsplash.com/photo-1545454675-3531b543be5d?w=700&auto=format&fit=crop&q=80',
  },
  // Boulangerie & Repas
  {
    name: 'Pains & Baguettes Fraîches',
    category: 'Boulangerie',
    url: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=700&auto=format&fit=crop&q=80',
  },
  {
    name: 'Croissants & Viennoiseries',
    category: 'Boulangerie',
    url: 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=700&auto=format&fit=crop&q=80',
  },
];

export const ProductEditModal: React.FC<ProductEditModalProps> = ({
  isOpen,
  onClose,
  product,
  onSave,
}) => {
  const { updateProduct, deleteProduct, showToast, selectedCountry, currentUser, enterprises } = useApp();

  const cameraInputRef = useRef<HTMLInputElement | null>(null);
  const galleryInputRef = useRef<HTMLInputElement | null>(null);

  const [formData, setFormData] = useState<Product | null>(null);
  const [photoTab, setPhotoTab] = useState<'camera' | 'url' | 'presets'>('camera');
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const targetEnterprise = enterprises.find((e) => e.id === product?.enterpriseId);
  const isOwnerOrAdmin =
    currentUser?.role === 'admin' ||
    (currentUser?.role === 'entreprise' &&
      (currentUser.enterpriseId === product?.enterpriseId || targetEnterprise?.ownerId === currentUser?.id));

  // Sync state when product opens
  React.useEffect(() => {
    if (product) {
      setFormData({ ...product });
      setShowDeleteConfirm(false);
    }
  }, [product]);

  if (!isOpen || !product || !formData) return null;

  // Handle direct camera photo capture or file upload
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!isOwnerOrAdmin) {
      showToast('❌ Accès refusé : Seul le vendeur propriétaire de cette boutique peut modifier cette cage.');
      return;
    }
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 10 * 1024 * 1024) {
        showToast('Image trop volumineuse (maximum 10 Mo).');
        return;
      }

      const reader = new FileReader();
      reader.onload = (event) => {
        const base64Url = event.target?.result as string;
        if (base64Url) {
          setFormData((prev) => (prev ? { ...prev, image: base64Url } : null));
          showToast('📸 Photo du produit capturée avec succès !');
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isOwnerOrAdmin) {
      showToast('❌ Accès refusé : Seul le vendeur inscrit propriétaire de cette boutique peut modifier les consignes et cages de vente. Les clients ne peuvent pas modifier les consignes des vendeurs.');
      return;
    }
    if (!formData.name.trim()) {
      showToast('Le nom du produit ne peut pas être vide.');
      return;
    }
    if (formData.price < 0) {
      showToast('Le prix du produit doit être positif.');
      return;
    }

    updateProduct(formData);
    if (onSave) {
      onSave(formData);
    }
    showToast(`✅ Fiche et photo de "${formData.name}" enregistrées !`);
    onClose();
  };

  const handleDelete = () => {
    if (!isOwnerOrAdmin) {
      showToast('❌ Accès refusé : Seul le vendeur propriétaire peut supprimer ce produit.');
      return;
    }
    if (deleteProduct) {
      deleteProduct(product.id);
    }
    showToast(`Produit "${product.name}" supprimé de votre cage.`);
    onClose();
  };

  return (
    <div
      id="product-edit-modal-overlay"
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 overflow-y-auto"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        id="product-edit-modal-card"
        className="bg-white rounded-3xl max-w-2xl w-full shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[92vh] animate-in fade-in zoom-in-95 duration-150"
      >
        {/* Modal Header */}
        <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-orange-950 text-white p-5 px-6 flex items-center justify-between border-b border-white/10 flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-orange-600/30 border border-orange-500/40 flex items-center justify-center text-orange-400">
              <Camera className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-amber-300">
                Espace Vendeur • Modification Produit
              </span>
              <h2 className="text-base sm:text-lg font-black leading-tight">
                Modifier la Cage du Produit & Photo
              </h2>
            </div>
          </div>

          <button
            id="close-product-edit-modal-btn"
            type="button"
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white rounded-full hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body Form */}
        <form onSubmit={handleSubmit} className="overflow-y-auto p-5 sm:p-6 space-y-6 flex-1 text-slate-800">
          {!isOwnerOrAdmin && (
            <div className="bg-amber-50 border-2 border-amber-300 p-4 rounded-2xl flex items-center gap-3 text-xs text-amber-900 shadow-sm">
              <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0" />
              <div>
                <strong>🔒 Mode Lecture Seule & Restriction BFLV :</strong> Seul le vendeur inscrit propriétaire de cette boutique est autorisé à modifier cette cage de vente et ses consignes. Les clients ne peuvent pas modifier les consignes des vendeurs.
              </div>
            </div>
          )}

          {/* Section 1: Photo Manager (Take Photo, Upload, Presets) */}
          <div className="bg-slate-50 p-4 sm:p-5 rounded-2xl border border-slate-200/90 space-y-4">
            <div className="flex items-center justify-between">
              <label className="text-xs font-black text-slate-900 uppercase tracking-wide flex items-center gap-1.5">
                <ImageIcon className="w-4 h-4 text-orange-600" />
                <span>Photo du produit (Affiche dans la Cage)</span>
              </label>

              {/* Photo Options Tabs */}
              <div className="flex items-center gap-1 bg-white p-1 rounded-xl border border-slate-200 text-xs">
                <button
                  type="button"
                  onClick={() => setPhotoTab('camera')}
                  className={`px-2.5 py-1 rounded-lg font-bold transition-all ${
                    photoTab === 'camera'
                      ? 'bg-orange-600 text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  📸 Photo / Fichier
                </button>
                <button
                  type="button"
                  onClick={() => setPhotoTab('url')}
                  className={`px-2.5 py-1 rounded-lg font-bold transition-all ${
                    photoTab === 'url'
                      ? 'bg-orange-600 text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  🔗 Lien URL
                </button>
                <button
                  type="button"
                  onClick={() => setPhotoTab('presets')}
                  className={`px-2.5 py-1 rounded-lg font-bold transition-all ${
                    photoTab === 'presets'
                      ? 'bg-orange-600 text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  ✨ Suggestions
                </button>
              </div>
            </div>

            {/* Photo Preview & Capture Area */}
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
              {/* Live Preview Box */}
              <div className="sm:col-span-5 relative h-48 w-full rounded-2xl overflow-hidden bg-slate-900 border-2 border-orange-500/40 shadow-inner group">
                <img
                  src={formData.image}
                  alt={formData.name}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src =
                      'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=600&auto=format&fit=crop&q=80';
                  }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent flex items-end p-2.5">
                  <span className="text-[10px] font-bold text-white bg-black/60 backdrop-blur-md px-2 py-0.5 rounded-md">
                    Aperçu Direct
                  </span>
                </div>
              </div>

              {/* Photo Controls */}
              <div className="sm:col-span-7 space-y-3">
                {photoTab === 'camera' && (
                  <div className="space-y-2.5">
                    {/* Hidden inputs for camera capture & gallery */}
                    <input
                      ref={cameraInputRef}
                      type="file"
                      accept="image/*"
                      capture="environment"
                      onChange={handleFileChange}
                      className="hidden"
                    />
                    <input
                      ref={galleryInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleFileChange}
                      className="hidden"
                    />

                    {/* Camera Button */}
                    <button
                      type="button"
                      onClick={() => cameraInputRef.current?.click()}
                      className="w-full py-3 px-4 bg-gradient-to-r from-orange-600 to-amber-500 hover:from-orange-700 hover:to-amber-600 text-white font-extrabold text-xs rounded-xl shadow-md flex items-center justify-center gap-2 cursor-pointer transition-all active:scale-98"
                    >
                      <Camera className="w-4 h-4 text-amber-100" />
                      <span>Prendre une Photo avec l'Appareil</span>
                    </button>

                    {/* Gallery Button */}
                    <button
                      type="button"
                      onClick={() => galleryInputRef.current?.click()}
                      className="w-full py-2.5 px-4 bg-white hover:bg-slate-100 text-slate-800 font-bold text-xs rounded-xl border border-slate-300 shadow-xs flex items-center justify-center gap-2 cursor-pointer transition-all active:scale-98"
                    >
                      <Upload className="w-4 h-4 text-slate-600" />
                      <span>Choisir une photo depuis la Galerie</span>
                    </button>

                    <p className="text-[11px] text-slate-500 leading-tight">
                      💡 Vous pouvez prendre en photo vos sacs de farine, bouteilles de jus, fer à béton, matériel informatique ou articles en magasin.
                    </p>
                  </div>
                )}

                {photoTab === 'url' && (
                  <div className="space-y-2">
                    <label className="text-[11px] font-bold text-slate-600 block">
                      Coller l'adresse URL de l'image :
                    </label>
                    <input
                      type="url"
                      value={formData.image}
                      onChange={(e) => setFormData({ ...formData, image: e.target.value })}
                      placeholder="https://images.unsplash.com/..."
                      className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-orange-500 focus:outline-hidden"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setFormData({
                          ...formData,
                          image:
                            'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=700&auto=format&fit=crop&q=80',
                        })
                      }
                      className="text-[11px] text-orange-600 hover:underline flex items-center gap-1 font-semibold"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>Rétablir l'image par défaut</span>
                    </button>
                  </div>
                )}

                {photoTab === 'presets' && (
                  <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
                    <p className="text-[11px] font-semibold text-slate-500">
                      Cliquez sur une image type pour l'appliquer à votre produit :
                    </p>
                    <div className="grid grid-cols-2 gap-2">
                      {PHOTO_PRESETS.map((preset, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => {
                            setFormData({ ...formData, image: preset.url });
                            showToast(`Image "${preset.name}" appliquée.`);
                          }}
                          className={`p-1.5 text-left rounded-xl border flex items-center gap-2 transition-all cursor-pointer ${
                            formData.image === preset.url
                              ? 'bg-orange-50 border-orange-500 ring-2 ring-orange-500/20'
                              : 'bg-white border-slate-200 hover:border-slate-300'
                          }`}
                        >
                          <img
                            src={preset.url}
                            alt={preset.name}
                            className="w-8 h-8 rounded-lg object-cover flex-shrink-0"
                          />
                          <div className="truncate min-w-0">
                            <span className="text-[10px] font-bold text-slate-800 block truncate">
                              {preset.name}
                            </span>
                            <span className="text-[9px] text-slate-400 block truncate">
                              {preset.category}
                            </span>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Section 2: Product Name & Category */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-black text-slate-700 uppercase mb-1">
                Nom / Titre du Produit <span className="text-red-500">*</span>
              </label>
              <input
                id="edit-product-name-input"
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="Ex: Pack 6 Bouteilles de Jus Naturels Locaux..."
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs font-semibold text-slate-900 focus:bg-white focus:ring-2 focus:ring-orange-500 focus:outline-hidden"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-black text-slate-700 uppercase mb-1">
                Catégorie du Produit
              </label>
              <input
                id="edit-product-category-input"
                type="text"
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                placeholder="Ex: Jus Naturels & Boissons Fraîches, Farine, Quincaillerie..."
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs font-semibold text-slate-900 focus:bg-white focus:ring-2 focus:ring-orange-500 focus:outline-hidden"
                required
              />
            </div>
          </div>

          {/* Section 3: Price & Stock */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-orange-50/50 p-4 rounded-2xl border border-orange-200/70">
            <div>
              <label className="block text-xs font-black text-orange-950 uppercase mb-1 flex items-center gap-1">
                <DollarSign className="w-3.5 h-3.5 text-orange-600" />
                <span>Prix Fixé ({selectedCountry.currencySymbol})</span>
              </label>
              <input
                id="edit-product-price-input"
                type="number"
                min="0"
                step="50"
                value={formData.price}
                onChange={(e) => setFormData({ ...formData, price: Number(e.target.value) })}
                className="w-full px-3.5 py-2.5 bg-white border border-orange-300 rounded-xl text-sm font-black text-orange-600 focus:ring-2 focus:ring-orange-500 focus:outline-hidden"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-black text-slate-700 uppercase mb-1 flex items-center gap-1">
                <Package className="w-3.5 h-3.5 text-slate-500" />
                <span>Quantité en Stock</span>
              </label>
              <input
                id="edit-product-stock-input"
                type="number"
                min="0"
                value={formData.stock}
                onChange={(e) => setFormData({ ...formData, stock: Number(e.target.value) })}
                className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-xl text-sm font-bold text-slate-900 focus:ring-2 focus:ring-orange-500 focus:outline-hidden"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-black text-slate-700 uppercase mb-1">
                Disponibilité Vente
              </label>
              <button
                type="button"
                onClick={() => setFormData({ ...formData, isAvailable: !formData.isAvailable })}
                className={`w-full py-2.5 px-3 rounded-xl text-xs font-extrabold transition-all border flex items-center justify-center gap-1.5 cursor-pointer ${
                  formData.isAvailable
                    ? 'bg-emerald-500 text-white border-emerald-600 shadow-xs'
                    : 'bg-slate-200 text-slate-700 border-slate-300'
                }`}
              >
                <Check className="w-4 h-4" />
                <span>{formData.isAvailable ? 'ACTIF (En Vente)' : 'MASQUÉ / SUSPENDU'}</span>
              </button>
            </div>
          </div>

          {/* Section 4: Description */}
          <div>
            <label className="block text-xs font-black text-slate-700 uppercase mb-1">
              Description Complète du Produit
            </label>
            <textarea
              id="edit-product-description-input"
              rows={3}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Décrivez les caractéristiques, la qualité, l'origine, la garantie ou la contenance de votre produit..."
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs text-slate-800 leading-relaxed focus:bg-white focus:ring-2 focus:ring-orange-500 focus:outline-hidden"
            />
          </div>

          {/* Section 5: Consignes Vendeur & Sécurité (Sur la cage) */}
          <div className="p-4 bg-amber-50 rounded-2xl border border-amber-300/80 space-y-2">
            <label className="block text-xs font-black text-amber-950 uppercase flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-amber-600" />
              <span>Consignes du Vendeur & Sécurité (Affichées dans la cage)</span>
            </label>
            <input
              id="edit-product-safety-input"
              type="text"
              value={formData.safetyInstructions || ''}
              onChange={(e) => setFormData({ ...formData, safetyInstructions: e.target.value })}
              placeholder="Ex: Maintenir au frais. Consommer dans les 5 jours. Transport vertical et sécurisé."
              className="w-full px-3.5 py-2.5 bg-white border border-amber-300 rounded-xl text-xs font-medium text-amber-950 focus:ring-2 focus:ring-amber-500 focus:outline-hidden"
            />
            <p className="text-[10px] text-amber-800 font-medium">
              Ces consignes sont visibles par le client sur la cage et transmises directement au livreur BFLV pour garantir un transport optimal.
            </p>
          </div>

          {/* Section 6: Remarques Vendeur Additionnelles */}
          <div>
            <label className="block text-xs font-black text-slate-700 uppercase mb-1">
              Remarques / Conditions Particulières du Vendeur
            </label>
            <input
              id="edit-product-notes-input"
              type="text"
              value={formData.sellerNotes || ''}
              onChange={(e) => setFormData({ ...formData, sellerNotes: e.target.value })}
              placeholder="Ex: Facture certifiée fournie à la livraison. Garantie pièces et main d'œuvre."
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs text-slate-800 focus:bg-white focus:ring-2 focus:ring-orange-500 focus:outline-hidden"
            />
          </div>

          {/* Delete confirmation section */}
          {showDeleteConfirm && (
            <div className="p-4 bg-red-50 rounded-2xl border border-red-200 space-y-2 animate-in fade-in">
              <div className="flex items-center gap-2 text-red-700 font-bold text-xs">
                <AlertTriangle className="w-4 h-4 text-red-600" />
                <span>Confirmez-vous la suppression de ce produit ?</span>
              </div>
              <p className="text-[11px] text-red-600">
                Cette action retirera définitivement cet article de votre catalogue et de la page d'accueil.
              </p>
              <div className="flex gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setShowDeleteConfirm(false)}
                  className="px-3 py-1.5 bg-white border border-slate-200 text-slate-700 font-bold text-xs rounded-xl hover:bg-slate-50"
                >
                  Non, conserver
                </button>
                <button
                  type="button"
                  onClick={handleDelete}
                  className="px-3 py-1.5 bg-red-600 hover:bg-red-700 text-white font-bold text-xs rounded-xl shadow-xs"
                >
                  Oui, supprimer définitivement
                </button>
              </div>
            </div>
          )}

          {/* Modal Footer Actions */}
          <div className="pt-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3 flex-shrink-0">
            <div>
              {!showDeleteConfirm && (
                <button
                  id="delete-product-btn"
                  type="button"
                  onClick={() => setShowDeleteConfirm(true)}
                  className="text-red-500 hover:text-red-700 text-xs font-bold flex items-center gap-1.5 p-2 rounded-xl hover:bg-red-50 transition-all cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Supprimer le produit</span>
                </button>
              )}
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition-all cursor-pointer"
              >
                Annuler
              </button>

              <button
                id="save-product-edit-btn"
                type="submit"
                className="px-6 py-2.5 bg-gradient-to-r from-orange-600 to-amber-500 hover:from-orange-700 hover:to-amber-600 text-white font-black text-xs rounded-xl shadow-lg shadow-orange-600/30 flex items-center gap-2 cursor-pointer transition-all active:scale-95"
              >
                <Check className="w-4 h-4" />
                <span>Enregistrer & Mettre à Jour la Cage</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
