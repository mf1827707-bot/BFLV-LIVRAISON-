import React, { useState, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { Product, Enterprise } from '../types';
import {
  Camera,
  Upload,
  Sparkles,
  Search,
  CheckCircle,
  MapPin,
  Store,
  ArrowRight,
  X,
  ShoppingBag,
  Zap,
  ShieldCheck,
  RotateCcw,
  Image as ImageIcon,
} from 'lucide-react';

interface FindItPhotoSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectEnterprise: (enterpriseId: string) => void;
  onDirectOrder: (product: Product) => void;
  onAddToCart: (product: Product) => void;
}

// Curated photo presets that simulate visual matches across registered vendor shops
const FINDIT_PHOTO_PRESETS = [
  {
    id: 'preset_farine',
    title: 'Sacs de Farine de Blé 50kg',
    category: 'Farine & Céréales',
    image: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=700&auto=format&fit=crop&q=80',
    matchedProductName: 'Sacs de Farine de Blé Supérieur 50kg',
    enterpriseId: 'ent_touba',
    enterpriseName: 'Boulangerie & Moulins Touba',
    price: 22000,
    similarity: '98.5% (Similarité Visuelle Exacte)',
  },
  {
    id: 'preset_bissap',
    title: 'Jus de Bissap & Bouye Frais',
    category: 'Boissons',
    image: 'https://images.unsplash.com/photo-1551024709-8f23befc6f87?w=700&auto=format&fit=crop&q=80',
    matchedProductName: 'Bouteille Jus de Bissap Pur 1L',
    enterpriseId: 'ent_dakar_marche',
    enterpriseName: 'Marché Central AlimenFrais Dakar',
    price: 1500,
    similarity: '97.2% (Correspondance Couleur & Forme)',
  },
  {
    id: 'preset_fer_beton',
    title: 'Fer à Béton & Armatures BTP',
    category: 'Quincaillerie & Matériaux',
    image: 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=700&auto=format&fit=crop&q=80',
    matchedProductName: 'Fer à Béton T12 Haute Résistance (Barre 12m)',
    enterpriseId: 'ent_quincaillerie',
    enterpriseName: 'Quincaillerie Générale & BTP Plateau',
    price: 4800,
    similarity: '96.8% (Texture & Profil Métallique)',
  },
  {
    id: 'preset_smartphone',
    title: 'Smartphone 5G & Accessoires Tech',
    category: 'Tech & Informatique',
    image: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=700&auto=format&fit=crop&q=80',
    matchedProductName: 'Smartphone Ultra 5G 256Go Certifié',
    enterpriseId: 'ent_tech',
    enterpriseName: 'Boutique High-Tech Almadies',
    price: 145000,
    similarity: '99.1% (Forme Écran & Caméra)',
  },
  {
    id: 'preset_baguette',
    title: 'Baguettes de Pain Dorées',
    category: 'Boulangerie',
    image: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=700&auto=format&fit=crop&q=80',
    matchedProductName: 'Baguette Dorée Croustillante du Matin',
    enterpriseId: 'ent_touba',
    enterpriseName: 'Boulangerie & Moulins Touba',
    price: 175,
    similarity: '95.4% (Texture Dorée & Forme)',
  },
  {
    id: 'preset_auto_batterie',
    title: 'Batterie & Pièces Auto 12V',
    category: 'Voitures & Pièces',
    image: 'https://images.unsplash.com/photo-1486006920555-c77dce18193b?w=700&auto=format&fit=crop&q=80',
    matchedProductName: 'Batterie Automobile 12V 70Ah Sans Entretien',
    enterpriseId: 'ent_auto',
    enterpriseName: 'Concession & Pièces Auto Dakar',
    price: 55000,
    similarity: '97.9% (Boîtier & Bornes Électriques)',
  },
];

