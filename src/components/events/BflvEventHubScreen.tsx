import React, { useState, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { useI18n } from '../../i18n/I18nContext';
import {
  EventCategory,
  EventProductCategory,
  EventProduct,
  EventPricingType,
  EventQuotation,
  EventDeliverySchedule,
} from '../../types/eventTypes';
import {
  EVENT_CATEGORIES_INFO,
} from '../../data/eventInitialData';
import { EventQuotationModal } from './EventQuotationModal';
import { EventVendorManagerModal } from './EventVendorManagerModal';
import { EventVendorRegisterModal } from './EventVendorRegisterModal';
import { EventPaymentModal } from './EventPaymentModal';
import {
  Crown,
  Sparkles,
  ShoppingBag,
  Calendar,
  Clock,
  MapPin,
  Users,
  ShieldCheck,
  Phone,
  Mail,
  Check,
  Truck,
  Plus,
  Minus,
  Trash2,
  FileText,
  CheckCircle2,
  AlertCircle,
  Filter,
  Search,
  ArrowRight,
  ChevronDown,
  Layers,
  Store,
  DollarSign,
  Info,
} from 'lucide-react';

export const BflvEventHubScreen: React.FC = () => {
  const {
    navigateTo,
    selectedCountry,
    currentUser,
    eventProducts,
    eventQuotations,
    eventCartItems,
    addEventCartItem,
    removeEventCartItem,
    updateEventCartQuantity,
    clearEventCart,
    submitEventQuotation,
    showToast,
    enterprises,
  } = useApp();

  const { t } = useI18n();
  const currencySymbol = selectedCountry?.currencySymbol || 'FCFA';

  // State
  const [activeHubTab, setActiveHubTab] = useState<'catalog' | 'vendors' | 'quotations'>('catalog');
  const [isRegisterVendorModalOpen, setIsRegisterVendorModalOpen] = useState(false);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [vendorSearchQuery, setVendorSearchQuery] = useState('');
  const [selectedVendorPillar, setSelectedVendorPillar] = useState<'tous' | 'traiteur' | 'patisserie' | 'decoration' | 'location'>('tous');
  const [filterByVendorId, setFilterByVendorId] = useState<string | null>(null);

  const [selectedCategory, setSelectedCategory] = useState<EventCategory | 'toutes'>('toutes');
  const [selectedPillar, setSelectedPillar] = useState<EventProductCategory | 'tous'>('tous');
  const [pricingTypeFilter, setPricingTypeFilter] = useState<EventPricingType | 'tous'>('tous');
  const [searchQuery, setSearchQuery] = useState('');
  const [isQuotationFormOpen, setIsQuotationFormOpen] = useState(false);
  const [selectedQuotationToView, setSelectedQuotationToView] = useState<EventQuotation | null>(null);
  const [isVendorModalOpen, setIsVendorModalOpen] = useState(false);

  // Event Planner Wizard state
  const [plannerEventType, setPlannerEventType] = useState<EventCategory>('mariage');
  const [plannerEventTitle, setPlannerEventTitle] = useState('');
  const [plannerDate, setPlannerDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 7);
    return d.toISOString().split('T')[0];
  });
  const [plannerTime, setPlannerTime] = useState('14:00');
  const [plannerCity, setPlannerCity] = useState(selectedCountry?.capital || 'Dakar');
  const [plannerAddress, setPlannerAddress] = useState('');
  const [plannerGuestCount, setPlannerGuestCount] = useState(100);
  const [plannerBudget, setPlannerBudget] = useState<number | ''>(500000);
  const [plannerSpecialInstructions, setPlannerSpecialInstructions] = useState('');
  const [plannerMultipleDeliveries, setPlannerMultipleDeliveries] = useState(true);

  // Delivery Schedules
  const [phase1Date, setPhase1Date] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 6);
    return d.toISOString().split('T')[0];
  });
  const [phase1Time, setPhase1Time] = useState('16:00');
  const [phase1Label, setPhase1Label] = useState('Installation Mobilier & Décoration (J-1)');

  const [phase2Date, setPhase2Date] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 7);
    return d.toISOString().split('T')[0];
  });
  const [phase2Time, setPhase2Time] = useState('12:00');
  const [phase2Label, setPhase2Label] = useState('Livraison Plats Chauds & Gâteaux (Jour J)');

  // Filtered Products
  const filteredProducts = useMemo(() => {
    return eventProducts.filter((p) => {
      // Vendor filter
      if (filterByVendorId && p.enterpriseId !== filterByVendorId) return false;
      // Pillar filter
      if (selectedPillar !== 'tous' && p.category !== selectedPillar) return false;
      // Pricing type filter
      if (pricingTypeFilter !== 'tous' && p.pricingType !== pricingTypeFilter) return false;
      // Search filter
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesName = p.name.toLowerCase().includes(q);
        const matchesDesc = p.description.toLowerCase().includes(q);
        const matchesVendor = p.enterpriseName.toLowerCase().includes(q);
        if (!matchesName && !matchesDesc && !matchesVendor) return false;
      }
      return true;
    });
  }, [eventProducts, selectedPillar, pricingTypeFilter, searchQuery, filterByVendorId]);

  // Registered Event Enterprises (real partner businesses)
  const eventEnterprises = useMemo(() => {
    return enterprises.filter((e) => {
      const isEvt = e.isEventVendor || ['ent_fatou', 'ent_patisserie_reine', 'ent_deco_prestige', 'ent_loca_events'].includes(e.id);
      if (!isEvt) return false;
      if (vendorSearchQuery.trim()) {
        const q = vendorSearchQuery.toLowerCase();
        const matchesName = e.name.toLowerCase().includes(q);
        const matchesDesc = e.description.toLowerCase().includes(q);
        const matchesCity = e.city.toLowerCase().includes(q);
        const matchesSpecialty = (e.eventSpecialty || '').toLowerCase().includes(q);
        if (!matchesName && !matchesDesc && !matchesCity && !matchesSpecialty) return false;
      }
      if (selectedVendorPillar !== 'tous') {
        const spec = `${e.eventSpecialty || ''} ${e.categoryLabel || ''}`.toLowerCase();
        if (selectedVendorPillar === 'traiteur' && !spec.includes('traiteur') && !spec.includes('buffet')) return false;
        if (selectedVendorPillar === 'patisserie' && !spec.includes('pâtisserie') && !spec.includes('gâteau')) return false;
        if (selectedVendorPillar === 'decoration' && !spec.includes('décoration') && !spec.includes('floral')) return false;
        if (selectedVendorPillar === 'location' && !spec.includes('location') && !spec.includes('mobilier') && !spec.includes('chaise')) return false;
      }
      return true;
    });
  }, [enterprises, vendorSearchQuery, selectedVendorPillar]);

  // Cart calculations
  const cartSubtotal = eventCartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const cartRentalDeposits = eventCartItems.reduce(
    (sum, item) => sum + (item.rentalDeposit ? item.rentalDeposit * item.quantity : 0),
    0
  );
  // Service fee: 5% transparent coordination fee
  const bflvServiceFee = Math.round(cartSubtotal * 0.05);
  // Delivery fee: based on item count and volume (Camionnette BFLV Flotte)
  const estimatedDeliveryFee = eventCartItems.some((i) => i.category === 'fournitures') ? 15000 : 8000;
  const cartTotal = cartSubtotal + cartRentalDeposits + bflvServiceFee + (eventCartItems.length > 0 ? estimatedDeliveryFee : 0);

  // Distinct vendors in cart
  const distinctVendorsCount = new Set(eventCartItems.map((i) => i.enterpriseId)).size;

  const handleOpenPlannerWithCategory = (cat: EventCategory) => {
    setSelectedCategory(cat);
    setPlannerEventType(cat);
    const catInfo = EVENT_CATEGORIES_INFO.find((c) => c.id === cat);
    setPlannerEventTitle(catInfo ? `${catInfo.name} d'Excellence` : 'Événement Spécial');
    setIsQuotationFormOpen(true);
    // Scroll smoothly to the form
    setTimeout(() => {
      const elem = document.getElementById('bflv-event-planner-section');
      if (elem) elem.scrollIntoView({ behavior: 'smooth' });
    }, 150);
  };

  const handleCreateQuotation = (e: React.FormEvent) => {
    e.preventDefault();

    if (eventCartItems.length === 0) {
      showToast('Veuillez ajouter au moins un produit ou une prestation à votre devis.');
      return;
    }

    if (!plannerAddress.trim()) {
      showToast('Veuillez renseigner l\'adresse exacte ou le lieu de votre événement.');
      return;
    }

    const schedules: EventDeliverySchedule[] = [];
    if (plannerMultipleDeliveries) {
      schedules.push({
        phaseId: 'phase-1',
        phaseLabel: phase1Label,
        scheduledDate: phase1Date,
        scheduledTime: phase1Time,
      });
      schedules.push({
        phaseId: 'phase-2',
        phaseLabel: phase2Label,
        scheduledDate: phase2Date,
        scheduledTime: phase2Time,
      });
    } else {
      schedules.push({
        phaseId: 'phase-unique',
        phaseLabel: 'Livraison & Réception Unique',
        scheduledDate: plannerDate,
        scheduledTime: plannerTime,
      });
    }

    const newQuotation = submitEventQuotation({
      clientId: currentUser?.id || 'usr_guest_event',
      clientName: currentUser?.name || 'Client Organisateur BFLV',
      clientPhone: currentUser?.phone || '+221 77 000 00 00',
      clientEmail: currentUser?.email,
      eventType: plannerEventType,
      eventTitle: plannerEventTitle.trim() || 'Cérémonie & Événement BFLV',
      eventDate: plannerDate,
      eventTime: plannerTime,
      eventAddress: plannerAddress.trim(),
      eventCity: plannerCity,
      guestCount: Number(plannerGuestCount) || 50,
      items: [...eventCartItems],
      subtotal: cartSubtotal,
      rentalDepositTotal: cartRentalDeposits,
      bflvServiceFee,
      deliveryFee: estimatedDeliveryFee,
      total: cartTotal,
      plannedBudget: plannerBudget ? Number(plannerBudget) : undefined,
      specialInstructions: plannerSpecialInstructions.trim(),
      multipleDeliveriesRequired: plannerMultipleDeliveries,
      deliverySchedules: schedules,
    });

    showToast(`✓ Devis officiel #${newQuotation.quoteNumber} généré avec succès !`);
    clearEventCart();
    setIsQuotationFormOpen(false);
    setSelectedQuotationToView(newQuotation);
  };

  return (
    <div className="min-h-screen bg-slate-50/70 pb-32">
      {/* =========================================================================
          UNIVERS SWITCHER DUAL-BAR (LIVRAISON QUOTIDIENNE vs BFLV ÉVÉNEMENTIEL)
      ========================================================================= */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 text-white border-b border-slate-700/80 sticky top-16 z-30 shadow-md">
        <div className="max-w-7xl mx-auto px-4 py-2.5">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-orange-600/30 text-orange-400 border border-orange-500/40">
                Écosystème BFLV
              </span>
              <span className="text-xs font-bold text-slate-300">
                Choisissez votre grand univers :
              </span>
            </div>

            {/* Segmented Switcher */}
            <div className="flex items-center p-1 bg-slate-950/80 rounded-2xl border border-slate-700 shadow-inner w-full sm:w-auto">
              <button
                type="button"
                onClick={() => navigateTo('home')}
                className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2 rounded-xl text-xs font-bold text-slate-400 hover:text-white transition-all cursor-pointer hover:bg-slate-800/80"
              >
                <ShoppingBag className="w-4 h-4 text-slate-400" />
                <span>Univers 1 : Livraison Quotidienne</span>
              </button>

              <button
                type="button"
                className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2 rounded-xl text-xs font-black bg-gradient-to-r from-orange-600 to-amber-600 text-white shadow-md transition-all cursor-default"
              >
                <Crown className="w-4 h-4 text-amber-200" />
                <span>Univers 2 : BFLV Événementiel</span>
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* =========================================================================
          HERO BANNER BFLV ÉVÉNEMENTIEL
      ========================================================================= */}
      <div className="relative bg-gradient-to-br from-orange-600 via-amber-600 to-orange-700 text-white overflow-hidden shadow-lg">
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#fff_1px,transparent_1px)] [background-size:16px_16px]" />
        
        <div className="max-w-7xl mx-auto px-4 py-8 sm:py-12 relative z-10">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-black/20 backdrop-blur-md text-amber-200 text-xs font-black border border-white/20 mb-3">
              <Crown className="w-4 h-4 text-amber-300" />
              <span>Service Premium BFLV Événementiel</span>
              <span className="text-[10px] text-white/80 font-normal">• Traiteurs, Décorateurs & Mobilier</span>
            </div>

            <h1 className="text-2xl sm:text-4xl lg:text-5xl font-black tracking-tight leading-tight">
              Tout pour vos Mariages, Cérémonies & Conférences.
            </h1>

            <p className="mt-3 text-sm sm:text-base text-orange-50 leading-relaxed font-medium">
              BFLV facilite la commande et l'acheminement de repas traiteur, buffets, gâteaux sur mesure, décors et mobilier de fête à la location auprès de nos meilleurs commerçants partenaires.
            </p>

            {/* Official Disclaimer as requested */}
            <div className="mt-4 p-3 rounded-2xl bg-black/20 backdrop-blur-sm border border-white/15 text-xs text-orange-100 flex items-start gap-2 max-w-2xl">
              <Info className="w-4 h-4 text-amber-300 flex-shrink-0 mt-0.5" />
              <span>
                <strong>Note d'excellence :</strong> BFLV ne vend pas l'organisation globale d'événements : nous facilitons la visibilité, la commande centralisée multi-vendeurs et la logistique de livraison sécurisée avec notre flotte de camionnettes et camions dédiés.
              </span>
            </div>

            {/* Value Guarantees Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mt-6">
              <div className="p-3 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 text-xs">
                <ShieldCheck className="w-4 h-4 text-amber-300 mb-1" />
                <div className="font-bold">Contrôle de Disponibilité</div>
                <div className="text-[10px] text-orange-100">Vérifié par l'équipe BFLV</div>
              </div>
              <div className="p-3 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 text-xs">
                <Truck className="w-4 h-4 text-amber-300 mb-1" />
                <div className="font-bold">Flotte BFLV Camionnette</div>
                <div className="text-[10px] text-orange-100">Transport soigné & caissons</div>
              </div>
              <div className="p-3 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 text-xs">
                <Layers className="w-4 h-4 text-amber-300 mb-1" />
                <div className="font-bold">Multi-Commerçants</div>
                <div className="text-[10px] text-orange-100">1 seule commande groupée</div>
              </div>
              <div className="p-3 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 text-xs">
                <FileText className="w-4 h-4 text-amber-300 mb-1" />
                <div className="font-bold">Devis Proforma Réel</div>
                <div className="text-[10px] text-orange-100">Tarifs réels commerçants</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* =========================================================================
          MAIN CONTAINER
      ========================================================================= */}
      <div className="max-w-7xl mx-auto px-4 mt-8 space-y-8">
        {/* =========================================================================
            PRO VENDOR SELF-REGISTRATION BANNER (VRAIES ENTREPRISES ÉVÉNEMENTIELLES)
        ========================================================================= */}
        <div className="bg-gradient-to-r from-slate-900 via-orange-950 to-slate-900 rounded-3xl p-5 sm:p-7 border-2 border-orange-500/40 text-white shadow-xl relative overflow-hidden">
          <div className="absolute -top-12 -right-12 w-56 h-56 bg-orange-600/20 rounded-full blur-3xl pointer-events-none" />
          
          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
            <div className="space-y-2 max-w-2xl">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-orange-600 text-white text-[10px] font-black uppercase tracking-wider shadow-sm">
                  <Crown className="w-3 h-3 text-yellow-300" />
                  Espace Prestataires Réels BFLV
                </span>
                <span className="text-xs text-orange-200 font-bold">
                  Traiteurs • Décorateurs • Pâtissiers • Loueurs de Chaises & Tables
                </span>
              </div>
              <h3 className="text-lg sm:text-2xl font-black text-white tracking-tight leading-snug">
                Vous êtes une Entreprise de Vente de Déco, Traiteur ou Loueur de Matériel ?
              </h3>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed font-medium">
                Inscrivez vous-même votre véritable entreprise sur BFLV Livraison. Vous définissez votre nom réel, votre profil, vos descriptions, vos propres prix de vente ou de location avec caution, vos délais et vos photos. BFLV centralise vos commandes et coordonne la livraison par camionnettes dédiées.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 flex-shrink-0">
              <button
                type="button"
                onClick={() => setIsRegisterVendorModalOpen(true)}
                className="flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-gradient-to-r from-orange-500 via-amber-500 to-yellow-500 hover:from-orange-600 hover:to-amber-600 text-slate-950 font-black text-xs sm:text-sm shadow-lg shadow-orange-500/30 transition-all hover:scale-105 active:scale-95 cursor-pointer"
              >
                <Store className="w-4 h-4 text-slate-950" />
                <span>Inscrire mon Entreprise</span>
                <ArrowRight className="w-4 h-4 text-slate-950" />
              </button>

              <button
                type="button"
                onClick={() => setIsVendorModalOpen(true)}
                className="flex items-center justify-center gap-2 px-4 py-3 rounded-2xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs border border-white/20 transition-all cursor-pointer"
              >
                <Crown className="w-4 h-4 text-amber-300" />
                <span>Gérer mon Catalogue</span>
              </button>
            </div>
          </div>
        </div>

        {/* =========================================================================
            MAIN HUB VIEW SWITCHER (CATALOGUE vs ENTREPRISES PARTENAIRES vs DEVIS)
        ========================================================================= */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 border-b border-slate-200 pb-3">
          <div className="flex items-center gap-2 overflow-x-auto scrollbar-none p-1 bg-slate-100 rounded-2xl">
            <button
              type="button"
              onClick={() => {
                setActiveHubTab('catalog');
                setFilterByVendorId(null);
              }}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-black transition-all cursor-pointer whitespace-nowrap ${
                activeHubTab === 'catalog'
                  ? 'bg-orange-600 text-white shadow-md'
                  : 'text-slate-700 hover:text-slate-900'
              }`}
            >
              <ShoppingBag className="w-4 h-4" />
              <span>1. Catalogue Articles & Prestations ({filteredProducts.length})</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveHubTab('vendors')}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-black transition-all cursor-pointer whitespace-nowrap ${
                activeHubTab === 'vendors'
                  ? 'bg-orange-600 text-white shadow-md'
                  : 'text-slate-700 hover:text-slate-900'
              }`}
            >
              <Store className="w-4 h-4" />
              <span>2. Entreprises & Boutiques Partenaires ({eventEnterprises.length})</span>
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            </button>

            <button
              type="button"
              onClick={() => setActiveHubTab('quotations')}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-black transition-all cursor-pointer whitespace-nowrap ${
                activeHubTab === 'quotations'
                  ? 'bg-orange-600 text-white shadow-md'
                  : 'text-slate-700 hover:text-slate-900'
              }`}
            >
              <FileText className="w-4 h-4" />
              <span>3. Formulaire Devis & Planning ({eventQuotations.length})</span>
            </button>
          </div>

          {filterByVendorId && (
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-orange-50 border border-orange-200 text-xs font-bold text-orange-950">
              <span>Boutique sélectionnée : {enterprises.find((e) => e.id === filterByVendorId)?.name}</span>
              <button
                type="button"
                onClick={() => setFilterByVendorId(null)}
                className="text-orange-600 hover:text-orange-900 font-black cursor-pointer underline text-[11px]"
              >
                (Tout afficher)
              </button>
            </div>
          )}
        </div>

        {/* TAB 2: DIRECTORY OF REAL EVENT ENTERPRISES */}
        {activeHubTab === 'vendors' && (
          <div className="space-y-6 animate-in fade-in">
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200">
              {/* Specialty filter pills */}
              <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none">
                <button
                  type="button"
                  onClick={() => setSelectedVendorPillar('tous')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-black transition-all cursor-pointer whitespace-nowrap ${
                    selectedVendorPillar === 'tous'
                      ? 'bg-slate-900 text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  Tous les Prestataires ({eventEnterprises.length})
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedVendorPillar('traiteur')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-black transition-all cursor-pointer whitespace-nowrap ${
                    selectedVendorPillar === 'traiteur'
                      ? 'bg-orange-600 text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  🍲 Traiteurs & Buffets
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedVendorPillar('patisserie')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-black transition-all cursor-pointer whitespace-nowrap ${
                    selectedVendorPillar === 'patisserie'
                      ? 'bg-orange-600 text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  🎂 Pâtisseries Événementielles
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedVendorPillar('decoration')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-black transition-all cursor-pointer whitespace-nowrap ${
                    selectedVendorPillar === 'decoration'
                      ? 'bg-orange-600 text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  💐 Décorateurs & Fleuristes
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedVendorPillar('location')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-black transition-all cursor-pointer whitespace-nowrap ${
                    selectedVendorPillar === 'location'
                      ? 'bg-orange-600 text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  🪑 Loueurs Mobilier & Vaisselle
                </button>
              </div>

              {/* Vendor Search */}
              <div className="relative w-full sm:w-64">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5 pointer-events-none" />
                <input
                  type="text"
                  placeholder="Rechercher une entreprise..."
                  value={vendorSearchQuery}
                  onChange={(e) => setVendorSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-orange-500"
                />
              </div>
            </div>

            {/* Event Enterprises Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {eventEnterprises.map((ent) => {
                const entProductsCount = eventProducts.filter(
                  (p) => p.enterpriseId === ent.id || p.enterpriseName.toLowerCase().includes(ent.name.toLowerCase())
                ).length;

                return (
                  <div
                    key={ent.id}
                    className="bg-white rounded-3xl border border-slate-200 shadow-xs hover:border-orange-300 hover:shadow-md transition-all overflow-hidden flex flex-col justify-between group"
                  >
                    <div>
                      {/* Cover & Logo */}
                      <div className="relative h-36 bg-slate-100 overflow-hidden">
                        <img
                          src={ent.coverImage || 'https://images.unsplash.com/photo-1519741497674-611481863552?w=1200&auto=format&fit=crop&q=80'}
                          alt={ent.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 via-transparent to-black/20" />

                        <div className="absolute top-3 left-3 flex items-center gap-1.5">
                          <span className="text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full bg-orange-600 text-white shadow-md">
                            {ent.eventSpecialty || ent.categoryLabel}
                          </span>
                          <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-emerald-600 text-white shadow-md flex items-center gap-1">
                            <ShieldCheck className="w-3 h-3 text-white" />
                            Certifié BFLV
                          </span>
                        </div>

                        <div className="absolute -bottom-4 left-4 w-16 h-16 rounded-2xl bg-white p-1 shadow-lg border-2 border-white overflow-hidden">
                          <img src={ent.logo} alt={ent.name} className="w-full h-full object-cover rounded-xl" />
                        </div>
                      </div>

                      {/* Info & Description */}
                      <div className="pt-6 p-4 sm:p-5 space-y-2.5">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <h3 className="text-base font-black text-slate-900 leading-tight">
                              {ent.name}
                            </h3>
                            <div className="flex items-center gap-2 mt-0.5 text-xs text-slate-500 font-medium">
                              <MapPin className="w-3.5 h-3.5 text-orange-600 flex-shrink-0" />
                              <span>{ent.district} ({ent.city})</span>
                            </div>
                          </div>

                          <div className="text-right flex-shrink-0">
                            <div className="flex items-center gap-1 text-xs font-black text-amber-500">
                              <span>★</span>
                              <span className="text-slate-900">{ent.rating || 5.0}</span>
                              <span className="text-slate-400 font-normal">({ent.reviewCount || 12})</span>
                            </div>
                            <span className="text-[10px] font-bold text-slate-500">
                              {entProductsCount} prestation(s)
                            </span>
                          </div>
                        </div>

                        <p className="text-xs text-slate-600 leading-relaxed font-medium line-clamp-3">
                          {ent.description}
                        </p>

                        {/* Badges / Guarantees */}
                        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100 text-[11px] text-slate-600 font-medium">
                          <div className="flex items-center gap-1 bg-slate-50 px-2.5 py-1 rounded-lg border border-slate-100">
                            <Clock className="w-3.5 h-3.5 text-orange-600" />
                            <span>Délai min : {ent.minLeadDays || 2} jours</span>
                          </div>
                          <div className="flex items-center gap-1 bg-slate-50 px-2.5 py-1 rounded-lg border border-slate-100">
                            <Phone className="w-3.5 h-3.5 text-emerald-600" />
                            <span>{ent.phone}</span>
                          </div>
                        </div>

                        {ent.cautionPolicyNotes && (
                          <div className="text-[11px] text-blue-900 bg-blue-50/80 p-2.5 rounded-xl border border-blue-200/60 font-medium">
                            <strong className="text-blue-950 font-bold">Conditions de caution :</strong> {ent.cautionPolicyNotes}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Card Actions */}
                    <div className="p-4 pt-0 sm:p-5 sm:pt-0 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setFilterByVendorId(ent.id);
                          setActiveHubTab('catalog');
                          showToast(`Filtré sur les prestations de « ${ent.name} »`);
                        }}
                        className="flex-1 py-2.5 px-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <ShoppingBag className="w-3.5 h-3.5 text-orange-400" />
                        <span>Voir son Catalogue</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setPlannerEventTitle(`Réception avec ${ent.name}`);
                          setActiveHubTab('quotations');
                          window.scrollTo({ top: 400, behavior: 'smooth' });
                          showToast(`Planification de devis avec « ${ent.name} »`);
                        }}
                        className="py-2.5 px-3.5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
                      >
                        <FileText className="w-3.5 h-3.5" />
                        <span>Devis</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 1: CATALOG OF ARTICLES & RENTALS */}
        {activeHubTab === 'catalog' && (
          <>
            {/* 1. NINE OFFICIAL EVENT CATEGORIES (Sélecteur & Barres de navigation) */}
            <div>
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="text-base sm:text-lg font-black text-slate-900 flex items-center gap-2">
                    <span>1. Choisissez votre Type d'Événement</span>
                    <span className="text-xs px-2 py-0.5 rounded-full bg-orange-100 text-orange-800 font-bold">
                      9 Catégories
                    </span>
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Sélectionnez un événement pour adapter instantanément les formules traiteur, scénographies et mobilier.
                  </p>
                </div>

                {selectedCategory !== 'toutes' && (
                  <button
                    type="button"
                    onClick={() => setSelectedCategory('toutes')}
                    className="text-xs text-orange-600 font-bold hover:underline cursor-pointer"
                  >
                    Voir tout le catalogue
                  </button>
                )}
              </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {EVENT_CATEGORIES_INFO.map((cat) => {
              const isSelected = selectedCategory === cat.id;
              return (
                <div
                  key={cat.id}
                  onClick={() => handleOpenPlannerWithCategory(cat.id as any)}
                  className={`p-3.5 rounded-2xl border transition-all cursor-pointer relative group flex flex-col justify-between ${
                    isSelected
                      ? 'bg-orange-50/90 border-orange-500 shadow-md ring-2 ring-orange-500/30'
                      : 'bg-white border-slate-200 hover:border-orange-300 hover:shadow-xs'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-2xl">{cat.icon}</span>
                      <span className="text-[9px] font-black uppercase px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 group-hover:bg-orange-100 group-hover:text-orange-900 transition-colors">
                        {cat.badge}
                      </span>
                    </div>
                    <h3 className="text-xs sm:text-sm font-black text-slate-900 leading-tight">
                      {cat.name}
                    </h3>
                    <p className="text-[11px] text-slate-500 line-clamp-2 mt-1 leading-snug">
                      {cat.shortDesc}
                    </p>
                  </div>

                  <div className="mt-3 pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-orange-600 font-bold">
                    <span>Créer un devis</span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* 2. THE THREE EVENT PRODUCT PILLARS (Nourriture, Décoration, Fournitures/Location) */}
        <div className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200 shadow-xs">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-slate-100 pb-5">
            <div>
              <h2 className="text-base sm:text-lg font-black text-slate-900 flex items-center gap-2">
                <span>2. Catalogue des Produits & Fournitures Événementielles</span>
                <span className="text-xs font-bold text-slate-400">({filteredProducts.length} offres partenaires)</span>
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Chaque commerçant ou loueur certifié BFLV garantit ses prix réels, ses stocks et sa qualité de service.
              </p>
            </div>

            {/* Professional Vendor Trigger */}
            <button
              type="button"
              onClick={() => setIsVendorModalOpen(true)}
              className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold border border-slate-200 transition-all cursor-pointer flex items-center gap-1.5"
            >
              <Store className="w-4 h-4 text-orange-600" />
              <span>Espace Fournisseur & Loueur BFLV</span>
            </button>
          </div>

          {/* Pillars Tabs & Filters */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 mt-5">
            {/* 3 Pillars Tabs */}
            <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none p-1 bg-slate-100 rounded-2xl">
              <button
                type="button"
                onClick={() => setSelectedPillar('tous')}
                className={`px-3.5 py-2 rounded-xl text-xs font-black transition-all cursor-pointer whitespace-nowrap ${
                  selectedPillar === 'tous'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Tous les Articles
              </button>

              <button
                type="button"
                onClick={() => setSelectedPillar('nourriture')}
                className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-black transition-all cursor-pointer whitespace-nowrap ${
                  selectedPillar === 'nourriture'
                    ? 'bg-orange-600 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <span>🍲 Nourriture & Traiteur</span>
              </button>

              <button
                type="button"
                onClick={() => setSelectedPillar('decoration')}
                className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-black transition-all cursor-pointer whitespace-nowrap ${
                  selectedPillar === 'decoration'
                    ? 'bg-orange-600 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <span>💐 Décoration & Scénographie</span>
              </button>

              <button
                type="button"
                onClick={() => setSelectedPillar('fournitures')}
                className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-black transition-all cursor-pointer whitespace-nowrap ${
                  selectedPillar === 'fournitures'
                    ? 'bg-orange-600 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <span>🪑 Fournitures & Location Matériel</span>
              </button>
            </div>

            {/* Achat vs Location & Search */}
            <div className="flex items-center gap-2">
              {/* Vente vs Location Toggle */}
              <div className="flex items-center p-0.5 bg-slate-100 rounded-xl text-[11px] font-bold">
                <button
                  type="button"
                  onClick={() => setPricingTypeFilter('tous')}
                  className={`px-2.5 py-1.5 rounded-lg transition-all ${
                    pricingTypeFilter === 'tous' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-500'
                  }`}
                >
                  Tous
                </button>
                <button
                  type="button"
                  onClick={() => setPricingTypeFilter('achat')}
                  className={`px-2.5 py-1.5 rounded-lg transition-all ${
                    pricingTypeFilter === 'achat' ? 'bg-emerald-600 text-white shadow-2xs' : 'text-slate-500'
                  }`}
                >
                  Achat
                </button>
                <button
                  type="button"
                  onClick={() => setPricingTypeFilter('location')}
                  className={`px-2.5 py-1.5 rounded-lg transition-all ${
                    pricingTypeFilter === 'location' ? 'bg-blue-600 text-white shadow-2xs' : 'text-slate-500'
                  }`}
                >
                  Location
                </button>
              </div>

              {/* Search Input */}
              <div className="relative flex-1 sm:w-56">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Rechercher buffet, chaises, fleurs..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-8 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-orange-500 focus:outline-hidden"
                />
              </div>
            </div>
          </div>

          {/* Product Cards Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-6">
            {filteredProducts.map((prod) => {
              const inCartItem = eventCartItems.find((i) => i.productId === prod.id);
              const isRental = prod.pricingType === 'location';

              return (
                <div
                  key={prod.id}
                  className="bg-white rounded-2xl border border-slate-200 overflow-hidden hover:border-orange-300 hover:shadow-md transition-all flex flex-col justify-between group"
                >
                  <div>
                    {/* Image & Tags */}
                    <div className="relative aspect-video overflow-hidden bg-slate-100">
                      <img
                        src={prod.image}
                        alt={prod.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5">
                        <span
                          className={`text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full shadow-md ${
                            isRental
                              ? 'bg-blue-600 text-white'
                              : 'bg-emerald-600 text-white'
                          }`}
                        >
                          {isRental ? 'Disponible à la Location' : 'Achat Vente'}
                        </span>
                        {prod.isHalalCertified && (
                          <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-slate-900/80 backdrop-blur-sm text-emerald-300 shadow-md">
                            Halal Certifié
                          </span>
                        )}
                      </div>

                      {prod.guestCapacityEstimate && (
                        <div className="absolute bottom-2.5 right-2.5 px-2 py-0.5 rounded-md bg-black/70 backdrop-blur-sm text-white text-[10px] font-bold flex items-center gap-1">
                          <Users className="w-3 h-3 text-amber-300" />
                          <span>~{prod.guestCapacityEstimate} personnes</span>
                        </div>
                      )}
                    </div>

                    {/* Details */}
                    <div className="p-4 space-y-2">
                      <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider flex items-center justify-between">
                        <span>{prod.enterpriseCity} • {prod.enterpriseName}</span>
                        <span>Délai min : {prod.leadTimeHours}h</span>
                      </div>

                      <h3 className="text-sm font-black text-slate-900 leading-snug line-clamp-2">
                        {prod.name}
                      </h3>

                      <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                        {prod.description}
                      </p>

                      {prod.dimensionsOrSpecs && (
                        <div className="text-[11px] text-slate-500 bg-slate-50 p-2 rounded-xl border border-slate-100 font-mono">
                          {prod.dimensionsOrSpecs}
                        </div>
                      )}

                      {/* Pricing Information */}
                      <div className="pt-2 border-t border-slate-100 flex items-baseline justify-between">
                        <div>
                          <div className="text-base font-black text-slate-900 font-mono">
                            {prod.price.toLocaleString()} {currencySymbol}
                            {isRental && <span className="text-xs font-normal text-slate-500"> / 24h</span>}
                          </div>
                          {isRental && prod.rentalDeposit && (
                            <div className="text-[10px] text-blue-700 font-bold">
                              + Caution remboursable : {prod.rentalDeposit.toLocaleString()} {currencySymbol}
                            </div>
                          )}
                        </div>

                        <span className="text-[10px] text-slate-400 font-bold">
                          Stock dispo : {prod.availableStock}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Add to Event Quote Button */}
                  <div className="p-4 pt-0">
                    {inCartItem ? (
                      <div className="flex items-center justify-between bg-orange-50 border border-orange-200 rounded-xl p-1.5">
                        <button
                          type="button"
                          onClick={() => updateEventCartQuantity(prod.id, inCartItem.quantity - 1)}
                          className="w-8 h-8 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-slate-700 hover:bg-slate-100 cursor-pointer font-bold"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="text-xs font-black text-orange-950 font-mono">
                          {inCartItem.quantity} dans le devis
                        </span>
                        <button
                          type="button"
                          onClick={() => updateEventCartQuantity(prod.id, inCartItem.quantity + 1)}
                          className="w-8 h-8 rounded-lg bg-orange-600 text-white flex items-center justify-center hover:bg-orange-700 cursor-pointer font-bold shadow-xs"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          addEventCartItem(prod);
                          showToast(`✓ "${prod.name}" ajouté à votre Devis Événementiel !`);
                        }}
                        className="w-full py-2.5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-xs font-black transition-all cursor-pointer shadow-md shadow-orange-500/20 flex items-center justify-center gap-1.5"
                      >
                        <Plus className="w-4 h-4" />
                        <span>Ajouter au Devis Événementiel</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </>
    )}

    {/* =========================================================================
        3. INTELLIGENT EVENT ORDER & QUOTATION FORM WIZARD
    ========================================================================= */}
    {(activeHubTab === 'quotations' || (activeHubTab === 'catalog' && eventCartItems.length > 0)) && (
      <div id="bflv-event-planner-section" className="bg-white rounded-3xl p-5 sm:p-8 border border-slate-200 shadow-md">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-100 pb-5 mb-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-orange-500 to-amber-600 flex items-center justify-center text-white text-2xl shadow-md">
                🧾
              </div>
              <div>
                <h2 className="text-base sm:text-xl font-black text-slate-900">
                  Formulaire Intelligent de Commande & Devis Événementiel
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Renseignez vos dates, nombre d'invités et cumulez plusieurs commerçants dans une même livraison.
                </p>
              </div>
            </div>

            {eventCartItems.length > 0 && (
              <div className="px-3 py-1.5 rounded-xl bg-orange-50 border border-orange-200 text-xs font-bold text-orange-950 flex items-center gap-2">
                <span>{eventCartItems.length} article(s) de {distinctVendorsCount} partenaire(s)</span>
              </div>
            )}
          </div>

          <form onSubmit={handleCreateQuotation} className="space-y-6">
            {/* Step 1: Event Details */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  Type d'événement *
                </label>
                <select
                  value={plannerEventType}
                  onChange={(e) => setPlannerEventType(e.target.value as EventCategory)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-800 focus:ring-2 focus:ring-orange-500"
                >
                  {EVENT_CATEGORIES_INFO.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.icon} {cat.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  Titre ou Intitulé de la Cérémonie
                </label>
                <input
                  type="text"
                  placeholder="Ex: Mariage de Moussa & Aïcha, Baptême de Seydina..."
                  value={plannerEventTitle}
                  onChange={(e) => setPlannerEventTitle(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-medium focus:ring-2 focus:ring-orange-500"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  Nombre approximatif d'invités / convives *
                </label>
                <div className="relative">
                  <Users className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="number"
                    min={10}
                    max={10000}
                    required
                    value={plannerGuestCount}
                    onChange={(e) => setPlannerGuestCount(Number(e.target.value))}
                    className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-bold font-mono focus:ring-2 focus:ring-orange-500"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  Date de l'événement *
                </label>
                <div className="relative">
                  <Calendar className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="date"
                    required
                    value={plannerDate}
                    onChange={(e) => setPlannerDate(e.target.value)}
                    className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-800 focus:ring-2 focus:ring-orange-500"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  Heure souhaitée d'arrivée / Réception *
                </label>
                <div className="relative">
                  <Clock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="time"
                    required
                    value={plannerTime}
                    onChange={(e) => setPlannerTime(e.target.value)}
                    className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-800 focus:ring-2 focus:ring-orange-500"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  Budget prévu (Optionnel) ({currencySymbol})
                </label>
                <div className="relative">
                  <DollarSign className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="number"
                    placeholder="Ex: 500000"
                    value={plannerBudget}
                    onChange={(e) => setPlannerBudget(e.target.value === '' ? '' : Number(e.target.value))}
                    className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-bold font-mono focus:ring-2 focus:ring-orange-500"
                  />
                </div>
              </div>
            </div>

            {/* Address */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  Ville / Commune *
                </label>
                <input
                  type="text"
                  required
                  value={plannerCity}
                  onChange={(e) => setPlannerCity(e.target.value)}
                  placeholder="Ex: Dakar, Thiès, Tivaouane, Saint-Louis..."
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-bold focus:ring-2 focus:ring-orange-500"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="font-bold text-slate-700 block mb-1">
                  Adresse exacte de livraison (Salle des fêtes, domicile, tente ou esplanade) *
                </label>
                <div className="relative">
                  <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    placeholder="Ex: Espace Cérémonies Les Almadies, Villa 45 près du rond-point..."
                    value={plannerAddress}
                    onChange={(e) => setPlannerAddress(e.target.value)}
                    className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-medium focus:ring-2 focus:ring-orange-500"
                  />
                </div>
              </div>
            </div>

            {/* Livraisons Multiples / Échelonnées Option */}
            <div className="p-4 rounded-2xl bg-indigo-50/70 border border-indigo-200 text-xs space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Layers className="w-4 h-4 text-indigo-600" />
                  <span className="font-black text-indigo-950">
                    Option Livraisons Multiples & Échelonnées BFLV
                  </span>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={plannerMultipleDeliveries}
                    onChange={(e) => setPlannerMultipleDeliveries(e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-slate-200 peer-focus:outline-hidden rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600" />
                </label>
              </div>

              <p className="text-slate-600 leading-relaxed">
                Recommandé pour les grands événements : faites livrer les tables, chaises et décors <strong>la veille</strong> pour l'installation, et les repas chauds et le gâteau <strong>le jour J</strong>.
              </p>

              {plannerMultipleDeliveries && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                  <div className="p-3 bg-white rounded-xl border border-indigo-100 space-y-2">
                    <span className="font-bold text-indigo-900 block">Phase 1 : {phase1Label}</span>
                    <div className="flex gap-2">
                      <input
                        type="date"
                        value={phase1Date}
                        onChange={(e) => setPhase1Date(e.target.value)}
                        className="flex-1 px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-[11px]"
                      />
                      <input
                        type="time"
                        value={phase1Time}
                        onChange={(e) => setPhase1Time(e.target.value)}
                        className="w-24 px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-[11px]"
                      />
                    </div>
                  </div>

                  <div className="p-3 bg-white rounded-xl border border-indigo-100 space-y-2">
                    <span className="font-bold text-indigo-900 block">Phase 2 : {phase2Label}</span>
                    <div className="flex gap-2">
                      <input
                        type="date"
                        value={phase2Date}
                        onChange={(e) => setPhase2Date(e.target.value)}
                        className="flex-1 px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-[11px]"
                      />
                      <input
                        type="time"
                        value={phase2Time}
                        onChange={(e) => setPhase2Time(e.target.value)}
                        className="w-24 px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-[11px]"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Cart Items Summary inside Wizard */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-black text-xs uppercase text-slate-800 tracking-wider">
                  Articles et Prestations sélectionnés ({eventCartItems.length})
                </span>
                {eventCartItems.length > 0 && (
                  <button
                    type="button"
                    onClick={clearEventCart}
                    className="text-xs text-red-600 hover:underline cursor-pointer"
                  >
                    Vider la sélection
                  </button>
                )}
              </div>

              {eventCartItems.length === 0 ? (
                <div className="text-center py-8 rounded-2xl bg-slate-50 border border-dashed border-slate-200 text-xs text-slate-500">
                  <p>Aucun article sélectionné dans votre devis.</p>
                  <p className="mt-1 font-bold text-orange-600">
                    ⬆️ Choisissez des buffets, gâteaux, décors ou chaises dans le catalogue ci-dessus !
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-slate-100 border border-slate-200 rounded-2xl overflow-hidden">
                  {eventCartItems.map((item) => (
                    <div key={item.productId} className="p-3 bg-white flex items-center justify-between gap-3 text-xs">
                      <div className="flex items-center gap-3">
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-10 h-10 rounded-lg object-cover border border-slate-100 flex-shrink-0"
                        />
                        <div>
                          <div className="font-bold text-slate-900">{item.name}</div>
                          <div className="text-[11px] text-slate-500">
                            {item.enterpriseName} •{' '}
                            <span className={item.pricingType === 'location' ? 'text-blue-700 font-bold' : 'text-emerald-700 font-bold'}>
                              {item.pricingType === 'location' ? 'Location' : 'Achat'}
                            </span>
                            {item.rentalDeposit ? ` (Caution : ${(item.rentalDeposit * item.quantity).toLocaleString()} ${currencySymbol})` : ''}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <div className="flex items-center bg-slate-100 rounded-lg p-0.5">
                          <button
                            type="button"
                            onClick={() => updateEventCartQuantity(item.productId, item.quantity - 1)}
                            className="w-6 h-6 flex items-center justify-center text-slate-600 hover:bg-white rounded-md cursor-pointer"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="w-6 text-center font-bold font-mono">{item.quantity}</span>
                          <button
                            type="button"
                            onClick={() => updateEventCartQuantity(item.productId, item.quantity + 1)}
                            className="w-6 h-6 flex items-center justify-center text-slate-600 hover:bg-white rounded-md cursor-pointer"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>

                        <div className="font-mono font-bold text-slate-900 text-right w-24">
                          {(item.price * item.quantity).toLocaleString()} {currencySymbol}
                        </div>

                        <button
                          type="button"
                          onClick={() => removeEventCartItem(item.productId)}
                          className="text-slate-300 hover:text-red-600 p-1 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Special Instructions */}
            <div className="text-xs">
              <label className="font-bold text-slate-700 block mb-1">
                Instructions particulières pour les livreurs et traiteurs BFLV
              </label>
              <textarea
                rows={2}
                placeholder="Ex: Entrée par le portail arrière, aliments sans arachide, installation terminée impérativement avant 11h..."
                value={plannerSpecialInstructions}
                onChange={(e) => setPlannerSpecialInstructions(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-orange-500"
              />
            </div>

            {/* Pricing Summary & Submit */}
            <div className="p-4 rounded-2xl bg-slate-900 text-white space-y-2.5 text-xs">
              <div className="flex justify-between text-slate-300">
                <span>Sous-total articles & prestations :</span>
                <span className="font-mono font-bold text-white">
                  {cartSubtotal.toLocaleString()} {currencySymbol}
                </span>
              </div>

              {cartRentalDeposits > 0 && (
                <div className="flex justify-between text-blue-300">
                  <span>Caution de location remboursable (matériel restitué) :</span>
                  <span className="font-mono font-bold">
                    {cartRentalDeposits.toLocaleString()} {currencySymbol}
                  </span>
                </div>
              )}

              <div className="flex justify-between text-slate-300">
                <span>Frais de service & coordination BFLV Événementiel (5%) :</span>
                <span className="font-mono font-bold text-orange-400">
                  {bflvServiceFee.toLocaleString()} {currencySymbol}
                </span>
              </div>

              <div className="flex justify-between text-slate-300">
                <span>Frais Logistique Camionnette / Camion BFLV Flotte :</span>
                <span className="font-mono font-bold text-white">
                  {(eventCartItems.length > 0 ? estimatedDeliveryFee : 0).toLocaleString()} {currencySymbol}
                </span>
              </div>

              <div className="pt-3 border-t border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <div>
                  <div className="text-sm sm:text-base font-black flex items-baseline gap-2">
                    <span>Total Proforma :</span>
                    <span className="text-orange-400 text-lg sm:text-xl font-mono">
                      {cartTotal.toLocaleString()} {currencySymbol}
                    </span>
                  </div>
                  <div className="text-[10px] text-slate-400 mt-0.5">
                    Tarifs réels partenaires • Devis gratuit soumis à vérification préalable de disponibilité
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
                  <button
                    type="button"
                    onClick={() => setIsPaymentModalOpen(true)}
                    disabled={eventCartItems.length === 0}
                    className="px-5 py-3 rounded-xl bg-amber-500 hover:bg-amber-600 disabled:opacity-40 text-white text-xs font-black shadow-lg shadow-amber-500/30 transition-all cursor-pointer flex items-center justify-center gap-2"
                  >
                    <Crown className="w-4 h-4 text-white" />
                    <span>Paiements (Pass Premium & Boutiques)</span>
                  </button>

                  <button
                    type="submit"
                    disabled={eventCartItems.length === 0}
                    className="px-6 py-3 rounded-xl bg-orange-600 hover:bg-orange-500 disabled:opacity-40 text-white text-xs font-black shadow-lg shadow-orange-600/30 transition-all cursor-pointer flex items-center justify-center gap-2"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Générer Devis Officiel</span>
                  </button>
                </div>
              </div>
            </div>
          </form>
        </div>
      )}

        {/* 4. HISTORIQUE DES DEVIS ÉVÉNEMENTIELS */}
        {eventQuotations.length > 0 && (
          <div className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200 shadow-xs">
            <h3 className="text-sm font-black text-slate-900 mb-3 flex items-center gap-2">
              <FileText className="w-4 h-4 text-orange-600" />
              <span>Vos Devis Événementiels Enregistrés ({eventQuotations.length})</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {eventQuotations.map((q) => (
                <div
                  key={q.id}
                  className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col justify-between gap-3 text-xs"
                >
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-mono font-black text-orange-600">#{q.quoteNumber}</span>
                      <span
                        className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-md ${
                          q.status === 'valide_pret_paiement'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {q.status === 'valide_pret_paiement' ? 'Vérifié & Prêt' : 'En vérification'}
                      </span>
                    </div>
                    <h4 className="font-bold text-slate-900">{q.eventTitle}</h4>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      Date : {new Date(q.eventDate).toLocaleDateString('fr-FR')} • {q.guestCount} invités • {q.items.length} articles
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-slate-200">
                    <span className="font-mono font-bold text-slate-900">
                      {q.total.toLocaleString()} {currencySymbol}
                    </span>
                    <button
                      type="button"
                      onClick={() => setSelectedQuotationToView(q)}
                      className="px-3 py-1.5 rounded-lg bg-orange-600 text-white text-[11px] font-bold hover:bg-orange-700 cursor-pointer"
                    >
                      Consulter / Imprimer
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Quotation Detail & Printable Modal */}
      <EventQuotationModal
        quotation={selectedQuotationToView}
        isOpen={!!selectedQuotationToView}
        onClose={() => setSelectedQuotationToView(null)}
        currencySymbol={currencySymbol}
        onConfirmOrder={(quoteId) => {
          showToast(`Commande événementielle #${quoteId} confirmée ! Attribution logistique en cours.`);
          setSelectedQuotationToView(null);
        }}
      />

      {/* Vendor Manager Modal */}
      <EventVendorManagerModal
        isOpen={isVendorModalOpen}
        onClose={() => setIsVendorModalOpen(false)}
        enterpriseId={currentUser?.enterpriseId || 'ent_fatou'}
        enterpriseName={currentUser?.name || 'Mon Établissement Traiteur BFLV'}
      />

      {/* Real Event Vendor Self-Registration Modal */}
      <EventVendorRegisterModal
        isOpen={isRegisterVendorModalOpen}
        onClose={() => setIsRegisterVendorModalOpen(false)}
        onSuccessCreated={(id) => {
          setFilterByVendorId(id);
          setActiveHubTab('catalog');
          showToast('Entreprise enregistrée ! Vous pouvez publier vos produits dès maintenant.');
        }}
      />

      {/* Dual Payment Boards Modal for BFLV Event Space */}
      <EventPaymentModal
        isOpen={isPaymentModalOpen}
        onClose={() => setIsPaymentModalOpen(false)}
        cartItems={eventCartItems}
        currencySymbol={currencySymbol}
        showToast={showToast}
        onPaymentSuccess={(type, details) => {
          if (type === 'premium_pass') {
            showToast('Pass Premium BFLV Événementiel validé avec succès !');
          } else {
            showToast(`Paiement de la boutique ${details.shopName} validé !`);
          }
        }}
      />
    </div>
  );
};
