import React, { useState, useMemo, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { useI18n } from '../i18n/I18nContext';
import { getLocalizedInstructions } from '../i18n/translations/instructionsTranslator';
import { EnterpriseCategory, Product } from '../types';
import { SecuritySystemDashboardModal } from './SecuritySystemDashboardModal';
import { ContinentsSpaceModal } from './ContinentsSpaceModal';
import { DirectOrderSecurityModal } from './DirectOrderSecurityModal';
import { ProductEditModal } from './ProductEditModal';
import { PaymentSpaceModal } from './PaymentSpaceModal';
import { EnterpriseEditModal } from './EnterpriseEditModal';
import { VoiceAssistantModal } from './VoiceAssistantModal';
import { RealTimeMap } from './RealTimeMap';
import { LiveSearchGpsMap } from './LiveSearchGpsMap';
import { SmartSearchCard } from './SmartSearchCard';
import { FindItPhotoSearchModal } from './FindItPhotoSearchModal';
import {
  executeSmartSearch,
  resolveCityCoordinates,
  CITY_DEFAULT_COORDINATES,
  SmartSearchResult,
  SmartSearchExecutionResult,
  ClientLocation,
} from '../utils/smartSearchAndEta';
import { generateEnterprisesAndProductsForLocation } from '../utils/geoEnterpriseGenerator';
import {
  Search,
  MapPin,
  Clock,
  Bike,
  Star,
  Store,
  Utensils,
  ShoppingBag,
  Shirt,
  Croissant,
  Hammer,
  Laptop,
  Car,
  Fuel,
  CheckCircle,
  ArrowRight,
  Sparkles,
  ShieldCheck,
  Globe,
  Package,
  Zap,
  AlertTriangle,
  FileText,
  Camera,
  Edit3,
  CreditCard,
  Navigation,
  Gift,
  User as UserIcon,
  Compass,
  Building2,
  Plus,
  Crosshair,
  SlidersHorizontal,
  X,
  Check,
  Layers,
  Map as MapIcon,
  LayoutGrid,
  Mic,
  Bot,
  Volume2,
  Crown,
  PartyPopper,
  MessageSquare,
} from 'lucide-react';

export const ClientHomeScreen: React.FC = () => {
  const { language, currentLanguage, t } = useI18n();
  const localizedConsignes = getLocalizedInstructions(language);

  const {
    currentUser,
    enterprises,
    products,
    selectedCategory,
    setSelectedCategory,
    searchQuery,
    setSearchQuery,
    selectedCity,
    selectedCountry,
    selectedCountryCode,
    setSelectedEnterpriseId,
    getFilteredEnterprises,
    getFilteredDrivers,
    getDriverHiringPrice,
    addToCart,
    navigateTo,
    orders,
    showToast,
    loginAsRole,
    startConversation,
  } = useApp();

  const displayCity = selectedCity && !selectedCity.includes('undefined') && !selectedCity.includes('null')
    ? selectedCity 
    : (selectedCountry?.capital ? `${selectedCountry.capital} (Centre)` : 'Dakar (Centre)');

  const [activeViewTab, setActiveViewTab] = useState<'carte_gps' | 'commerces' | 'cages_produits' | 'recherche' | 'livreurs' | 'commandes'>('carte_gps');
  const [isSecurityModalOpen, setIsSecurityModalOpen] = useState(false);
  const [isContinentsModalOpen, setIsContinentsModalOpen] = useState(false);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [directOrderProduct, setDirectOrderProduct] = useState<Product | null>(null);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isEnterpriseRegisterModalOpen, setIsEnterpriseRegisterModalOpen] = useState(false);
  const [isVoiceModalOpen, setIsVoiceModalOpen] = useState(false);
  const [isFindItModalOpen, setIsFindItModalOpen] = useState(false);

  // Geolocation & Smart Search state
  const [clientGpsCoords, setClientGpsCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [isLocatingGps, setIsLocatingGps] = useState(false);
  const [sortBy, setSortBy] = useState<'relevance' | 'distance' | 'eta' | 'price'>('relevance');

  const currentPricing = getDriverHiringPrice(selectedCountryCode) || {
    amount: 5300,
    currency: 'FCFA',
    formatted: '5 300 FCFA',
    cfaEquivalent: 5300,
  };

  // Fallback city coordinates resolved accurately for any African or European country/city
  const cityDefaultCoords = resolveCityCoordinates(selectedCity, selectedCountryCode);

  // When selected country or city changes, reset client GPS override to focus on newly chosen location
  useEffect(() => {
    setClientGpsCoords(null);
  }, [selectedCountryCode, selectedCity]);

  const effectiveClientLocation: ClientLocation = {
    lat: clientGpsCoords ? clientGpsCoords.lat : cityDefaultCoords.lat,
    lng: clientGpsCoords ? clientGpsCoords.lng : cityDefaultCoords.lng,
    label: clientGpsCoords ? 'Position GPS en direct' : cityDefaultCoords.label,
    isGps: !!clientGpsCoords,
  };

  // Handler for GPS Geolocation "Près de moi"
  const handleActivateNearMe = () => {
    setIsLocatingGps(true);
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const coords = {
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          };
          setClientGpsCoords(coords);
          setIsLocatingGps(false);
          setSortBy('distance');
          setSearchQuery('près de moi');
          setActiveViewTab('carte_gps');
          setSearchDisplayMode('map_and_cards');
          showToast(`📍 Position GPS détectée ! Carte mise à jour.`);
          
          setTimeout(() => {
            const mapElem = document.getElementById('bflv-search-map-section');
            if (mapElem) {
              mapElem.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
          }, 100);
        },
        (error) => {
          console.warn('Geolocation failed or denied, using city coordinates', error);
          setIsLocatingGps(false);
          setClientGpsCoords({ lat: cityDefaultCoords.lat, lng: cityDefaultCoords.lng });
          setSortBy('distance');
          setSearchQuery('près de moi');
          setActiveViewTab('carte_gps');
          setSearchDisplayMode('map_and_cards');
          showToast(`📍 Recherche à proximité activée pour le centre de ${selectedCity}.`);

          setTimeout(() => {
            const mapElem = document.getElementById('bflv-search-map-section');
            if (mapElem) {
              mapElem.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
          }, 100);
        },
        { timeout: 8000, enableHighAccuracy: true }
      );
    } else {
      setIsLocatingGps(false);
      setClientGpsCoords({ lat: cityDefaultCoords.lat, lng: cityDefaultCoords.lng });
      setSortBy('distance');
      setSearchQuery('près de moi');
      setActiveViewTab('carte_gps');
      setSearchDisplayMode('map_and_cards');
      showToast(`📍 Recherche à proximité activée pour ${selectedCity}.`);

      setTimeout(() => {
        const mapElem = document.getElementById('bflv-search-map-section');
        if (mapElem) {
          mapElem.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 100);
    }
  };

  // Handler for explicit "Activer la recherche" action (sends user to live GPS map)
  const handleTriggerSmartSearch = (queryOverride?: string) => {
    const q = queryOverride !== undefined ? queryOverride : searchQuery;
    const finalQuery = q.trim();
    setSearchQuery(finalQuery);
    setActiveViewTab('carte_gps');
    setSearchDisplayMode('map_and_cards');

    // Trigger immediate and fallback scrolling to the GPS Map
    const scrollToMap = () => {
      const mapElem = document.getElementById('bflv-search-map-section');
      if (mapElem) {
        mapElem.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } else {
        window.scrollTo({ top: 380, behavior: 'smooth' });
      }
    };

    setTimeout(scrollToMap, 50);
    setTimeout(scrollToMap, 200);
    setTimeout(scrollToMap, 450);

    showToast(`🗺️ Carte GPS & Recherche Entreprises activée !`);
  };

  // Active order for live tracking preview
  const activeOrder = orders.find(
    (o) => o.status === 'recue' || o.status === 'preparee' || o.status === 'prete' || o.status === 'en_route' || o.status === 'proximite'
  );

  // Complete list of all businesses requested by the user
  const categories: { id: EnterpriseCategory; label: string; icon: React.ReactNode }[] = [
    { id: 'toutes', label: 'Tous les Commerces & Cages', icon: <Store className="w-4 h-4" /> },
    { id: 'metaux_quincaillerie', label: 'Quincailleries & Matériaux (BTP & Travaux)', icon: <Hammer className="w-4 h-4" /> },
    { id: 'tech_materiel', label: 'Tech & Informatique', icon: <Laptop className="w-4 h-4" /> },
    { id: 'boulangerie', label: 'Farine, Moulins & Boulangeries', icon: <Croissant className="w-4 h-4" /> },
    { id: 'epicerie', label: 'Aliments & Épiceries Générales', icon: <Store className="w-4 h-4" /> },
    { id: 'automobile_pieces', label: 'Voitures & Pièces Auto', icon: <Car className="w-4 h-4" /> },
    { id: 'station_essence', label: 'Stations-Service & Énergie Gaz', icon: <Fuel className="w-4 h-4" /> },
    { id: 'restaurant', label: 'Restaurants & Repas', icon: <Utensils className="w-4 h-4" /> },
    { id: 'marche', label: 'Marchés & Primeurs', icon: <ShoppingBag className="w-4 h-4" /> },
    { id: 'mode', label: 'Mode & Habillement', icon: <Shirt className="w-4 h-4" /> },
  ];

  // Strictly geo-filtered enterprises matching selected region / city
  const geoScopedEnterprises = getFilteredEnterprises();

  // Unified product catalog including generated products for the active country/city
  const allAvailableProducts = useMemo(() => {
    const prodMap = new Map<string, Product>();
    products.forEach((p) => prodMap.set(p.id, p));

    const { products: genProds } = generateEnterprisesAndProductsForLocation(
      selectedCity,
      selectedCountryCode,
      selectedCountry?.name || 'Sénégal',
      selectedCountry?.currencySymbol || 'FCFA',
      selectedCountry?.phoneCode || '+221'
    );
    genProds.forEach((p) => {
      if (!prodMap.has(p.id)) {
        prodMap.set(p.id, p);
      }
    });

    return Array.from(prodMap.values());
  }, [products, selectedCity, selectedCountryCode, selectedCountry]);

  // Search Display Mode: Map + Cards, Map Only, Cards Only
  const [searchDisplayMode, setSearchDisplayMode] = useState<'map_and_cards' | 'map_only' | 'cards_only'>('map_and_cards');

  // Execute Smart Search with semantic matching, "Near Me" detection, Neighborhood scan, and ETA
  const smartSearchExecution: SmartSearchExecutionResult = useMemo(() => {
    const searchSortKey = sortBy === 'price' ? 'price_asc' : sortBy;
    return executeSmartSearch(
      searchQuery,
      geoScopedEnterprises,
      allAvailableProducts,
      effectiveClientLocation,
      undefined,
      selectedCategory,
      searchSortKey as 'distance' | 'eta' | 'price_asc' | 'relevance'
    );
  }, [searchQuery, geoScopedEnterprises, allAvailableProducts, effectiveClientLocation, selectedCategory, sortBy]);

  const smartSearchResults: SmartSearchResult[] = smartSearchExecution.results;

  // Filter enterprises by category and search (standard view)
  const filteredEnterprises = geoScopedEnterprises.filter((ent) => {
    const matchesCat = selectedCategory === 'toutes' || ent.category === selectedCategory;
    const matchesSearch =
      !searchQuery.trim() ||
      ent.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ent.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ent.district.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCat && matchesSearch;
  });

  // Filter products across matching enterprises
  const matchingEnterpriseIds = new Set(geoScopedEnterprises.map((e) => e.id));
  const geoScopedProducts = allAvailableProducts.filter((p) => matchingEnterpriseIds.has(p.enterpriseId));

  const filteredProducts = geoScopedProducts.filter((prod) => {
    const ent = geoScopedEnterprises.find((e) => e.id === prod.enterpriseId) || enterprises.find((e) => e.id === prod.enterpriseId);
    const matchesCat = selectedCategory === 'toutes' || (ent && ent.category === selectedCategory);
    const matchesSearch =
      !searchQuery.trim() ||
      prod.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      prod.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (ent && ent.name.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesCat && matchesSearch;
  });

  // Strictly geo-filtered drivers
  const geoScopedDrivers = getFilteredDrivers();

  const handleSelectEnterprise = (enterpriseId: string) => {
    setSelectedEnterpriseId(enterpriseId);
    navigateTo('enterprise_detail');
  };

  const handleDirectOrder = (product: Product) => {
    setDirectOrderProduct(product);
  };

  const handleAddToCart = (product: Product) => {
    addToCart(product, 1);
    showToast(`🛒 "${product.name}" ajouté au panier !`);
  };

  const currencySymbol = selectedCountry?.currencySymbol || 'FCFA';

  // Smart suggestions pills requested by user (proche, quartier, produits, entreprises)
  const searchSuggestions = [
    { label: '🥖 Boulangerie la plus proche', query: 'la boulangerie la plus proche', icon: '🎯' },
    { label: '🥖 Toutes les boulangeries du quartier', query: 'toutes les boulangeries du quartier', icon: '🏘️' },
    { label: '🍽️ Tous les restaurants du quartier', query: 'tous les restaurants du quartier', icon: '🏘️' },
    { label: '🍽️ Restaurant le plus proche', query: 'le restaurant le plus proche', icon: '🎯' },
    { label: '🔨 Toutes les quincailleries du quartier', query: 'toutes les quincailleries du quartier', icon: '🏘️' },
    { label: '🛒 Tous les supermarchés du quartier', query: 'tous les supermarchés du quartier', icon: '🏘️' },
    { label: '📍 Près de moi (GPS)', query: 'près de moi', isNearMe: true, icon: '📍' },
    { label: '🍕 Pizza', query: 'pizza', icon: '🍕' },
    { label: '👟 Chaussures', query: 'chaussures', icon: '👟' },
    { label: '🎂 Gâteau anniversaire', query: 'gâteau anniversaire', icon: '🎂' },
    { label: '📱 Téléphone', query: 'téléphone', icon: '📱' },
    { label: '👗 Boutique de vêtements', query: 'boutique de vêtements', icon: '👗' },
    { label: '🚗 Pièces Auto', query: 'pièces auto', icon: '🚗' },
    { label: '⛽ Station essence la plus proche', query: 'station essence la plus proche', icon: '⛽' },
    { label: '🔨 Ciment & Fer BTP', query: 'ciment', icon: '🔨' },
  ];

  return (
    <div className="min-h-screen bg-slate-50/70 pb-28">
      {/* 1. TOP SPACES BUTTONS BAR (Boutons d'espaces demandés en haut de la page) */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 border-b border-slate-700/80 shadow-md">
        <div className="max-w-5xl mx-auto px-4 py-2.5">
          <div className="flex items-center justify-between gap-2 overflow-x-auto scrollbar-none">
            {/* TBL de bord entreprise */}
            <button
              type="button"
              onClick={() => {
                loginAsRole('entreprise');
                navigateTo('enterprise_space');
              }}
              className="flex-shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500/15 hover:bg-amber-500 text-amber-300 hover:text-slate-900 border border-amber-500/30 text-xs font-black transition-all cursor-pointer shadow-xs"
              title="Tableau de bord de gestion Entreprise & Commerçant"
            >
              <Store className="w-3.5 h-3.5" />
              <span>[ TBL de bord entreprise ]</span>
            </button>

            {/* Espace Client */}
            <button
              type="button"
              onClick={() => {
                setActiveViewTab('cages_produits');
                window.scrollTo({ top: 350, behavior: 'smooth' });
              }}
              className="flex-shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-orange-500/20 hover:bg-orange-500 text-orange-300 hover:text-white border border-orange-500/40 text-xs font-black transition-all cursor-pointer shadow-xs"
              title="Espace Client & Cages de Produits"
            >
              <UserIcon className="w-3.5 h-3.5" />
              <span>[ Espace Client ]</span>
            </button>

            {/* Espace de Paiement */}
            <button
              type="button"
              onClick={() => setIsPaymentModalOpen(true)}
              className="flex-shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-500/20 hover:bg-emerald-500 text-emerald-300 hover:text-slate-900 border border-emerald-500/40 text-xs font-black transition-all cursor-pointer shadow-xs"
              title="Espace de Paiement BFLV (Wave, OM, CB, Cash)"
            >
              <CreditCard className="w-3.5 h-3.5" />
              <span>[ Espace de Paiement ]</span>
            </button>

            {/* Espace Système SCT */}
            <button
              type="button"
              onClick={() => setIsSecurityModalOpen(true)}
              className="flex-shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-teal-500/20 hover:bg-teal-500 text-teal-300 hover:text-slate-900 border border-teal-500/40 text-xs font-black transition-all cursor-pointer shadow-xs"
              title="Espace Système SCT (Sécurité Contrôle Transport)"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>[ Espace Système SCT ]</span>
              <span className="w-1.5 h-1.5 rounded-full bg-teal-400 animate-ping" />
            </button>

            {/* Espace Localisation de CMD */}
            <button
              type="button"
              onClick={() => navigateTo('order_tracking')}
              className="flex-shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-500/20 hover:bg-blue-500 text-blue-300 hover:text-white border border-blue-500/40 text-xs font-black transition-all cursor-pointer shadow-xs"
              title="Espace Localisation de Commande GPS en Direct"
            >
              <Navigation className="w-3.5 h-3.5" />
              <span>[ Espace Localisation de CMD ]</span>
            </button>

            {/* Espace Sponsor */}
            <button
              type="button"
              onClick={() => navigateTo('sponsor_hub')}
              className="flex-shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-purple-500/20 hover:bg-purple-500 text-purple-300 hover:text-white border border-purple-500/40 text-xs font-black transition-all cursor-pointer shadow-xs"
              title="Espace Sponsor & Remises QR -10%"
            >
              <Gift className="w-3.5 h-3.5" />
              <span>[ Espace Sponsor ]</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Content Container */}
      <div className="max-w-5xl mx-auto px-4 pt-4">
        {/* DUAL UNIVERSES FLAGSHIP PRESENTATION CARD */}
        <div className="mb-4 bg-gradient-to-r from-slate-900 via-orange-950 to-slate-900 rounded-3xl p-4 sm:p-5 text-white border-2 border-orange-500/40 shadow-xl relative overflow-hidden">
          <div className="absolute -top-12 -right-12 w-48 h-48 bg-orange-600/20 rounded-full blur-2xl pointer-events-none" />
          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1.5 max-w-2xl">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-orange-600 text-white text-[10px] font-black uppercase tracking-wider">
                  <Crown className="w-3 h-3 text-yellow-300" />
                  Nouveau Service Premium
                </span>
                <span className="text-[11px] font-bold text-orange-200">
                  Deux grands univers réunis sur BFLV Livraison
                </span>
              </div>
              <h3 className="text-base sm:text-lg font-black tracking-tight text-white flex items-center gap-2">
                <span>Univers 1 (Quotidien) & Univers 2 (BFLV Événementiel)</span>
              </h3>
              <p className="text-xs text-slate-300 leading-relaxed font-medium">
                Besoin d'un buffet pour 50 personnes, d'un gâteau de mariage, de composition florale ou de 100 chaises et tables en location ? Commandez directement auprès de nos traiteurs et décorateurs certifiés avec livraisons programmées par camionnettes BFLV.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 flex-shrink-0">
              <button
                type="button"
                onClick={() => navigateTo('bflv_event')}
                className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-2xl bg-gradient-to-r from-orange-500 via-amber-500 to-yellow-500 hover:from-orange-600 hover:to-amber-600 text-slate-950 font-black text-xs sm:text-sm shadow-lg shadow-orange-500/30 transition-all hover:scale-105 active:scale-95 cursor-pointer"
              >
                <Crown className="w-4 h-4 text-slate-950" />
                <span>Ouvrir BFLV Événementiel</span>
                <ArrowRight className="w-4 h-4 text-slate-950" />
              </button>
            </div>
          </div>

          <div className="mt-3 pt-3 border-t border-white/10 grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px] font-semibold text-slate-300">
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
              <span>Mariages & Baptêmes</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-amber-400" />
              <span>Conférences Islamiques & Pros</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-orange-400" />
              <span>Traiteurs & Pâtisseries</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-purple-400" />
              <span>Location Mobilier & Vaisselle</span>
            </div>
          </div>
        </div>

        {/* Top Smart Search Bar with Geolocation, Voice Assistant & Quick Action */}
        <div className="bg-white rounded-3xl p-3 sm:p-4 border-2 border-slate-200/90 shadow-lg mb-4 space-y-3">
          <div className="relative flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
            <div className="relative flex-1 flex items-center">
              <Search className="w-5 h-5 text-orange-600 absolute left-4 top-3.5 pointer-events-none" />
              <input
                id="bflv-smart-search-input"
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    handleTriggerSmartSearch();
                  }
                }}
                placeholder="Recherche intelligente ou commande vocale (ex: Thiéboudienne, Boulangerie, Ciment...)"
                className="w-full pl-12 pr-20 py-3 rounded-2xl bg-slate-50 text-slate-900 border border-slate-200 text-xs sm:text-sm font-bold placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-orange-500 focus:bg-white transition-all"
              />

              {/* Voice search button inside search bar */}
              <div className="absolute right-2 flex items-center gap-1">
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="text-slate-400 hover:text-slate-700 p-1.5 cursor-pointer rounded-full hover:bg-slate-200/60"
                    title="Effacer la recherche"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setIsVoiceModalOpen(true)}
                  className="p-2 rounded-xl bg-orange-100 hover:bg-orange-200 text-orange-700 hover:text-orange-900 font-bold transition-all cursor-pointer shadow-xs flex items-center gap-1 group"
                  title="Parler à l'Assistant Vocal BFLV"
                >
                  <Mic className="w-4 h-4 text-orange-600 group-hover:scale-110 transition-transform animate-pulse" />
                  <span className="text-[10px] font-black hidden lg:inline">Voix</span>
                </button>
              </div>
            </div>

            <div className="flex items-center gap-2 flex-shrink-0">
              {/* Activer la recherche Button (Sends client directly to interactive GPS map) */}
              <button
                id="btn-activate-smart-search"
                type="button"
                onClick={() => handleTriggerSmartSearch()}
                className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-4 sm:px-5 py-3 rounded-2xl bg-gradient-to-r from-orange-500 via-orange-600 to-amber-600 hover:from-orange-600 hover:to-amber-700 text-white text-xs sm:text-sm font-black shadow-md shadow-orange-500/30 hover:shadow-orange-500/50 hover:scale-[1.02] active:scale-95 transition-all cursor-pointer ring-2 ring-orange-300"
                title="Activer la recherche intelligente et afficher les résultats sur la carte GPS"
              >
                <Sparkles className="w-4 h-4 text-amber-200 animate-pulse" />
                <span>&gt; Activer la recherche</span>
                <Navigation className="w-3.5 h-3.5 text-white/90 hidden sm:inline" />
              </button>

              {/* GPS "Près de moi" Activation Button */}
              <button
                id="btn-near-me-gps"
                type="button"
                onClick={handleActivateNearMe}
                disabled={isLocatingGps}
                className={`flex-shrink-0 flex items-center justify-center gap-1.5 px-3.5 py-3 rounded-2xl text-xs font-black transition-all cursor-pointer shadow-xs ${
                  sortBy === 'distance' || searchQuery.includes('près de moi')
                    ? 'bg-emerald-600 text-white shadow-md ring-2 ring-emerald-400'
                    : 'bg-emerald-50 text-emerald-800 hover:bg-emerald-600 hover:text-white border border-emerald-300'
                }`}
                title="Classer les commerces les plus proches de ma position GPS"
              >
                <Crosshair className={`w-4 h-4 ${isLocatingGps ? 'animate-spin' : ''}`} />
                <span className="hidden md:inline">{t('home.near_me', 'Près de moi')}</span>
              </button>
            </div>
          </div>

          {/* Voice AI Assistant Interactive Banner */}
          <div className="p-3 sm:p-3.5 rounded-2xl bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 border border-slate-700/80 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-md">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-orange-600 to-amber-500 flex items-center justify-center text-white shadow-lg flex-shrink-0">
                <Mic className="w-5 h-5 animate-pulse" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h4 className="font-black text-xs sm:text-sm text-white">Assistant & Commande Vocale BFLV</h4>
                  <span className="text-[9px] font-black uppercase px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                    Français & Wolof
                  </span>
                </div>
                <p className="text-[11px] text-slate-300 font-medium">
                  Commandez par la voix, suivez votre coursier ou envoyez un cadeau sans taper
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setIsVoiceModalOpen(true)}
              className="flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white font-black text-xs transition-all shadow-md active:scale-95 flex-shrink-0 cursor-pointer"
            >
              <Mic className="w-3.5 h-3.5" />
              <span>Activer le Micro</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* FindIt – Recherche par photo Banner */}
          <div className="p-3.5 sm:p-4 rounded-2xl bg-gradient-to-r from-amber-600 via-orange-600 to-amber-700 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-lg border border-amber-300/40">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center text-white shadow-md flex-shrink-0">
                <Camera className="w-6 h-6 text-yellow-200 animate-bounce" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h4 className="font-black text-xs sm:text-sm text-white">FindIt – Recherche par photo 📸🔍</h4>
                  <span className="text-[9px] font-black uppercase px-2 py-0.5 rounded-full bg-yellow-400 text-slate-950">
                    IA Visuelle
                  </span>
                </div>
                <p className="text-[11px] text-amber-100 font-medium">
                  Photographiez un produit pour trouver instantanément les boutiques et vendeurs qui le vendent.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setIsFindItModalOpen(true)}
              className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white text-orange-700 hover:bg-orange-50 font-black text-xs transition-all shadow-md active:scale-95 flex-shrink-0 cursor-pointer"
            >
              <Camera className="w-4 h-4 text-orange-600" />
              <span>Lancer FindIt Photo 📸</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Quick Semantic Suggestion Tags */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none text-xs">
            <span className="text-[10px] font-extrabold uppercase text-slate-400 tracking-wider flex-shrink-0 flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-orange-500" />
              {t('home.suggested', 'Suggéré :')}
            </span>
            {searchSuggestions.map((sug) => (
              <button
                key={sug.label}
                type="button"
                onClick={() => {
                  if (sug.isNearMe) {
                    handleActivateNearMe();
                  } else {
                    handleTriggerSmartSearch(sug.query);
                  }
                }}
                className={`flex-shrink-0 px-2.5 py-1 rounded-xl text-[11px] font-extrabold transition-all cursor-pointer ${
                  searchQuery.toLowerCase() === sug.query.toLowerCase()
                    ? 'bg-orange-600 text-white shadow-xs'
                    : 'bg-slate-100 hover:bg-orange-100 text-slate-700 hover:text-orange-900 border border-slate-200/80'
                }`}
              >
                {sug.label}
              </button>
            ))}
          </div>

          {/* Sorting Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 text-xs">
            <div className="flex items-center gap-1.5 text-slate-600 font-bold text-[11px]">
              <SlidersHorizontal className="w-3.5 h-3.5 text-slate-400" />
              <span>{t('home.sort_by', 'Trier par :')}</span>
              <button
                type="button"
                onClick={() => setSortBy('relevance')}
                className={`px-2 py-0.5 rounded-lg font-bold transition-all ${
                  sortBy === 'relevance' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                {t('home.sort_relevance', '⭐ Pertinence')}
              </button>
              <button
                type="button"
                onClick={() => setSortBy('distance')}
                className={`px-2 py-0.5 rounded-lg font-bold transition-all ${
                  sortBy === 'distance' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                {t('home.sort_distance', '📍 Proximité')}
              </button>
              <button
                type="button"
                onClick={() => setSortBy('eta')}
                className={`px-2 py-0.5 rounded-lg font-bold transition-all ${
                  sortBy === 'eta' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                {t('home.sort_eta', '⚡ Rapidité (ETA)')}
              </button>
              <button
                type="button"
                onClick={() => setSortBy('price')}
                className={`px-2 py-0.5 rounded-lg font-bold transition-all ${
                  sortBy === 'price' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                {t('home.sort_price', '🏷️ Prix')}
              </button>
            </div>

            <div className="text-[11px] text-slate-400 font-medium">
              {t('home.zone_gps', 'Zone GPS :')} <span className="font-bold text-slate-700">{displayCity}</span>
              {clientGpsCoords && <span className="text-emerald-600 font-bold ml-1">(Live GPS)</span>}
            </div>
          </div>
        </div>

        {/* Territoires, Système de Sécurité & Accès Direct Tableau de bord Entreprise Navigation Ribbon */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 mb-4">
          {/* Continents Space Trigger */}
          <button
            onClick={() => setIsContinentsModalOpen(true)}
            className="flex items-center justify-between p-3 rounded-2xl bg-white border border-slate-200/90 shadow-xs hover:border-orange-400 hover:bg-orange-50/40 transition-all text-left cursor-pointer group"
          >
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-orange-100 text-orange-600 flex items-center justify-center font-bold text-base">
                {selectedCountry?.flag || '🌍'}
              </div>
              <div>
                <span className="text-[10px] font-extrabold uppercase text-slate-400 block tracking-wider">
                  {t('home.territories_continents', 'Territoires & Continents')}
                </span>
                <span className="text-xs font-black text-slate-900 group-hover:text-orange-600">
                  {selectedCountry?.name || 'France'} • {displayCity}
                </span>
              </div>
            </div>
            <span className="text-[11px] font-bold text-orange-600 bg-orange-100/70 px-2 py-0.5 rounded-lg">
              {t('home.change_zone', 'Changer 🇪🇺 🌍')}
            </span>
          </button>

          {/* Security System Trigger */}
          <button
            onClick={() => setIsSecurityModalOpen(true)}
            className="flex items-center justify-between p-3 rounded-2xl bg-white border border-emerald-200/90 shadow-xs hover:border-emerald-500 hover:bg-emerald-50/40 transition-all text-left cursor-pointer group"
          >
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
                <ShieldCheck className="w-5 h-5 text-emerald-600" />
              </div>
              <div>
                <span className="text-[10px] font-extrabold uppercase text-emerald-700 block tracking-wider flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
                  {t('home.security_system_bflv', 'Système de Sécurité BFLV')}
                </span>
                <span className="text-xs font-black text-slate-900 group-hover:text-emerald-700">
                  {t('home.security_system_desc', 'Contrôle Commande & Consignes Livreur Actifs')}
                </span>
              </div>
            </div>
            <span className="text-[11px] font-bold text-emerald-700 bg-emerald-100/80 px-2 py-0.5 rounded-lg">
              {t('home.secured_100', '100% Sécurisé')}
            </span>
          </button>

          {/* Direct Trigger to Tableau de bord Entreprise & Livreurs */}
          <button
            id="btn-direct-access-enterprise-dashboard-home"
            onClick={() => {
              loginAsRole('entreprise');
              navigateTo('enterprise_space');
            }}
            className="flex items-center justify-between p-3 rounded-2xl bg-gradient-to-r from-orange-500/10 via-amber-500/10 to-orange-500/15 border border-orange-300 shadow-xs hover:border-orange-500 hover:bg-orange-50 transition-all text-left cursor-pointer group"
          >
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-orange-600 text-white flex items-center justify-center shadow-xs">
                <Building2 className="w-4 h-4" />
              </div>
              <div>
                <span className="text-[10px] font-extrabold uppercase text-orange-600 block tracking-wider flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-amber-500" />
                  Espace Entreprise
                </span>
                <span className="text-xs font-black text-slate-900 group-hover:text-orange-600">
                  Tableau de bord Entreprise
                </span>
              </div>
            </div>
            <span className="text-[11px] font-black text-white bg-gradient-to-r from-orange-600 to-amber-600 px-2.5 py-1 rounded-lg shadow-xs flex items-center gap-1">
              <span>Ouvrir</span>
              <ArrowRight className="w-3 h-3" />
            </span>
          </button>
        </div>

        {/* L'AFFICHE D'ACCUEIL OFFICIELLE INTERACTIVE (Grand Tableau Orange avec Fonctionnalités) */}
        <div className="bg-gradient-to-r from-orange-600 via-orange-500 to-amber-500 text-white rounded-3xl p-5 sm:p-7 shadow-xl shadow-orange-500/20 mb-6 relative overflow-hidden">
          <div className="absolute right-0 bottom-0 translate-x-8 translate-y-8 w-56 h-56 rounded-full bg-white/10 blur-2xl pointer-events-none" />
          <div className="absolute top-0 right-0 p-4 opacity-10 pointer-events-none">
            <Sparkles className="w-32 h-32 text-white" />
          </div>

          <div className="relative z-10 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 bg-white/20 backdrop-blur-md text-white text-[11px] font-extrabold uppercase tracking-wider px-3 py-1 rounded-full border border-white/20">
                <span className="w-2 h-2 rounded-full bg-emerald-300 animate-pulse" />
                {t('home.official_platform', 'PLATEFORME OFFICIELLE BFLV LIVRAISON DIRECTE')}
              </span>

              <span className="text-xs font-bold text-amber-100 bg-black/20 px-3 py-1 rounded-full backdrop-blur-xs">
                {t('home.active_zone', 'Zone Active :')} <strong>{displayCity}</strong> ({selectedCountry?.name || 'Local'})
              </span>
            </div>

            <div>
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black tracking-tight leading-tight mb-2">
                {t('home.hero_title', 'Vos commerces préférés livrés chez vous en quelques minutes.')}
              </h1>
              <p className="text-xs sm:text-sm text-orange-100 font-medium leading-relaxed max-w-2xl">
                {t('home.hero_subtitle', 'Boulangeries, quincailleries & outillage, tech & informatique, pièces & véhicules, stations-service, restaurants et épiceries à {city}.', { city: displayCity })}
              </p>
            </div>

            {/* FONCTIONNALITÉS INTERACTIVES DIRECTES SUR LE TABLEAU ORANGE */}
            <div className="pt-2 border-t border-white/20 space-y-3">
              <div className="text-[11px] font-black uppercase tracking-wider text-amber-200 flex items-center gap-1.5">
                <Zap className="w-3.5 h-3.5 text-amber-200" />
                <span>{t('home.quick_actions_title', 'Fonctionnalités & Actions Rapides BFLV :')}</span>
              </div>

              {/* Action Buttons Grid inside the Orange Board */}
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
                {/* 1. Cages Produits */}
                <button
                  type="button"
                  onClick={() => {
                    setActiveViewTab('cages_produits');
                    window.scrollTo({ top: 400, behavior: 'smooth' });
                  }}
                  className={`p-2.5 rounded-2xl flex flex-col items-center justify-center text-center transition-all cursor-pointer backdrop-blur-md border ${
                    activeViewTab === 'cages_produits'
                      ? 'bg-white text-orange-700 border-white shadow-lg scale-102 font-black'
                      : 'bg-white/15 hover:bg-white/25 text-white border-white/20 font-bold'
                  }`}
                >
                  <Package className="w-4 h-4 mb-1 text-amber-200" />
                  <span className="text-[11px] leading-tight">{t('home.cages_products', 'Cages Produits')}</span>
                  <span className="text-[9px] opacity-80">{t('home.articles_count', '{count} articles', { count: filteredProducts.length })}</span>
                </button>

                {/* 2. Commerces Locaux */}
                <button
                  type="button"
                  onClick={() => {
                    setActiveViewTab('commerces');
                    window.scrollTo({ top: 400, behavior: 'smooth' });
                  }}
                  className={`p-2.5 rounded-2xl flex flex-col items-center justify-center text-center transition-all cursor-pointer backdrop-blur-md border ${
                    activeViewTab === 'commerces'
                      ? 'bg-white text-orange-700 border-white shadow-lg scale-102 font-black'
                      : 'bg-white/15 hover:bg-white/25 text-white border-white/20 font-bold'
                  }`}
                >
                  <Store className="w-4 h-4 mb-1 text-amber-200" />
                  <span className="text-[11px] leading-tight">{t('home.businesses', 'Commerces')}</span>
                  <span className="text-[9px] opacity-80">{t('home.stores_count', '{count} boutiques', { count: filteredEnterprises.length })}</span>
                </button>

                {/* 3. Localisation CMD */}
                <button
                  type="button"
                  onClick={() => navigateTo('order_tracking')}
                  className="p-2.5 rounded-2xl bg-white/15 hover:bg-white/25 text-white border border-white/20 flex flex-col items-center justify-center text-center font-bold transition-all cursor-pointer backdrop-blur-md hover:scale-102"
                >
                  <Navigation className="w-4 h-4 mb-1 text-sky-200" />
                  <span className="text-[11px] leading-tight">{t('home.gps_tracking_btn', 'Suivi GPS CMD')}</span>
                  <span className="text-[9px] text-amber-200">{t('home.realtime', 'Temps réel')}</span>
                </button>

                {/* 4. Modes de Paiement */}
                <button
                  type="button"
                  onClick={() => setIsPaymentModalOpen(true)}
                  className="p-2.5 rounded-2xl bg-white/15 hover:bg-white/25 text-white border border-white/20 flex flex-col items-center justify-center text-center font-bold transition-all cursor-pointer backdrop-blur-md hover:scale-102"
                >
                  <CreditCard className="w-4 h-4 mb-1 text-emerald-200" />
                  <span className="text-[11px] leading-tight">{t('home.payments_btn', 'Paiements')}</span>
                  <span className="text-[9px] text-emerald-200">Wave • OM • CB</span>
                </button>

                {/* 5. Contrôle Sécurité SCT */}
                <button
                  type="button"
                  onClick={() => setIsSecurityModalOpen(true)}
                  className="p-2.5 rounded-2xl bg-white/15 hover:bg-white/25 text-white border border-white/20 flex flex-col items-center justify-center text-center font-bold transition-all cursor-pointer backdrop-blur-md hover:scale-102"
                >
                  <ShieldCheck className="w-4 h-4 mb-1 text-teal-200" />
                  <span className="text-[11px] leading-tight">{t('home.security_sct', 'Sécurité SCT')}</span>
                  <span className="text-[9px] text-emerald-200">{t('home.guaranteed_100', '100% Garanti')}</span>
                </button>

                {/* 6. Tableau de bord Entreprise & Livreurs */}
                <button
                  type="button"
                  id="btn-orange-board-enterprise-dashboard"
                  onClick={() => {
                    loginAsRole('entreprise');
                    navigateTo('enterprise_space');
                  }}
                  className="p-2.5 rounded-2xl bg-amber-400 text-orange-950 border border-amber-300 flex flex-col items-center justify-center text-center font-black transition-all cursor-pointer backdrop-blur-md hover:scale-105 shadow-md"
                >
                  <Building2 className="w-4 h-4 mb-1 text-orange-900" />
                  <span className="text-[11px] leading-tight">TBL Entreprise</span>
                  <span className="text-[9px] text-orange-900 font-extrabold">Gestion &amp; Livreurs</span>
                </button>
              </div>

              {/* Quick Category Express Chips inside the board */}
              <div className="pt-2 flex flex-wrap items-center gap-1.5 text-xs text-orange-100">
                <span className="text-[10px] uppercase font-black text-amber-200">{t('home.direct_access', 'Accès Direct :')}</span>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCategory('metaux_quincaillerie');
                    setActiveViewTab('cages_produits');
                  }}
                  className="px-2.5 py-1 bg-black/20 hover:bg-white hover:text-orange-700 rounded-lg text-[11px] font-bold border border-white/20 transition-all cursor-pointer flex items-center gap-1"
                >
                  <Hammer className="w-3 h-3 text-amber-300" />
                  <span>{t('home.hardware_btp', 'Quincaillerie & BTP')}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setSelectedCategory('boulangerie');
                    setActiveViewTab('cages_produits');
                  }}
                  className="px-2.5 py-1 bg-black/20 hover:bg-white hover:text-orange-700 rounded-lg text-[11px] font-bold border border-white/20 transition-all cursor-pointer flex items-center gap-1"
                >
                  <Croissant className="w-3 h-3 text-amber-300" />
                  <span>{t('home.bakery_flour', 'Boulangerie & Farine')}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setSelectedCategory('tech_materiel');
                    setActiveViewTab('cages_produits');
                  }}
                  className="px-2.5 py-1 bg-black/20 hover:bg-white hover:text-orange-700 rounded-lg text-[11px] font-bold border border-white/20 transition-all cursor-pointer flex items-center gap-1"
                >
                  <Laptop className="w-3 h-3 text-amber-300" />
                  <span>Tech & Informatique</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setSelectedCategory('automobile_pieces');
                    setActiveViewTab('cages_produits');
                  }}
                  className="px-2.5 py-1 bg-black/20 hover:bg-white hover:text-orange-700 rounded-lg text-[11px] font-bold border border-white/20 transition-all cursor-pointer flex items-center gap-1"
                >
                  <Car className="w-3 h-3 text-amber-300" />
                  <span>Pièces Auto</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setSelectedCategory('station_essence');
                    setActiveViewTab('cages_produits');
                  }}
                  className="px-2.5 py-1 bg-black/20 hover:bg-white hover:text-orange-700 rounded-lg text-[11px] font-bold border border-white/20 transition-all cursor-pointer flex items-center gap-1"
                >
                  <Fuel className="w-3 h-3 text-amber-300" />
                  <span>Stations & Gaz</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setSelectedCategory('toutes');
                    setActiveViewTab('cages_produits');
                  }}
                  className="px-2.5 py-1 bg-white text-orange-700 rounded-lg text-[11px] font-black transition-all cursor-pointer shadow-xs"
                >
                  Tout Voir ✨
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Live GPS Map preview if an active order exists */}
        {activeOrder && (
          <div className="mb-6 p-4 rounded-3xl bg-slate-900 text-white shadow-xl border border-slate-800">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
                <span className="text-xs font-mono font-bold text-amber-400">
                  SUIVI GPS EN DIRECT — COMMANDE #{activeOrder.orderNumber}
                </span>
              </div>
              <button
                onClick={() => navigateTo('order_tracking')}
                className="text-xs font-bold text-orange-400 hover:text-orange-300 underline cursor-pointer"
              >
                Plein écran
              </button>
            </div>

            <RealTimeMap
              orderNumber={activeOrder.orderNumber}
              vendorName={activeOrder.enterpriseName}
              vendorCoords={activeOrder.coordinates?.enterprise || { lat: 14.671, lng: -17.432 }}
              clientCoords={activeOrder.coordinates?.client || { lat: 14.712, lng: -17.478 }}
              driverCoords={activeOrder.coordinates?.driver || { lat: 14.705, lng: -17.455 }}
              status={activeOrder.status}
              estimatedMinutes={activeOrder.estimatedDeliveryTime || '8-14 min'}
            />
          </div>
        )}

        {/* Category Filter Chips */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none mb-5">
          {categories.map((cat) => {
            const isSelected = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`flex-shrink-0 flex items-center gap-2 px-3.5 py-2 rounded-2xl text-xs font-black transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-slate-900 text-white shadow-md scale-[1.02]'
                    : 'bg-white text-slate-700 border border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                }`}
              >
                <span>{cat.icon}</span>
                <span>{cat.label}</span>
              </button>
            );
          })}
        </div>

        {/* Primary View Switcher Tabs */}
        <div className="flex items-center gap-2 sm:gap-3 mb-6 overflow-x-auto pb-1">
          {/* TAB 1: CARTE GPS & RECHERCHE DES ENTREPRISES */}
          <button
            id="tab-btn-carte-gps"
            onClick={() => {
              setActiveViewTab('carte_gps');
              setSearchDisplayMode('map_and_cards');
              setTimeout(() => {
                const mapElem = document.getElementById('bflv-search-map-section');
                if (mapElem) {
                  mapElem.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }
              }, 50);
            }}
            className={`px-4 sm:px-5 py-2.5 rounded-2xl text-xs sm:text-sm font-extrabold transition-all whitespace-nowrap flex items-center gap-2 cursor-pointer shadow-xs ${
              activeViewTab === 'carte_gps'
                ? 'bg-gradient-to-r from-orange-600 to-amber-600 text-white shadow-lg shadow-orange-500/30 ring-2 ring-orange-400 scale-[1.02]'
                : 'bg-white text-slate-700 border border-slate-200 hover:bg-orange-50 hover:text-orange-900'
            }`}
          >
            <Navigation className="w-4 h-4 text-amber-300 animate-pulse" />
            <span>🗺️ Carte GPS & Recherche Entreprises ({smartSearchResults.length})</span>
          </button>

          <button
            id="tab-btn-smart-search"
            onClick={() => {
              setActiveViewTab('recherche');
              setSearchDisplayMode('cards_only');
            }}
            className={`px-4 sm:px-5 py-2.5 rounded-2xl text-xs sm:text-sm font-extrabold transition-all whitespace-nowrap flex items-center gap-1.5 cursor-pointer ${
              activeViewTab === 'recherche'
                ? 'bg-orange-600 text-white shadow-md shadow-orange-500/25 ring-2 ring-orange-400'
                : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
            }`}
          >
            <Sparkles className="w-4 h-4 text-orange-500" />
            <span>🔍 Fiches & Produits ({smartSearchResults.length})</span>
          </button>

          <button
            onClick={() => setActiveViewTab('commerces')}
            className={`px-4 sm:px-5 py-2.5 rounded-2xl text-xs sm:text-sm font-extrabold transition-all whitespace-nowrap cursor-pointer ${
              activeViewTab === 'commerces'
                ? 'bg-orange-600 text-white shadow-md shadow-orange-500/25'
                : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
            }`}
          >
            🏢 Tous les Commerces ({filteredEnterprises.length})
          </button>

          <button
            onClick={() => setActiveViewTab('cages_produits')}
            className={`px-4 sm:px-5 py-2.5 rounded-2xl text-xs sm:text-sm font-extrabold transition-all whitespace-nowrap flex items-center gap-1.5 cursor-pointer ${
              activeViewTab === 'cages_produits'
                ? 'bg-orange-600 text-white shadow-md shadow-orange-500/25'
                : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
            }`}
          >
            <Package className="w-4 h-4" />
            <span>Cages de Produits & Commandes Directes ({filteredProducts.length})</span>
          </button>

          <button
            onClick={() => setActiveViewTab('livreurs')}
            className={`px-4 sm:px-5 py-2.5 rounded-2xl text-xs sm:text-sm font-extrabold transition-all whitespace-nowrap flex items-center gap-1.5 cursor-pointer ${
              activeViewTab === 'livreurs'
                ? 'bg-orange-600 text-white shadow-md shadow-orange-500/25'
                : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
            }`}
          >
            <Bike className="w-4 h-4" />
            <span>Livreurs IA ({geoScopedDrivers.length})</span>
          </button>

          <button
            onClick={() => {
              if (orders.length > 0) {
                navigateTo('order_tracking');
              } else {
                setActiveViewTab('commandes');
              }
            }}
            className={`px-4 sm:px-5 py-2.5 rounded-2xl text-xs sm:text-sm font-extrabold transition-all whitespace-nowrap flex items-center gap-1.5 cursor-pointer ${
              activeViewTab === 'commandes'
                ? 'bg-orange-600 text-white shadow-md shadow-orange-500/25'
                : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
            }`}
          >
            <Clock className="w-4 h-4" />
            <span>Commandes ({orders.length})</span>
          </button>
        </div>

        {/* TAB 0 & TAB 1: CARTE GPS INTERACTIVE & RECHERCHE DES ENTREPRISES */}
        {(activeViewTab === 'carte_gps' || activeViewTab === 'recherche') && (
          <div className="space-y-5">
            {/* Search Header Banner & Intent Mode Info */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 bg-white p-4 rounded-3xl border border-slate-200 shadow-sm">
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-orange-100 text-orange-900 font-black text-xs">
                    <Sparkles className="w-3.5 h-3.5 text-orange-600 animate-pulse" />
                    BFLV IA RECHERCHE & GPS
                  </span>

                  {smartSearchExecution.isSingleClosestIntent && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-amber-500 text-white font-black text-xs shadow-xs animate-bounce">
                      🎯 POINTAGE DIRECT : LE PLUS PROCHE
                    </span>
                  )}

                  {smartSearchExecution.isNeighborhoodAllIntent && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-emerald-600 text-white font-black text-xs shadow-xs">
                      🏘️ COMMERCES DU QUARTIER
                    </span>
                  )}

                  <span className="text-xs font-extrabold text-slate-700 bg-slate-100 px-2.5 py-1 rounded-xl border border-slate-200">
                    {smartSearchResults.length} résultat{smartSearchResults.length > 1 ? 's' : ''}
                  </span>
                </div>

                <h2 className="text-base sm:text-lg font-black text-slate-900 mt-1 flex items-center gap-2">
                  <span>{smartSearchExecution.targetScopeLabel}</span>
                </h2>

                <p className="text-xs text-slate-500 mt-0.5">
                  {searchQuery.trim()
                    ? `Requête : « ${searchQuery} » • Zone : ${selectedCity} (${selectedCountry?.name || 'Local'})`
                    : `Tous les commerces & produits recommandés à ${selectedCity}`}
                  {' • '}
                  Position GPS dynamique & itinéraires synchronisés.
                </p>
              </div>

              {/* Display Mode Switcher & Reset Button */}
              <div className="flex items-center gap-2 flex-wrap self-start md:self-auto">
                <div className="flex items-center bg-slate-100 p-1 rounded-2xl border border-slate-200 text-xs font-bold">
                  <button
                    type="button"
                    onClick={() => setSearchDisplayMode('map_and_cards')}
                    className={`flex items-center gap-1 px-2.5 py-1.5 rounded-xl transition-all cursor-pointer ${
                      searchDisplayMode === 'map_and_cards'
                        ? 'bg-white text-slate-900 shadow-xs font-black'
                        : 'text-slate-500 hover:text-slate-900'
                    }`}
                    title="Afficher la Carte GPS et la Grille de Produits"
                  >
                    <Layers className="w-3.5 h-3.5 text-orange-600" />
                    <span>Carte + Fiches</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setSearchDisplayMode('map_only')}
                    className={`flex items-center gap-1 px-2.5 py-1.5 rounded-xl transition-all cursor-pointer ${
                      searchDisplayMode === 'map_only'
                        ? 'bg-white text-slate-900 shadow-xs font-black'
                        : 'text-slate-500 hover:text-slate-900'
                    }`}
                    title="Afficher la Carte GPS seule"
                  >
                    <MapIcon className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Carte Seule</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setSearchDisplayMode('cards_only')}
                    className={`flex items-center gap-1 px-2.5 py-1.5 rounded-xl transition-all cursor-pointer ${
                      searchDisplayMode === 'cards_only'
                        ? 'bg-white text-slate-900 shadow-xs font-black'
                        : 'text-slate-500 hover:text-slate-900'
                    }`}
                    title="Afficher uniquement les Fiches"
                  >
                    <LayoutGrid className="w-3.5 h-3.5 text-blue-600" />
                    <span>Fiches Seules</span>
                  </button>
                </div>

                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="text-xs font-bold text-slate-500 hover:text-orange-600 flex items-center gap-1 bg-slate-100 hover:bg-slate-200 px-3 py-2 rounded-xl transition-colors cursor-pointer"
                    title="Effacer la recherche"
                  >
                    <X className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Effacer</span>
                  </button>
                )}
              </div>
            </div>

            {/* INTERACTIVE GPS MAP COMPONENT */}
            {searchDisplayMode !== 'cards_only' && (
              <div id="bflv-search-map-section" className="space-y-2 scroll-mt-24">
                <div className="flex items-center justify-between px-1 text-xs">
                  <span className="font-black text-slate-800 flex items-center gap-1.5">
                    <Navigation className="w-4 h-4 text-orange-600" />
                    <span>Carte GPS & Itinéraire en direct</span>
                    {smartSearchExecution.isSingleClosestIntent && (
                      <span className="text-[11px] font-bold text-amber-700 bg-amber-100 px-2 py-0.5 rounded-md">
                        Tracé automatique vers le commerce le plus proche
                      </span>
                    )}
                  </span>

                  <span className="text-[11px] text-slate-500">
                    Cliquez sur une épingle pour voir la boutique ou lancer l'itinéraire
                  </span>
                </div>

                <LiveSearchGpsMap
                  clientCoords={{ lat: effectiveClientLocation.lat, lng: effectiveClientLocation.lng }}
                  clientAddressLabel={effectiveClientLocation.label}
                  results={
                    smartSearchResults.length > 0
                      ? smartSearchResults
                      : geoScopedEnterprises.map((e) => ({
                          enterprise: e,
                          matchType: 'enterprise_name' as const,
                          relevanceScore: 10,
                          score: 10,
                          distanceKm: 2.5,
                          distanceFormatted: '2.5 km',
                          estimatedDeliveryMin: '25 min',
                          estimatedDeliveryMaxMin: 35,
                          estimatedMinutesRange: { min: 20, max: 35 },
                          etaBreakdown: {
                            prepTimeMin: 10,
                            roadTravelMin: 12,
                            trafficDelayMin: 3,
                            driverPickupMin: 5,
                            totalMin: 25,
                            trafficStatus: 'fluide' as const,
                            trafficLabel: 'Fluide',
                            explanation: 'Conditions normales',
                          },
                          deliveryFee: e.deliveryFee || 1000,
                          isFreeDelivery: !!e.freeDeliveryEnabled,
                          matchReason: 'Commerce local',
                          isClosest: false,
                          isNeighborhoodMatch: true,
                        }))
                  }
                  searchQuery={searchQuery}
                  searchMode={smartSearchExecution.searchMode}
                  isSingleClosestIntent={smartSearchExecution.isSingleClosestIntent}
                  currencySymbol={currencySymbol}
                  onSelectEnterprise={handleSelectEnterprise}
                  onDirectOrder={handleDirectOrder}
                  onAddToCart={handleAddToCart}
                  onSearchChange={handleTriggerSmartSearch}
                />
              </div>
            )}

            {/* SINGLE CLOSEST HIGHLIGHT HERO (Quand le client cherche "le plus proche") */}
            {smartSearchExecution.isSingleClosestIntent && smartSearchExecution.closestResult && (
              <div className="p-4 rounded-3xl bg-gradient-to-r from-amber-500 via-orange-500 to-orange-600 text-white shadow-lg flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-3.5">
                  <div className="w-12 h-12 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center text-2xl flex-shrink-0 border border-white/30">
                    🎯
                  </div>
                  <div>
                    <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 bg-black/20 rounded-md">
                      Résultat Prioritaire GPS : Le Plus Proche
                    </span>
                    <h3 className="text-base sm:text-lg font-black leading-tight mt-0.5">
                      {smartSearchExecution.closestResult.enterprise.name}
                    </h3>
                    <p className="text-xs text-orange-100 font-medium">
                      📍 À seulement <strong>{smartSearchExecution.closestResult.distanceFormatted}</strong> de vous ({smartSearchExecution.closestResult.enterprise.district}) • Livraison estimée en <strong>{smartSearchExecution.closestResult.estimatedDeliveryMin}</strong>
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleSelectEnterprise(smartSearchExecution.closestResult!.enterprise.id)}
                  className="w-full sm:w-auto px-5 py-2.5 rounded-2xl bg-white text-orange-700 hover:bg-orange-50 font-black text-xs shadow-md transition-all flex items-center justify-center gap-1.5 cursor-pointer flex-shrink-0"
                >
                  <span>Commander immédiatement</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}

            {/* PRODUCT / ENTERPRISE RESULT CARDS */}
            {searchDisplayMode !== 'map_only' && (
              <>
                {smartSearchResults.length === 0 ? (
                  <div className="bg-white rounded-3xl p-10 text-center border border-slate-200 shadow-sm space-y-3">
                    <Search className="w-12 h-12 text-slate-300 mx-auto" />
                    <h3 className="text-base font-black text-slate-800">
                      Aucun résultat exact trouvé pour « {searchQuery} » à {selectedCity}
                    </h3>
                    <p className="text-xs text-slate-500 max-w-md mx-auto">
                      Essayez un mot-clé ou formulez votre demande (ex: « La boulangerie la plus proche », « Tous les restaurants du quartier », « Pizza », « Quincaillerie »).
                    </p>
                    <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
                      <button
                        type="button"
                        onClick={() => setSearchQuery('')}
                        className="px-4 py-2 bg-orange-600 text-white rounded-xl text-xs font-bold cursor-pointer"
                      >
                        Voir tous les commerces
                      </button>
                      <button
                        type="button"
                        onClick={() => setSearchQuery('la boulangerie la plus proche')}
                        className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold cursor-pointer"
                      >
                        🥖 Boulangerie la plus proche
                      </button>
                      <button
                        type="button"
                        onClick={() => setSearchQuery('tous les restaurants du quartier')}
                        className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold cursor-pointer"
                      >
                        🍽️ Restaurants du quartier
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between px-1">
                      <h3 className="text-sm font-black text-slate-800 flex items-center gap-1.5">
                        <Package className="w-4 h-4 text-orange-600" />
                        <span>Fiches des commerces & Produits correspondants ({smartSearchResults.length})</span>
                      </h3>
                      <span className="text-xs text-slate-400 font-medium">
                        Tri actuel : {sortBy === 'distance' ? 'Proximité GPS' : sortBy === 'eta' ? 'Rapidité' : sortBy === 'price' ? 'Prix' : 'Pertinence'}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                      {smartSearchResults.map((result) => (
                        <SmartSearchCard
                          key={`${result.enterprise.id}-${result.matchedProduct?.id || 'main'}`}
                          result={result}
                          currencySymbol={currencySymbol}
                          onSelectEnterprise={handleSelectEnterprise}
                          onAddToCart={handleAddToCart}
                          onDirectOrder={handleDirectOrder}
                        />
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        )}

        {/* TAB 1: CAGES DE PRODUITS & COMMANDES DIRECTES (Product Cages) */}
        {activeViewTab === 'cages_produits' && (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h2 className="text-base sm:text-lg font-black text-slate-900 flex items-center gap-2">
                  <span>Cages de Produits Mis en Vente</span>
                  <span className="text-xs font-bold text-orange-600 bg-orange-50 px-2.5 py-0.5 rounded-full border border-orange-200">
                    {filteredProducts.length} articles disponibles
                  </span>
                </h2>
                <p className="text-xs text-slate-500">
                  Produits mis en vente par les commerçants de {selectedCity}. Vous pouvez modifier toute cage, prendre vos photos et ajuster vos prix.
                </p>
              </div>

              <div className="bg-amber-50 border border-amber-200/90 px-3 py-1.5 rounded-xl text-[11px] text-amber-900 font-bold flex items-center gap-1.5 self-start sm:self-auto shadow-2xs">
                <Camera className="w-3.5 h-3.5 text-orange-600 flex-shrink-0" />
                <span>Vendeurs : Cliquez sur « Modifier Photo » pour personnaliser votre cage</span>
              </div>
            </div>

            {filteredProducts.length === 0 ? (
              <div className="bg-white rounded-3xl p-12 text-center border border-slate-200">
                <Package className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                <h3 className="text-sm font-bold text-slate-800 mb-1">
                  Aucun produit dans cette catégorie à {selectedCity}
                </h3>
                <p className="text-xs text-slate-500 mb-4">
                  Sélectionnez « Tous les Commerces & Cages » pour explorer l'ensemble des cages de produits.
                </p>
                <button
                  onClick={() => setSelectedCategory('toutes')}
                  className="px-4 py-2 bg-orange-600 text-white rounded-xl text-xs font-bold cursor-pointer"
                >
                  Voir tous les produits
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredProducts.map((prod) => {
                  const ent = enterprises.find((e) => e.id === prod.enterpriseId);

                  return (
                    <div
                      key={prod.id}
                      className="bg-white rounded-3xl border-2 border-slate-200/90 shadow-sm hover:border-orange-500 hover:shadow-xl transition-all overflow-hidden flex flex-col justify-between group"
                    >
                      <div>
                        {/* Cage Product Image Header with Photo Edit Button */}
                        <div className="relative h-48 w-full bg-slate-100 overflow-hidden group/img">
                          <img
                            src={prod.image}
                            alt={prod.name}
                            className="w-full h-full object-cover group-hover/img:scale-105 transition-transform duration-300"
                          />
                          <div className="absolute top-3 left-3 bg-slate-900/90 backdrop-blur-xs text-white px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider shadow-xs">
                            {prod.category}
                          </div>
                          {prod.stock > 0 ? (
                            <div className="absolute top-3 right-3 bg-emerald-500 text-white px-2 py-0.5 rounded-full text-[10px] font-extrabold shadow-xs">
                              En stock ({prod.stock})
                            </div>
                          ) : (
                            <div className="absolute top-3 right-3 bg-red-500 text-white px-2 py-0.5 rounded-full text-[10px] font-bold shadow-xs">
                              Épuisé
                            </div>
                          )}

                          {/* Fast Camera / Photo Edit Button on Image */}
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setEditingProduct(prod);
                              setIsEditModalOpen(true);
                            }}
                            className="absolute bottom-2.5 right-2.5 bg-black/75 hover:bg-orange-600 text-white px-2.5 py-1.5 rounded-xl text-[10px] font-black shadow-lg backdrop-blur-xs flex items-center gap-1.5 border border-white/20 transition-all cursor-pointer hover:scale-105"
                            title="Changer la photo ou modifier ce produit"
                          >
                            <Camera className="w-3.5 h-3.5 text-amber-300" />
                            <span>Prendre / Changer Photo</span>
                          </button>
                        </div>

                        {/* Cage Body Details */}
                        <div className="p-4 space-y-2.5">
                          {/* Seller Banner */}
                          <div className="flex items-center justify-between text-xs pb-1 border-b border-slate-100">
                            <span className="font-extrabold text-orange-600 truncate max-w-[170px]">
                              {ent?.name || 'Vendeur Agréé'}
                            </span>
                            <span className="text-[10px] text-slate-400 font-medium">
                              {ent?.district || selectedCity}
                            </span>
                          </div>

                          <h3 className="font-black text-sm text-slate-900 leading-snug">
                            {prod.name}
                          </h3>

                          <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
                            {prod.description}
                          </p>

                          {/* Consignes du Vendeur & Sécurité (Vendeur fixées) */}
                          <div className="p-2.5 bg-amber-50 rounded-2xl border border-amber-200/80 text-[11px] space-y-1">
                            <div className="flex items-center gap-1 font-black text-amber-900">
                              <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
                              <span>Consigne du Vendeur (Sur la Cage) :</span>
                            </div>
                            <p className="text-slate-700 text-[10px] leading-relaxed">
                              {prod.safetyInstructions ||
                                'Transport sécurisé, maintien au frais et manipulation soignée.'}
                            </p>
                          </div>

                          {/* Price Tag (Set by Seller) */}
                          <div className="flex items-baseline justify-between pt-1">
                            <div>
                              <span className="text-[10px] uppercase font-bold text-slate-400 block">
                                Prix fixé par le vendeur
                              </span>
                              <span className="text-lg font-black text-slate-900">
                                {prod.price.toLocaleString()}{' '}
                                <span className="text-xs font-bold text-orange-600">{currencySymbol}</span>
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Action Buttons: Edit + Order */}
                      <div className="p-4 pt-0 space-y-2">
                        {/* Edit Product / Photo Button */}
                        <button
                          type="button"
                          onClick={() => {
                            setEditingProduct(prod);
                            setIsEditModalOpen(true);
                          }}
                          className="w-full py-2 bg-slate-100 hover:bg-orange-50 hover:text-orange-700 hover:border-orange-300 text-slate-700 font-extrabold text-xs rounded-xl border border-slate-200 flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                        >
                          <Edit3 className="w-3.5 h-3.5 text-orange-600" />
                          <span>Modifier la Photo, Titre, Prix ou Consigne</span>
                        </button>

                        {/* Discuter & Négocier Button */}
                        <button
                          type="button"
                          onClick={() => {
                            startConversation(currentUser?.id || 'usr_client_sample', prod.enterpriseId, prod);
                            navigateTo('bflv_discussion');
                          }}
                          className="w-full py-2.5 bg-orange-100 hover:bg-orange-200 text-orange-900 font-extrabold text-xs rounded-xl border border-orange-300 flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-2xs"
                        >
                          <MessageSquare className="w-4 h-4 text-orange-600" />
                          <span>💬 Discuter & Négocier le Prix</span>
                        </button>

                        {/* Commander Button (Direct Security & Safety Workflow) */}
                        <button
                          type="button"
                          onClick={() => setDirectOrderProduct(prod)}
                          disabled={!prod.isAvailable || prod.stock <= 0}
                          className="w-full py-3 bg-gradient-to-r from-orange-600 via-orange-500 to-amber-500 hover:from-orange-700 hover:to-amber-600 disabled:opacity-50 text-white font-black text-xs rounded-2xl shadow-lg shadow-orange-600/25 flex items-center justify-center gap-2 cursor-pointer transition-all active:scale-98"
                        >
                          <Zap className="w-4 h-4 text-amber-200" />
                          <span>Commander (Vérification Sécurité & Livreur)</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: COMMERCES LIST (Auto-inscription ouverte à toutes les entreprises Afrique & Europe) */}
        {activeViewTab === 'commerces' && (
          <div className="space-y-4">
            {/* Open Self-Serve Platform Banner */}
            <div className="p-4 sm:p-5 rounded-3xl bg-gradient-to-r from-slate-900 via-slate-800 to-orange-950 text-white border border-slate-700/80 shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-start gap-3.5">
                <div className="w-12 h-12 rounded-2xl bg-orange-500/20 border border-orange-400/40 flex items-center justify-center text-orange-400 flex-shrink-0">
                  <Building2 className="w-6 h-6" />
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="bg-emerald-500/20 text-emerald-300 text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full border border-emerald-400/30">
                      Plateforme Ouverte
                    </span>
                    <span className="bg-orange-500/20 text-orange-300 text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full border border-orange-400/30">
                      Afrique (22 Pays) • Europe (21 Pays)
                    </span>
                  </div>
                  <h3 className="text-sm sm:text-base font-black text-white mt-1">
                    Chaque Entreprise s'Inscrit Elle-Même en Direct
                  </h3>
                  <p className="text-xs text-slate-300 max-w-2xl mt-0.5">
                    BFLV ne choisit pas d'entreprises imaginaires : tous les propriétaires de magasins, quincailleries, dépôts, boulangeries, commerces et industries créent librement leur propre boutique sur la plateforme.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsEnterpriseRegisterModalOpen(true)}
                className="px-5 py-3 rounded-2xl bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-700 hover:to-amber-700 text-white font-black text-xs shadow-lg shadow-orange-600/30 flex items-center justify-center gap-2 flex-shrink-0 cursor-pointer active:scale-98 transition-all"
              >
                <Plus className="w-4 h-4" />
                <span>Inscrire Mon Entreprise</span>
              </button>
            </div>

            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base sm:text-lg font-black text-slate-900">
                  Commerces & Entreprises Partenaires à {selectedCity}
                </h2>
                <p className="text-xs text-slate-500">
                  {filteredEnterprises.length} établissements inscrits avec leurs propres catalogues et cages de produits
                </p>
              </div>

              <button
                onClick={() => setIsContinentsModalOpen(true)}
                className="text-xs font-bold text-orange-600 hover:underline flex items-center gap-1 cursor-pointer"
              >
                <Globe className="w-3.5 h-3.5" />
                <span>Changer de ville ({selectedCountry?.flag} {selectedCountry?.name})</span>
              </button>
            </div>

            {filteredEnterprises.length === 0 ? (
              <div className="bg-white rounded-3xl p-8 sm:p-12 text-center border-2 border-dashed border-slate-300">
                <Store className="w-12 h-12 text-orange-400 mx-auto mb-3" />
                <h3 className="text-base font-black text-slate-800 mb-1">
                  Aucune entreprise n'est encore inscrite à {selectedCity} ({selectedCountry?.name})
                </h3>
                <p className="text-xs text-slate-500 max-w-md mx-auto mb-5">
                  BFLV est une plateforme libre et ouverte : vous êtes commerçant, grossiste ou entrepreneur dans cette ville ? Inscrivez votre établissement pour commencer à vendre !
                </p>
                <div className="flex flex-wrap items-center justify-center gap-3">
                  <button
                    onClick={() => setIsEnterpriseRegisterModalOpen(true)}
                    className="px-5 py-2.5 bg-orange-600 hover:bg-orange-700 text-white rounded-2xl text-xs font-black shadow-md flex items-center gap-1.5 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Inscrire la 1ère Entreprise à {selectedCity}</span>
                  </button>
                  <button
                    onClick={() => setSelectedCategory('toutes')}
                    className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-2xl text-xs font-bold cursor-pointer"
                  >
                    Voir tous les commerces du pays
                  </button>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {filteredEnterprises.map((ent) => (
                  <div
                    key={ent.id}
                    onClick={() => handleSelectEnterprise(ent.id)}
                    className="bg-white rounded-3xl border border-slate-200/90 shadow-xs hover:shadow-xl hover:border-orange-300 transition-all p-4 sm:p-5 flex flex-col justify-between cursor-pointer group"
                  >
                    <div>
                      {/* Header: Logo + Info */}
                      <div className="flex items-start gap-3.5 mb-3">
                        <div className="w-14 h-14 rounded-2xl bg-slate-100 border border-slate-100 overflow-hidden flex-shrink-0">
                          <img
                            src={ent.logo}
                            alt={ent.name}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-1">
                            <h3 className="text-sm sm:text-base font-black text-slate-900 truncate group-hover:text-orange-600 transition-colors">
                              {ent.name}
                            </h3>
                            <span className="flex items-center gap-0.5 text-xs font-bold text-amber-500 bg-amber-50 px-2 py-0.5 rounded-md flex-shrink-0">
                              <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                              {ent.rating}
                            </span>
                          </div>
                          <p className="text-xs text-slate-500 truncate mt-0.5">
                            {ent.categoryLabel} • {ent.district || ent.city} ({ent.country})
                          </p>
                          <div className="flex items-center gap-1 mt-1">
                            <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                              <ShieldCheck className="w-3 h-3" />
                              Entreprise Agréée BFLV
                            </span>
                          </div>
                        </div>
                      </div>

                      <p className="text-xs text-slate-600 line-clamp-2 mb-3">
                        {ent.description}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2 text-slate-500 font-medium">
                        <Clock className="w-3.5 h-3.5 text-orange-600" />
                        <span>{ent.deliveryTimeMin || '20-35 min'}</span>
                      </div>

                      <div className="flex items-center gap-1 font-bold text-orange-600 group-hover:translate-x-1 transition-transform">
                        <span>Voir les Produits & Cages</span>
                        <ArrowRight className="w-4 h-4" />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 3: LIVREURS */}
        {activeViewTab === 'livreurs' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base sm:text-lg font-black text-slate-900">
                  Livreurs Professionnels Disponibles à {selectedCity}
                </h2>
                <p className="text-xs text-slate-500">
                  {geoScopedDrivers.length} livreurs accrédités BFLV Livraison • Tarif forfaitaire : {currentPricing.formatted}
                </p>
              </div>

              <button
                onClick={() => navigateTo('driver_marketplace')}
                className="px-3.5 py-1.5 bg-orange-600 hover:bg-orange-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-md cursor-pointer"
              >
                <Bike className="w-3.5 h-3.5" />
                <span>Espace Recrutement</span>
              </button>
            </div>

            {geoScopedDrivers.length === 0 ? (
              <div className="bg-white rounded-3xl p-12 text-center border border-slate-200">
                <Bike className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                <h3 className="text-sm font-bold text-slate-800 mb-1">
                  Aucun livreur répertorié dans cette zone ({selectedCity})
                </h3>
                <p className="text-xs text-slate-500 mb-4">
                  Basculez sur Marseille (France), Paris, Dakar, Saint-Louis ou Thiès pour voir les profils accrédités.
                </p>
                <button
                  onClick={() => setIsContinentsModalOpen(true)}
                  className="px-4 py-2 bg-orange-600 text-white rounded-xl text-xs font-bold cursor-pointer"
                >
                  Changer de Territoire
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {geoScopedDrivers.map((driver) => (
                  <div
                    key={driver.id}
                    className="bg-white rounded-3xl border border-slate-200/90 shadow-xs hover:shadow-xl hover:border-orange-300 transition-all p-4 sm:p-5 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-start gap-3.5 mb-3">
                        <div className="w-14 h-14 rounded-2xl bg-slate-100 border border-slate-200 overflow-hidden flex-shrink-0">
                          <img
                            src={driver.avatar}
                            alt={driver.name}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-1">
                            <h3 className="text-sm sm:text-base font-black text-slate-900 truncate">
                              {driver.name}
                            </h3>
                            <span className="text-xs font-black text-amber-600 bg-amber-50 px-2 py-0.5 rounded-md">
                              {currentPricing.formatted}
                            </span>
                          </div>
                          <p className="text-xs text-slate-500 truncate mt-0.5">
                            {driver.city} ({driver.district || 'Centre'}) • {driver.vehicleType.toUpperCase()}
                          </p>
                          <div className="flex items-center gap-1 mt-1">
                            <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                              <ShieldCheck className="w-3 h-3" />
                              Accrédité BFLV Livraison
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="bg-slate-50 rounded-2xl p-2.5 text-xs text-slate-600 space-y-1 mb-3">
                        <div className="flex justify-between">
                          <span className="text-slate-400">Affectation :</span>
                          <span className="font-bold text-slate-800">{driver.enterpriseName || 'Disponible'}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-400">Véhicule :</span>
                          <span className="font-mono font-bold text-slate-800">{driver.vehicleNumber || 'BFLV-EXP'}</span>
                        </div>
                      </div>
                    </div>

                    <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                      <div className="flex items-center gap-1 text-xs text-amber-500 font-bold">
                        <Star className="w-3.5 h-3.5 fill-amber-400" />
                        <span>{driver.rating} / 5.0 ({driver.totalDeliveries} courses)</span>
                      </div>

                      <button
                        onClick={() => navigateTo('driver_marketplace')}
                        className="px-3.5 py-1.5 bg-gradient-to-r from-orange-600 to-amber-500 hover:from-orange-700 hover:to-amber-600 text-white rounded-xl text-xs font-black shadow-md flex items-center gap-1 cursor-pointer"
                      >
                        <FileText className="w-3 h-3" />
                        <span>Recruter & Contrat IA</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Direct Order Security Verification Modal */}
      {directOrderProduct && (
        <DirectOrderSecurityModal
          isOpen={true}
          onClose={() => setDirectOrderProduct(null)}
          product={directOrderProduct}
          enterprise={enterprises.find((e) => e.id === directOrderProduct.enterpriseId)}
          quantity={1}
        />
      )}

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

      {/* Security Dashboard Modal */}
      {isSecurityModalOpen && (
        <SecuritySystemDashboardModal onClose={() => setIsSecurityModalOpen(false)} />
      )}

      {/* Continents Modal */}
      {isContinentsModalOpen && (
        <ContinentsSpaceModal onClose={() => setIsContinentsModalOpen(false)} />
      )}

      {/* Payment Space Modal */}
      {isPaymentModalOpen && (
        <PaymentSpaceModal onClose={() => setIsPaymentModalOpen(false)} />
      )}

      {/* Enterprise Registration & Profile Modal (Auto-inscription ouverte à toutes les entreprises) */}
      {isEnterpriseRegisterModalOpen && (
        <EnterpriseEditModal
          isOpen={isEnterpriseRegisterModalOpen}
          onClose={() => setIsEnterpriseRegisterModalOpen(false)}
          initialCountry={selectedCountry?.name}
          initialCity={selectedCity}
        />
      )}

      {/* Voice Assistant & Hands-free Modal */}
      {isVoiceModalOpen && (
        <VoiceAssistantModal onClose={() => setIsVoiceModalOpen(false)} />
      )}

      {/* FindIt – Recherche par photo Modal */}
      <FindItPhotoSearchModal
        isOpen={isFindItModalOpen}
        onClose={() => setIsFindItModalOpen(false)}
        onSelectEnterprise={handleSelectEnterprise}
        onDirectOrder={handleDirectOrder}
        onAddToCart={handleAddToCart}
      />
    </div>
  );
};