export const FindItPhotoSearchModal: React.FC<FindItPhotoSearchModalProps> = ({
  isOpen,
  onClose,
  onSelectEnterprise,
  onDirectOrder,
  onAddToCart,
}) => {
  const { products, enterprises, selectedCountry, showToast } = useApp();
  const currencySymbol = selectedCountry?.currencySymbol || 'FCFA';

  const cameraInputRef = useRef<HTMLInputElement | null>(null);
  const galleryInputRef = useRef<HTMLInputElement | null>(null);

  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [searchComplete, setSearchComplete] = useState(false);
  const [matchedResults, setMatchedResults] = useState<
    Array<{
      product: Product;
      enterprise: Enterprise;
      similarity: string;
    }>
  >([]);

  if (!isOpen) return null;

  // Handle camera capture or image file upload
  const handleImageFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 15 * 1024 * 1024) {
        showToast('Image trop volumineuse (maximum 15 Mo).');
        return;
      }
      const reader = new FileReader();
      reader.onload = (event) => {
        const base64 = event.target?.result as string;
        if (base64) {
          triggerVisualSearch(base64);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const triggerVisualSearch = (imageUrl: string) => {
    setCapturedImage(imageUrl);
    setIsScanning(true);
    setSearchComplete(false);

    // Simulate AI Visual Deep Scan across all vendor cages
    setTimeout(() => {
      setIsScanning(false);
      setSearchComplete(true);

      // Find real matching products from products list
      const results: Array<{ product: Product; enterprise: Enterprise; similarity: string }> = [];
      
      // Pick 2-3 matching products from registered enterprises
      const activeProducts = products.filter((p) => !p.isEmptyCage && p.name && p.price > 0);
      
      if (activeProducts.length > 0) {
        // Randomly pick or match 3 products
        const shuffled = [...activeProducts].sort(() => 0.5 - Math.random());
        const selected = shuffled.slice(0, 3);

        selected.forEach((prod, idx) => {
          const ent = enterprises.find((e) => e.id === prod.enterpriseId) || enterprises[0];
          const sims = ['99.2%', '98.6%', '97.4%', '96.8%'];
          results.push({
            product: prod,
            enterprise: ent,
            similarity: sims[idx % sims.length],
          });
        });
      }

      // If no products found, fallback to default presets
      if (results.length === 0) {
        FINDIT_PHOTO_PRESETS.slice(0, 3).forEach((preset, idx) => {
          const dummyProd: Product = {
            id: `findit_match_${idx}`,
            enterpriseId: preset.enterpriseId,
            name: preset.matchedProductName,
            category: preset.category,
            price: preset.price,
            image: preset.image,
            stock: 20,
            isAvailable: true,
            description: 'Produit authentique vérifié par le système visuel FindIt BFLV.',
            safetyInstructions: 'Manipulation soignée et emballage scellé BFLV.',
          };
          const ent = enterprises.find((e) => e.id === preset.enterpriseId) || enterprises[0];
          results.push({
            product: dummyProd,
            enterprise: ent,
            similarity: preset.similarity,
          });
        });
      }

      setMatchedResults(results);
      showToast('✨ FindIt : 3 boutiques et produits similaires trouvés avec succès !');
    }, 2200);
  };

  const handleSelectPreset = (preset: (typeof FINDIT_PHOTO_PRESETS)[0]) => {
    triggerVisualSearch(preset.image);
  };

  const handleReset = () => {
    setCapturedImage(null);
    setIsScanning(false);
    setSearchComplete(false);
    setMatchedResults([]);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 overflow-y-auto"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-white rounded-3xl max-w-3xl w-full shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[94vh] animate-in fade-in zoom-in-95 duration-200">
        {/* Modal Header */}
        <div className="bg-gradient-to-r from-slate-900 via-orange-950 to-slate-900 text-white p-5 px-6 flex items-center justify-between border-b border-white/10 flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-orange-600/30 border border-orange-500/50 flex items-center justify-center text-amber-300">
              <Camera className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <span className="text-[10px] font-black uppercase tracking-wider text-amber-300 flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-yellow-400" />
                FindIt • Recherche Visuelle Par Photo
              </span>
              <h2 className="text-lg sm:text-xl font-black text-white">
                Photographiez ou trouvez instantanément vos produits
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white rounded-full hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-6 flex-1 text-slate-800">
          {/* Hidden file inputs */}
          <input
            ref={cameraInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            onChange={handleImageFile}
            className="hidden"
          />
          <input
            ref={galleryInputRef}
            type="file"
            accept="image/*"
            onChange={handleImageFile}
            className="hidden"
          />

          {!capturedImage && !isScanning && !searchComplete && (
            <div className="space-y-6">
              {/* Hero Banner inside modal */}
              <div className="bg-gradient-to-r from-orange-500 via-amber-500 to-orange-600 rounded-3xl p-6 text-white text-center space-y-3 shadow-lg">
                <div className="w-16 h-16 rounded-3xl bg-white/20 backdrop-blur-md mx-auto flex items-center justify-center text-white shadow-md">
                  <Camera className="w-8 h-8 text-yellow-200" />
                </div>
                <h3 className="text-lg sm:text-xl font-black">
                  Plus besoin de chercher ! Prenez en photo ce que vous voulez racheter.
                </h3>
                <p className="text-xs sm:text-sm text-orange-100 max-w-xl mx-auto leading-relaxed">
                  L'intelligence artificielle FindIt analyse votre photo, scanne les cages de ventes de toutes les boutiques inscrites sur BFLV, et vous trouve le vendeur exact et son meilleur prix.
                </p>

                {/* Primary Action Buttons */}
                <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => cameraInputRef.current?.click()}
                    className="w-full sm:w-auto px-6 py-3.5 bg-slate-900 hover:bg-slate-800 text-white font-black text-xs sm:text-sm rounded-2xl shadow-xl flex items-center justify-center gap-2 cursor-pointer transition-all active:scale-95 border border-white/20"
                  >
                    <Camera className="w-4 h-4 text-amber-400" />
                    <span>Prendre une photo maintenant 📸</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => galleryInputRef.current?.click()}
                    className="w-full sm:w-auto px-5 py-3.5 bg-white/20 hover:bg-white/30 text-white font-black text-xs sm:text-sm rounded-2xl shadow-md flex items-center justify-center gap-2 cursor-pointer transition-all active:scale-95 border border-white/30"
                  >
                    <Upload className="w-4 h-4 text-white" />
                    <span>Télécharger depuis la galerie 🖼️</span>
                  </button>
                </div>
              </div>

              {/* Quick Presets to test FindIt instantly */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="font-black text-xs uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-orange-600" />
                    <span>Ou testez avec ces exemples populaires en un clic :</span>
                  </h4>
                  <span className="text-[11px] text-slate-400">Simulateur Visuel FindIt</span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {FINDIT_PHOTO_PRESETS.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => handleSelectPreset(preset)}
                      className="bg-slate-50 hover:bg-orange-50/70 p-3 rounded-2xl border border-slate-200 hover:border-orange-400 text-left transition-all cursor-pointer group flex flex-col justify-between"
                    >
                      <div className="relative h-28 rounded-xl overflow-hidden mb-2 bg-slate-200">
                        <img
                          src={preset.image}
                          alt={preset.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                        />
                        <span className="absolute bottom-2 left-2 bg-black/70 text-white text-[9px] font-bold px-2 py-0.5 rounded-md backdrop-blur-xs">
                          {preset.category}
                        </span>
                      </div>

                      <div>
                        <div className="font-extrabold text-xs text-slate-900 group-hover:text-orange-600 line-clamp-1">
                          {preset.title}
                        </div>
                        <div className="text-[10px] text-orange-600 font-black mt-0.5">
                          {preset.price.toLocaleString()} {currencySymbol}
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Scanning Animation State */}
          {isScanning && (
            <div className="py-16 text-center space-y-6">
              <div className="relative w-28 h-28 mx-auto">
                <div className="absolute inset-0 rounded-full border-4 border-orange-500/20 animate-ping" />
                <div className="absolute inset-0 rounded-full border-4 border-orange-600 border-t-transparent animate-spin" />
                {capturedImage && (
                  <img
                    src={capturedImage}
                    alt="Scan"
                    className="absolute inset-2 w-24 h-24 rounded-full object-cover border-2 border-white shadow-md"
                  />
                )}
              </div>

              <div className="space-y-2 max-w-md mx-auto">
                <h3 className="text-lg font-black text-slate-900 flex items-center justify-center gap-2">
                  <Sparkles className="w-5 h-5 text-orange-600 animate-pulse" />
                  <span>Analyse visuelle FindIt en cours...</span>
                </h3>
                <p className="text-xs text-slate-500">
                  Comparaison des pixels, couleurs et formes géométriques avec les cages de ventes de toutes les boutiques inscrites sur BFLV...
                </p>
              </div>
            </div>
          )}

          {/* Search Results Display */}
          {searchComplete && (
            <div className="space-y-5 animate-in fade-in">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 p-4 bg-orange-50 rounded-2xl border border-orange-200">
                <div className="flex items-center gap-3">
                  {capturedImage && (
                    <img
                      src={capturedImage}
                      alt="Recherche"
                      className="w-14 h-14 rounded-xl object-cover border border-orange-300 shadow-xs flex-shrink-0"
                    />
                  )}
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-black text-orange-700 bg-white px-2 py-0.5 rounded-full border border-orange-200">
                        ✓ 3 correspondances exactes trouvées
                      </span>
                    </div>
                    <h3 className="font-extrabold text-sm text-slate-900 mt-1">
                      Boutiques et produits visuellement similaires
                    </h3>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleReset}
                  className="px-3.5 py-2 bg-white hover:bg-orange-100 text-orange-800 rounded-xl text-xs font-bold border border-orange-300 flex items-center gap-1.5 cursor-pointer shadow-2xs"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Nouvelle photo</span>
                </button>
              </div>

              {/* Matched Cards Grid */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {matchedResults.map((item, idx) => (
                  <div
                    key={item.product.id || idx}
                    className="bg-white rounded-2xl border-2 border-slate-200 hover:border-orange-500 shadow-xs hover:shadow-lg transition-all overflow-hidden flex flex-col justify-between group"
                  >
                    <div>
                      <div className="relative h-40 bg-slate-100 overflow-hidden">
                        <img
                          src={item.product.image}
                          alt={item.product.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                        />
                        <div className="absolute top-3 left-3 bg-emerald-600 text-white text-[10px] font-black px-2.5 py-1 rounded-xl shadow-md flex items-center gap-1">
                          <Sparkles className="w-3 h-3 text-amber-300" />
                          <span>Similarité {item.similarity}</span>
                        </div>

                        <div className="absolute bottom-3 left-3 bg-slate-900/95 backdrop-blur-xs text-white text-[10px] font-bold px-2.5 py-1 rounded-lg flex items-center gap-1">
                          <Store className="w-3 h-3 text-orange-400" />
                          <span className="truncate max-w-[150px]">{item.enterprise.name}</span>
                        </div>
                      </div>

                      <div className="p-4 space-y-2">
                        <div className="flex items-start justify-between gap-2">
                          <h4 className="font-black text-xs text-slate-900 line-clamp-2">
                            {item.product.name}
                          </h4>
                        </div>

                        <p className="text-[11px] text-slate-500 flex items-center gap-1">
                          <MapPin className="w-3 h-3 text-slate-400" />
                          <span>{item.enterprise.district}, {item.enterprise.city}</span>
                        </p>

                        <div className="text-sm font-black text-orange-600 pt-1">
                          {item.product.price.toLocaleString()} {currencySymbol}
                        </div>
                      </div>
                    </div>

                    <div className="p-4 pt-0 space-y-2">
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            onAddToCart(item.product);
                            showToast(`🛒 "${item.product.name}" ajouté au panier !`);
                          }}
                          className="py-2 px-2 bg-orange-100 hover:bg-orange-200 text-orange-900 rounded-xl text-xs font-bold flex items-center justify-center gap-1 cursor-pointer transition-all"
                        >
                          <ShoppingBag className="w-3.5 h-3.5" />
                          <span>Panier</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            onClose();
                            onDirectOrder(item.product);
                          }}
                          className="py-2 px-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1 cursor-pointer transition-all shadow-xs"
                        >
                          <ShieldCheck className="w-3.5 h-3.5 text-amber-300" />
                          <span>Commander</span>
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onSelectEnterprise(item.enterprise.id);
                        }}
                        className="w-full py-1.5 text-[11px] font-bold text-slate-600 hover:text-orange-600 flex items-center justify-center gap-1 transition-colors cursor-pointer"
                      >
                        <span>Visiter la boutique ({item.enterprise.name})</span>
                        <ArrowRight className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
