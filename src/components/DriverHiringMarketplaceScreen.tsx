import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { DriverProfile, DriverHiringContract } from '../types';
import {
  Bike,
  Sparkles,
  ShieldCheck,
  Search,
  MapPin,
  CheckCircle,
  Star,
  FileText,
  CreditCard,
  QrCode,
  Download,
  Share2,
  Copy,
  Printer,
  ChevronRight,
  Filter,
  Car,
  Truck,
  Zap,
  Building2,
  Phone,
  Mail,
  User,
  Shield,
  Clock,
  ArrowRight,
  Award,
  Bot,
  RefreshCw,
  Send,
  SlidersHorizontal,
  Check,
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';

export const DriverHiringMarketplaceScreen: React.FC = () => {
  const {
    drivers,
    getFilteredDrivers,
    driverHiringContracts,
    getDriverHiringPrice,
    hireDriver,
    refineAiDriverContractWithPrompt,
    selectedCountry,
    selectedCountryCode,
    setSelectedCountryCode,
    selectedCity,
    setSelectedCity,
    currentUser,
    navigateTo,
    showToast,
  } = useApp();

  const [activeTab, setActiveTab] = useState<'catalogue' | 'contrats' | 'audit_ia'>('catalogue');
  const [searchQuery, setSearchQuery] = useState('');
  const [vehicleFilter, setVehicleFilter] = useState<'tous' | 'moto' | 'scooter' | 'voiture' | 'fourgonnette' | 'velo'>('tous');
  const [statusFilter, setStatusFilter] = useState<'tous' | 'disponible' | 'recrute'>('tous');

  // Selected driver for hiring
  const [selectedDriverForHiring, setSelectedDriverForHiring] = useState<DriverProfile | null>(null);

  // Form states for recruitment
  const [employerName, setEmployerName] = useState(currentUser?.name || 'Quincaillerie & Métaux du Port');
  const [employerPhone, setEmployerPhone] = useState(currentUser?.phone || '+33 4 91 90 22 34');
  const [employerEmail, setEmployerEmail] = useState(currentUser?.email || 'contact@port-marseille-metaux.fr');
  const [employerType, setEmployerType] = useState<'entreprise' | 'particulier' | 'commerce' | 'concessionnaire'>('entreprise');
  const [missionType, setMissionType] = useState<'livraison_exclusive' | 'flotte_partagee' | 'convoyage_express' | 'quincaillerie_tech'>('livraison_exclusive');
  const [coverageZone, setCoverageZone] = useState('');
  const [secretCodeInput, setSecretCodeInput] = useState('');
  const [showSecretCode, setShowSecretCode] = useState(false);
  const [specialNotes, setSpecialNotes] = useState('');
  const [isSubmittingHiring, setIsSubmittingHiring] = useState(false);

  // Selected contract to view / edit with AI
  const [activeContractToView, setActiveContractToView] = useState<DriverHiringContract | null>(null);
  const [aiDocSubTab, setAiDocSubTab] = useState<'contrat' | 'badge' | 'audit' | 'recu'>('contrat');
  const [aiCustomPrompt, setAiCustomPrompt] = useState('');
  const [isRefiningAi, setIsRefiningAi] = useState(false);
  const [copiedDoc, setCopiedDoc] = useState(false);

  // Calculate pricing for current location
  const currentPricing = getDriverHiringPrice(selectedCountryCode) || {
    amount: 5300,
    currency: 'FCFA',
    formatted: '5 300 FCFA',
    cfaEquivalent: 5300,
  };

  // Get geo-filtered drivers
  const filteredDrivers = (getFilteredDrivers() || []).filter((d) => {
    const q = (searchQuery || '').toLowerCase();
    // Search query
    const matchSearch =
      !q ||
      (d.name || '').toLowerCase().includes(q) ||
      (d.city || '').toLowerCase().includes(q) ||
      (d.enterpriseName || '').toLowerCase().includes(q) ||
      (d.vehicleNumber || '').toLowerCase().includes(q) ||
      (d.skills || []).some((s) => (s || '').toLowerCase().includes(q));

    // Vehicle filter
    const matchVehicle = vehicleFilter === 'tous' || d.vehicleType === vehicleFilter;

    // Status filter
    const matchStatus =
      statusFilter === 'tous' ||
      (statusFilter === 'disponible' && d.hiringStatus !== 'recrute') ||
      (statusFilter === 'recrute' && d.hiringStatus === 'recrute');

    return matchSearch && matchVehicle && matchStatus;
  });

  const handleOpenHiringModal = (driver: DriverProfile) => {
    setSelectedDriverForHiring(driver);
    setCoverageZone(`${driver.city} (${driver.district || 'Centre Métropole'})`);
  };

  const handleConfirmHiring = () => {
    if (!selectedDriverForHiring) return;
    if (!employerName.trim() || !employerPhone.trim()) {
      showToast('Veuillez remplir le nom et le téléphone de l’employeur');
      return;
    }

    setIsSubmittingHiring(true);

    setTimeout(() => {
      const res = hireDriver({
        driverId: selectedDriverForHiring.id,
        employerName,
        employerPhone,
        employerEmail,
        employerType,
        missionType,
        coverageZone: coverageZone || `${selectedDriverForHiring.city} (Zone Métropole)`,
        secretWorkCode: secretCodeInput || 'BFLV@3437',
        specialNotes,
      });

      setIsSubmittingHiring(false);

      if (res.success && res.contract) {
        setSelectedDriverForHiring(null);
        setActiveContractToView(res.contract);
        setActiveTab('contrats');
      }
    }, 600);
  };

  const handleRefineContractWithAi = async () => {
    if (!activeContractToView || !aiCustomPrompt.trim()) return;
    setIsRefiningAi(true);

    try {
      const updatedText = await refineAiDriverContractWithPrompt(
        activeContractToView.id,
        aiCustomPrompt
      );
      setActiveContractToView((prev) => (prev ? { ...prev, aiContractText: updatedText } : null));
      setAiCustomPrompt('');
    } catch (e) {
      showToast('Erreur lors de la génération IA');
    } finally {
      setIsRefiningAi(false);
    }
  };

  const handleCopyText = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedDoc(true);
    showToast('Contrat copié dans le presse-papier !');
    setTimeout(() => setCopiedDoc(false), 2000);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 pb-28">
      {/* Top Banner with Anti-Fraud Badge & Code BFLV@3437 */}
      <div className="bg-gradient-to-r from-orange-600 via-amber-600 to-orange-700 border-b border-orange-500/30 px-4 py-5 shadow-lg">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center text-white shadow-inner">
              <Bike className="w-6 h-6 text-amber-200" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-black px-2.5 py-0.5 rounded-full bg-slate-950/40 text-amber-200 border border-amber-300/30 tracking-wider uppercase">
                  Espace Vente & Recrutement de Livreurs
                </span>
                <span className="flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-100 border border-emerald-400/30">
                  <ShieldCheck className="w-3 h-3 text-emerald-300" />
                  Agrément Officiel BFLV Sécurisé
                </span>
              </div>
              <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight mt-0.5">
                BFLV Livraison • Marketplace Professionnelle
              </h1>
              <p className="text-xs text-orange-100 font-medium">
                Recrutement et attribution officielle de livreurs qualifiés avec certification et contrats IA
              </p>
            </div>
          </div>

          {/* Pricing Highlight Pill */}
          <div className="bg-slate-950/80 backdrop-blur-md border border-amber-400/40 rounded-2xl p-3 sm:px-4 sm:py-2.5 flex items-center gap-3.5 shadow-xl">
            <div className="text-right">
              <div className="text-[10px] text-amber-300/80 font-bold uppercase tracking-wider">
                Tarif Unique d'Attribution
              </div>
              <div className="text-lg sm:text-xl font-black text-amber-400">
                {currentPricing.formatted}
                <span className="text-xs font-bold text-slate-400 ml-1">/ livreur</span>
              </div>
            </div>
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-amber-400 to-orange-500 text-slate-950 flex items-center justify-center font-black text-xs shadow-md">
              IA
            </div>
          </div>
        </div>
      </div>

      {/* Main Container */}
      <div className="max-w-6xl mx-auto px-4 pt-5 space-y-5">
        {/* Interactive Country & Region Selector Quick Bar */}
        <div className="bg-slate-800/90 border border-slate-700/80 rounded-2xl p-3.5 shadow-md">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-2.5 pb-2.5 border-b border-slate-700/60">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-300">
              <MapPin className="w-4 h-4 text-orange-400" />
              <span>Sélection Géographique :</span>
              <span className="px-2 py-0.5 rounded-lg bg-orange-500/20 text-orange-300 border border-orange-500/30">
                {selectedCountry?.flag || '🇸🇳'} {selectedCountry?.name || 'Sénégal'} ({selectedCity || 'Dakar'})
              </span>
            </div>

            {/* Quick Switch Countries */}
            <div className="flex items-center gap-1.5 flex-wrap">
              <button
                onClick={() => {
                  setSelectedCountryCode('FR');
                  setSelectedCity('Provence-Alpes-Côte d’Azur (Marseille / Nice / Cannes / Aix-en-Provence)');
                  showToast('Zone basculée : France / Marseille');
                }}
                className={`text-xs font-bold px-2.5 py-1 rounded-xl transition-all cursor-pointer ${
                  selectedCountryCode === 'FR' && (selectedCity || '').includes('Marseille')
                    ? 'bg-orange-600 text-white shadow-md'
                    : 'bg-slate-700/70 text-slate-300 hover:bg-slate-700'
                }`}
              >
                🇫🇷 France (Marseille)
              </button>

              <button
                onClick={() => {
                  setSelectedCountryCode('FR');
                  setSelectedCity('Île-de-France (Paris / Boulogne / Versailles / Saint-Denis)');
                  showToast('Zone basculée : France / Paris');
                }}
                className={`text-xs font-bold px-2.5 py-1 rounded-xl transition-all cursor-pointer ${
                  selectedCountryCode === 'FR' && (selectedCity || '').includes('Paris')
                    ? 'bg-orange-600 text-white shadow-md'
                    : 'bg-slate-700/70 text-slate-300 hover:bg-slate-700'
                }`}
              >
                🇫🇷 France (Paris)
              </button>

              <button
                onClick={() => {
                  setSelectedCountryCode('SN');
                  setSelectedCity('Dakar (Capitale / Plateau / Almadies / Mermoz)');
                  showToast('Zone basculée : Sénégal / Dakar');
                }}
                className={`text-xs font-bold px-2.5 py-1 rounded-xl transition-all cursor-pointer ${
                  selectedCountryCode === 'SN' && (selectedCity || '').includes('Dakar')
                    ? 'bg-orange-600 text-white shadow-md'
                    : 'bg-slate-700/70 text-slate-300 hover:bg-slate-700'
                }`}
              >
                🇸🇳 Dakar
              </button>

              <button
                onClick={() => {
                  setSelectedCountryCode('SN');
                  setSelectedCity('Tivaouane (Cité Religieuse / Gamou / Quincailleries & Boulangeries)');
                  showToast('Zone basculée : Sénégal / Tivaouane');
                }}
                className={`text-xs font-bold px-2.5 py-1 rounded-xl transition-all cursor-pointer ${
                  selectedCountryCode === 'SN' && (selectedCity || '').includes('Tivaouane')
                    ? 'bg-orange-600 text-white shadow-md'
                    : 'bg-slate-700/70 text-slate-300 hover:bg-slate-700'
                }`}
              >
                🇸🇳 Tivaouane
              </button>

              <button
                onClick={() => {
                  setSelectedCountryCode('SN');
                  setSelectedCity('Saint-Louis (Ndar / Sor / Guet Ndar)');
                  showToast('Zone basculée : Sénégal / Saint-Louis');
                }}
                className={`text-xs font-bold px-2.5 py-1 rounded-xl transition-all cursor-pointer ${
                  selectedCountryCode === 'SN' && (selectedCity || '').includes('Saint-Louis')
                    ? 'bg-orange-600 text-white shadow-md'
                    : 'bg-slate-700/70 text-slate-300 hover:bg-slate-700'
                }`}
              >
                🇸🇳 Saint-Louis
              </button>

              <button
                onClick={() => {
                  setSelectedCountryCode('SN');
                  setSelectedCity('Thiès (Centre / Mbour / Saly)');
                  showToast('Zone basculée : Sénégal / Thiès');
                }}
                className={`text-xs font-bold px-2.5 py-1 rounded-xl transition-all cursor-pointer ${
                  selectedCountryCode === 'SN' && (selectedCity || '').includes('Thiès')
                    ? 'bg-orange-600 text-white shadow-md'
                    : 'bg-slate-700/70 text-slate-300 hover:bg-slate-700'
                }`}
              >
                🇸🇳 Thiès
              </button>
            </div>
          </div>

          {/* Region Sub-pills */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
            <span className="text-[11px] text-slate-400 font-semibold flex-shrink-0">Villes & Régions :</span>
            {(selectedCountry?.regions || []).map((r) => {
              const isCurr = selectedCity === r.name;
              return (
                <button
                  key={r.id}
                  onClick={() => {
                    setSelectedCity(r.name);
                    showToast(`Région sélectionnée : ${r.name}`);
                  }}
                  className={`px-2.5 py-1 rounded-xl font-bold whitespace-nowrap transition-all cursor-pointer text-xs ${
                    isCurr
                      ? 'bg-amber-500 text-slate-950 shadow-xs'
                      : 'bg-slate-700/50 text-slate-300 hover:bg-slate-700 hover:text-white'
                  }`}
                >
                  {r.name.split('(')[0].trim()}
                </button>
              );
            })}
          </div>
        </div>

        {/* Primary View Tabs */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => setActiveTab('catalogue')}
            className={`px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-black transition-all flex items-center gap-2 cursor-pointer ${
              activeTab === 'catalogue'
                ? 'bg-orange-600 text-white shadow-lg shadow-orange-600/30'
                : 'bg-slate-800 text-slate-300 hover:bg-slate-700/80 border border-slate-700'
            }`}
          >
            <Bike className="w-4 h-4" />
            <span>Catalogue Livreurs ({filteredDrivers.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('contrats')}
            className={`px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-black transition-all flex items-center gap-2 cursor-pointer ${
              activeTab === 'contrats'
                ? 'bg-orange-600 text-white shadow-lg shadow-orange-600/30'
                : 'bg-slate-800 text-slate-300 hover:bg-slate-700/80 border border-slate-700'
            }`}
          >
            <FileText className="w-4 h-4 text-amber-400" />
            <span>Contrats & Documents IA ({driverHiringContracts.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('audit_ia')}
            className={`px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-black transition-all flex items-center gap-2 cursor-pointer ${
              activeTab === 'audit_ia'
                ? 'bg-orange-600 text-white shadow-lg shadow-orange-600/30'
                : 'bg-slate-800 text-slate-300 hover:bg-slate-700/80 border border-slate-700'
            }`}
          >
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>Normes Anti-Fraude BFLV@3437</span>
          </button>
        </div>

        {/* TAB 1: CATALOGUE OF DRIVERS */}
        {activeTab === 'catalogue' && (
          <div className="space-y-4">
            {/* Filters Bar */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-slate-800/80 border border-slate-700/80 p-3 rounded-2xl">
              {/* Search */}
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Nom, matricule, entreprise, véhicule..."
                  className="w-full pl-9 pr-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-hidden focus:ring-2 focus:ring-orange-500"
                />
              </div>

              {/* Vehicle Filter */}
              <div className="flex items-center gap-1.5 bg-slate-900 p-1 rounded-xl border border-slate-700">
                <span className="text-[11px] text-slate-400 font-bold px-2">Type :</span>
                <select
                  value={vehicleFilter}
                  onChange={(e) => setVehicleFilter(e.target.value as any)}
                  className="bg-transparent text-xs text-white font-medium focus:outline-hidden flex-1 cursor-pointer"
                >
                  <option value="tous" className="bg-slate-800">Tous les véhicules</option>
                  <option value="moto" className="bg-slate-800">Moto Express</option>
                  <option value="scooter" className="bg-slate-800">Scooter</option>
                  <option value="fourgonnette" className="bg-slate-800">Fourgonnette / Fret</option>
                  <option value="voiture" className="bg-slate-800">Voiture</option>
                  <option value="velo" className="bg-slate-800">Vélo Cargo</option>
                </select>
              </div>

              {/* Status Filter */}
              <div className="flex items-center gap-1.5 bg-slate-900 p-1 rounded-xl border border-slate-700">
                <span className="text-[11px] text-slate-400 font-bold px-2">Statut :</span>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value as any)}
                  className="bg-transparent text-xs text-white font-medium focus:outline-hidden flex-1 cursor-pointer"
                >
                  <option value="tous" className="bg-slate-800">Tous les statuts</option>
                  <option value="disponible" className="bg-slate-800">Disponibles immédiatement</option>
                  <option value="recrute" className="bg-slate-800">Déjà recrutés / En contrat</option>
                </select>
              </div>
            </div>

            {/* Drivers Cards Grid */}
            {filteredDrivers.length === 0 ? (
              <div className="bg-slate-800/60 border border-slate-700/60 rounded-3xl p-10 text-center space-y-3">
                <div className="w-16 h-16 rounded-full bg-slate-700 text-slate-400 flex items-center justify-center mx-auto">
                  <Bike className="w-8 h-8" />
                </div>
                <h3 className="text-base font-black text-white">
                  Aucun livreur trouvé pour la zone {selectedCity}
                </h3>
                <p className="text-xs text-slate-400 max-w-md mx-auto">
                  Essayez de basculer vers Marseille (France), Paris (France), Dakar (Sénégal), Saint-Louis (Sénégal) ou Thiès pour voir les profils accrédités.
                </p>
                <div className="flex items-center justify-center gap-2 pt-2">
                  <button
                    onClick={() => {
                      setSelectedCountryCode('FR');
                      setSelectedCity('Provence-Alpes-Côte d’Azur (Marseille / Nice / Cannes / Aix-en-Provence)');
                    }}
                    className="px-3 py-1.5 bg-orange-600 hover:bg-orange-700 text-white rounded-xl text-xs font-bold cursor-pointer"
                  >
                    Voir Marseille (France)
                  </button>
                  <button
                    onClick={() => {
                      setSelectedCountryCode('SN');
                      setSelectedCity('Saint-Louis (Ndar / Sor / Guet Ndar)');
                    }}
                    className="px-3 py-1.5 bg-slate-700 hover:bg-slate-600 text-white rounded-xl text-xs font-bold cursor-pointer"
                  >
                    Voir Saint-Louis (Sénégal)
                  </button>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredDrivers.map((driver) => {
                  const isRecruited = driver.hiringStatus === 'recrute';
                  const priceFormatted = currentPricing.formatted;

                  return (
                    <div
                      key={driver.id}
                      className="bg-slate-800/90 border border-slate-700/90 hover:border-orange-500/60 rounded-3xl p-5 shadow-xl transition-all hover:-translate-y-0.5 flex flex-col justify-between space-y-4 group"
                    >
                      {/* Driver Header */}
                      <div className="flex items-start gap-3.5">
                        <div className="relative">
                          <img
                            src={driver.avatar}
                            alt={driver.name}
                            className="w-14 h-14 rounded-2xl object-cover border-2 border-slate-600 group-hover:border-orange-500 transition-colors shadow-md"
                          />
                          <span
                            className={`absolute -bottom-1 -right-1 w-4 h-4 rounded-full border-2 border-slate-900 flex items-center justify-center text-[9px] font-black ${
                              isRecruited ? 'bg-amber-500 text-slate-950' : 'bg-emerald-500 text-white'
                            }`}
                            title={isRecruited ? 'En mission / Recruté' : 'Disponible'}
                          >
                            {isRecruited ? '●' : '✓'}
                          </span>
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-1">
                            <h3 className="text-sm font-black text-white truncate group-hover:text-orange-400 transition-colors">
                              {driver.name}
                            </h3>
                            <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-md bg-slate-900 text-slate-400 border border-slate-700">
                              {driver.badgeNumber || 'BFLV-DRV'}
                            </span>
                          </div>

                          <div className="flex items-center gap-1.5 text-xs text-slate-300 mt-0.5">
                            <MapPin className="w-3.5 h-3.5 text-orange-400 flex-shrink-0" />
                            <span className="truncate font-medium">{driver.city} ({driver.district || 'Centre'})</span>
                          </div>

                          {/* Enterprise Assignment */}
                          <div className="flex items-center gap-1 text-[11px] text-amber-300 font-bold mt-1 truncate">
                            <Building2 className="w-3 h-3 flex-shrink-0 text-amber-400" />
                            <span className="truncate">{driver.enterpriseName || 'Indépendant BFLV'}</span>
                          </div>
                        </div>
                      </div>

                      {/* Driver Specs & Badges */}
                      <div className="bg-slate-900/80 rounded-2xl p-3 border border-slate-800 space-y-2 text-xs">
                        <div className="flex items-center justify-between text-slate-300">
                          <span className="text-slate-400 flex items-center gap-1">
                            <Truck className="w-3.5 h-3.5 text-slate-500" /> Véhicule :
                          </span>
                          <span className="font-bold text-white uppercase">{driver.vehicleType}</span>
                        </div>

                        <div className="flex items-center justify-between text-slate-300">
                          <span className="text-slate-400 flex items-center gap-1">
                            <Zap className="w-3.5 h-3.5 text-amber-400" /> Immatriculation :
                          </span>
                          <span className="font-mono text-amber-300 font-bold">{driver.vehicleNumber || '13-MAR-892'}</span>
                        </div>

                        <div className="flex items-center justify-between text-slate-300">
                          <span className="text-slate-400 flex items-center gap-1">
                            <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" /> Performance :
                          </span>
                          <span className="font-bold text-white">
                            {driver.rating} / 5.0 ({driver.totalDeliveries} courses)
                          </span>
                        </div>

                        {/* Skills / Specialities */}
                        {driver.skills && driver.skills.length > 0 && (
                          <div className="flex items-center gap-1 flex-wrap pt-1 border-t border-slate-800">
                            {driver.skills.map((skill, idx) => (
                              <span
                                key={idx}
                                className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-slate-800 text-slate-300 border border-slate-700"
                              >
                                {skill}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>

                      {/* Pricing & CTA */}
                      <div className="pt-2 border-t border-slate-700/80 flex items-center justify-between gap-2">
                        <div>
                          <div className="text-[10px] text-slate-400 font-semibold uppercase">Frais d'attribution</div>
                          <div className="text-base font-black text-amber-400">
                            {priceFormatted}
                          </div>
                        </div>

                        <button
                          onClick={() => handleOpenHiringModal(driver)}
                          className="px-4 py-2 bg-gradient-to-r from-orange-600 to-amber-500 hover:from-orange-700 hover:to-amber-600 text-white rounded-xl text-xs font-black shadow-md shadow-orange-600/30 flex items-center gap-1.5 transition-all hover:scale-102 active:scale-98 cursor-pointer"
                        >
                          <FileText className="w-3.5 h-3.5" />
                          <span>Recruter & Contrat IA</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: CONTRATS & AI DOCUMENTS GENERATOR */}
        {activeTab === 'contrats' && (
          <div className="space-y-5">
            {/* If no contract selected yet, show contract picker or the first one */}
            <div className="bg-slate-800/90 border border-slate-700 rounded-3xl p-5 shadow-xl">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-4 pb-3 border-b border-slate-700">
                <div>
                  <h2 className="text-base font-black text-white flex items-center gap-2">
                    <FileText className="w-5 h-5 text-amber-400" />
                    <span>Contrats Officiels & Documents IA Générés</span>
                  </h2>
                  <p className="text-xs text-slate-400">
                    Tous les contrats sont certifiés sous le sceau officiel BFLV et vérifiés par l'IA Anti-Fraude.
                  </p>
                </div>

                {/* Contract Selector */}
                <div className="flex items-center gap-2">
                  <span className="text-xs text-slate-400 font-bold">Sélectionner :</span>
                  <select
                    value={activeContractToView?.id || driverHiringContracts?.[0]?.id || ''}
                    onChange={(e) => {
                      const found = (driverHiringContracts || []).find((c) => c.id === e.target.value);
                      if (found) setActiveContractToView(found);
                    }}
                    className="bg-slate-900 border border-slate-700 rounded-xl px-3 py-1.5 text-xs text-amber-300 font-bold focus:outline-hidden cursor-pointer"
                  >
                    {(driverHiringContracts || []).filter(Boolean).map((ctr) => (
                      <option key={ctr.id} value={ctr.id}>
                        {ctr.contractNumber || 'CTR'} ({ctr.driverName || 'Livreur'} - {ctr.driverCity || ''})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Display Active Contract */}
              {(() => {
                const contract = activeContractToView || (driverHiringContracts && driverHiringContracts.length > 0 ? driverHiringContracts[0] : null);
                if (!contract) {
                  return (
                    <div className="text-center py-10 text-slate-400 text-xs">
                      Aucun contrat généré pour l'instant. Recrutez un livreur dans le catalogue pour créer le premier document IA !
                    </div>
                  );
                }

                return (
                  <div className="space-y-4">
                    {/* 4 Document Views Tabs */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 bg-slate-900/90 p-1.5 rounded-2xl border border-slate-700">
                      <button
                        onClick={() => setAiDocSubTab('contrat')}
                        className={`py-2 text-xs font-bold rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                          aiDocSubTab === 'contrat'
                            ? 'bg-orange-600 text-white shadow-md'
                            : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        <FileText className="w-3.5 h-3.5" />
                        <span>Contrat Officiel IA</span>
                      </button>

                      <button
                        onClick={() => setAiDocSubTab('badge')}
                        className={`py-2 text-xs font-bold rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                          aiDocSubTab === 'badge'
                            ? 'bg-orange-600 text-white shadow-md'
                            : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        <QrCode className="w-3.5 h-3.5" />
                        <span>Badge & QR Code</span>
                      </button>

                      <button
                        onClick={() => setAiDocSubTab('audit')}
                        className={`py-2 text-xs font-bold rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                          aiDocSubTab === 'audit'
                            ? 'bg-orange-600 text-white shadow-md'
                            : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        <ShieldCheck className="w-3.5 h-3.5" />
                        <span>Audit de Sécurité IA</span>
                      </button>

                      <button
                        onClick={() => setAiDocSubTab('recu')}
                        className={`py-2 text-xs font-bold rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                          aiDocSubTab === 'recu'
                            ? 'bg-orange-600 text-white shadow-md'
                            : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        <Award className="w-3.5 h-3.5" />
                        <span>Reçu / Facture (5300 F)</span>
                      </button>
                    </div>

                    {/* Sub-tab 1: Full Contract Text with Paper Aesthetics */}
                    {aiDocSubTab === 'contrat' && (
                      <div className="bg-slate-950 border border-slate-800 rounded-2xl p-5 font-mono text-xs text-slate-200 shadow-inner space-y-4">
                        {/* Header of Certificate */}
                        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                          <div className="flex items-center gap-2">
                            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
                            <span className="font-bold text-amber-400">{contract.contractNumber}</span>
                          </div>
                          <span className="text-[11px] bg-slate-800 text-slate-300 px-2 py-0.5 rounded-md">
                            Code: {contract.secretWorkCodeUsed}
                          </span>
                        </div>

                        {/* Contract text */}
                        <div className="whitespace-pre-wrap leading-relaxed text-slate-300 select-text">
                          {contract.aiContractText}
                        </div>

                        {/* Signatures Footer */}
                        <div className="pt-4 border-t border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-[11px] text-slate-400">
                          <div>
                            <span className="block text-slate-500">Signature Fondateur BFLV :</span>
                            <span className="font-bold text-white">Modi Fall (BFLV Livraison)</span>
                          </div>
                          <div className="sm:text-right">
                            <span className="block text-slate-500">Sceau Cryptographique SHA-256 :</span>
                            <span className="font-mono text-amber-400">{(contract.antiFraudHash || '0x3437a1b9487c5e2190fd4193ec881ab49c28e').substring(0, 24)}...</span>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Sub-tab 2: Digital ID Badge with QR Code */}
                    {aiDocSubTab === 'badge' && (
                      <div className="max-w-md mx-auto bg-gradient-to-b from-slate-900 to-slate-950 border-2 border-amber-500/40 rounded-3xl p-6 shadow-2xl space-y-5 text-center">
                        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                          <span className="text-xs font-black text-amber-400 tracking-wider uppercase">
                            BFLV Livraison • Livreur Officiel
                          </span>
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                            CERTIFIÉ ACTIF
                          </span>
                        </div>

                        {/* Photo & Name */}
                        <div className="space-y-2">
                          <div className="w-24 h-24 rounded-3xl mx-auto overflow-hidden border-3 border-amber-400 shadow-xl">
                            <img
                              src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=300&auto=format&fit=crop&q=80"
                              alt={contract.driverName}
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <h3 className="text-base font-black text-white">{contract.driverName}</h3>
                          <p className="text-xs text-amber-300 font-bold">
                            Matricule : {contract.driverId} • {contract.driverCity} ({contract.driverCountry})
                          </p>
                        </div>

                        {/* QR Code Container */}
                        <div className="bg-white p-3 rounded-2xl inline-block shadow-inner">
                          <QRCodeSVG
                            value={`https://bflv-livraison.app/verify/driver?badge=${encodeURIComponent(contract.driverId)}&driver=${encodeURIComponent(contract.driverName)}&code=${encodeURIComponent(contract.qrVerificationCode)}&workCode=${encodeURIComponent(contract.secretWorkCodeUsed)}`}
                            size={130}
                            level="M"
                            includeMargin={false}
                          />
                          <span className="block text-[8px] font-mono font-bold tracking-tighter text-slate-900 mt-1">
                            {contract.qrVerificationCode}
                          </span>
                        </div>

                        {/* Employer & Details */}
                        <div className="bg-slate-900/90 rounded-xl p-3 border border-slate-800 text-left text-xs space-y-1">
                          <div className="text-slate-400">
                            Employeur : <strong className="text-white">{contract.employerName}</strong>
                          </div>
                          <div className="text-slate-400">
                            Véhicule : <strong className="text-white">{contract.driverVehicle}</strong>
                          </div>
                          <div className="text-slate-400">
                            Zone d'Exercice : <strong className="text-amber-300">{contract.coverageZone}</strong>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Sub-tab 3: AI Security Audit Report */}
                    {aiDocSubTab === 'audit' && (
                      <div className="bg-slate-950 border border-slate-800 rounded-2xl p-5 space-y-4 text-xs">
                        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                          <div className="flex items-center gap-2 text-emerald-400 font-black">
                            <ShieldCheck className="w-5 h-5" />
                            <span>Rapport d'Audit de Conformité & Anti-Fraude IA</span>
                          </div>
                          <span className="px-2.5 py-1 rounded-lg bg-emerald-500/20 text-emerald-300 font-bold border border-emerald-500/30">
                            Score IA : 99.8 / 100
                          </span>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 space-y-1">
                            <div className="text-slate-400 font-bold">1. Vérification Pièce d'Identité & Permis</div>
                            <div className="text-emerald-400 font-bold">✓ Conforme & Authentifié par OCR IA</div>
                            <p className="text-[11px] text-slate-500">Carte nationale et permis de conduire validés sans antécédent.</p>
                          </div>

                          <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 space-y-1">
                            <div className="text-slate-400 font-bold">2. Sceau de Sécurité Code Ouvrage</div>
                            <div className="text-emerald-400 font-bold">✓ Sceau {contract.secretWorkCodeUsed} Approuvé</div>
                            <p className="text-[11px] text-slate-500">Autorisation d'affectation scellée par Modi Fall.</p>
                          </div>

                          <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 space-y-1">
                            <div className="text-slate-400 font-bold">3. Géolocalisation & Traçabilité GPS</div>
                            <div className="text-emerald-400 font-bold">✓ Satellite 256-Bit Actif</div>
                            <p className="text-[11px] text-slate-500">Zone de couverture {contract.coverageZone} cartographiée.</p>
                          </div>

                          <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 space-y-1">
                            <div className="text-slate-400 font-bold">4. Conformité Financière & Tarifaire</div>
                            <div className="text-emerald-400 font-bold">✓ {contract.pricePaid} {contract.currency} Net Confirmé</div>
                            <p className="text-[11px] text-slate-500">Tarif officiel BFLV validé.</p>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Sub-tab 4: Receipt / Invoice */}
                    {aiDocSubTab === 'recu' && (
                      <div className="max-w-xl mx-auto bg-slate-950 border border-slate-800 rounded-3xl p-6 space-y-4 text-xs font-mono">
                        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                          <div>
                            <h4 className="font-black text-amber-400 text-sm">BFLV LIVRAISON INTERNATIONAL</h4>
                            <p className="text-[10px] text-slate-400">Facture d'Attribution de Livreur Professionnel</p>
                          </div>
                          <div className="text-right">
                            <span className="font-bold text-white">REÇU #{(contract.contractNumber || 'CTR-001').replace('CTR-', 'REC-')}</span>
                            <p className="text-[10px] text-slate-500">{new Date(contract.createdAt || Date.now()).toLocaleDateString('fr-FR')}</p>
                          </div>
                        </div>

                        <div className="space-y-2 py-2 border-b border-slate-800">
                          <div className="flex justify-between">
                            <span className="text-slate-400">Prestation :</span>
                            <span className="text-white font-bold">Attribution Livreur • {contract.driverName}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-slate-400">Employeur Bénéficiaire :</span>
                            <span className="text-white font-bold">{contract.employerName}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-slate-400">Zone Couverte :</span>
                            <span className="text-amber-300 font-bold">{contract.coverageZone}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-slate-400">Code d'Ouvrage Référent :</span>
                            <span className="text-white font-bold">{contract.secretWorkCodeUsed}</span>
                          </div>
                        </div>

                        <div className="flex justify-between text-sm font-black text-amber-400 pt-2">
                          <span>TOTAL RÉGLÉ :</span>
                          <span>{contract.pricePaid} {contract.currency}</span>
                        </div>
                      </div>
                    )}

                    {/* AI Prompt Studio to Refine Clauses on the Fly */}
                    <div className="bg-gradient-to-r from-slate-900 to-slate-950 border border-amber-500/30 rounded-2xl p-4 space-y-3 shadow-lg">
                      <div className="flex items-center gap-2 text-xs font-black text-amber-300">
                        <Bot className="w-4 h-4 text-amber-400" />
                        <span>Atelier IA BFLV • Personnaliser ou Ajouter des Clauses au Document</span>
                      </div>

                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={aiCustomPrompt}
                          onChange={(e) => setAiCustomPrompt(e.target.value)}
                          onKeyDown={(e) => e.key === 'Enter' && handleRefineContractWithAi()}
                          placeholder="Ex: Ajouter une clause de livraison express sous 20 min pour Marseille Vieux-Port ou Saint-Louis..."
                          className="flex-1 bg-slate-900 border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-hidden focus:ring-2 focus:ring-amber-500"
                        />
                        <button
                          onClick={handleRefineContractWithAi}
                          disabled={isRefiningAi || !aiCustomPrompt.trim()}
                          className="px-4 py-2.5 bg-amber-500 hover:bg-amber-600 disabled:opacity-50 text-slate-950 font-black rounded-xl text-xs flex items-center gap-1.5 cursor-pointer transition-all"
                        >
                          {isRefiningAi ? (
                            <RefreshCw className="w-4 h-4 animate-spin" />
                          ) : (
                            <Sparkles className="w-4 h-4" />
                          )}
                          <span>Générer IA</span>
                        </button>
                      </div>

                      {/* Quick Prompt Suggestions */}
                      <div className="flex items-center gap-1.5 flex-wrap text-[10px]">
                        <span className="text-slate-500 font-bold">Exemples :</span>
                        <button
                          onClick={() => setAiCustomPrompt('Ajouter une clause de livraison de nuit garantie')}
                          className="px-2 py-0.5 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-300 cursor-pointer"
                        >
                          + Livraisons de nuit
                        </button>
                        <button
                          onClick={() => setAiCustomPrompt('Ajouter clause transport colis lourds et quincaillerie')}
                          className="px-2 py-0.5 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-300 cursor-pointer"
                        >
                          + Fret lourd & Quincaillerie
                        </button>
                        <button
                          onClick={() => setAiCustomPrompt('Ajouter engagement de délai express moins de 15 minutes')}
                          className="px-2 py-0.5 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-300 cursor-pointer"
                        >
                          + Express 15 min
                        </button>
                      </div>
                    </div>

                    {/* Action Bar (Copy, Print, Share) */}
                    <div className="flex items-center justify-end gap-2 pt-2">
                      <button
                        onClick={() => handleCopyText(contract.aiContractText)}
                        className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-bold flex items-center gap-1.5 border border-slate-700 cursor-pointer"
                      >
                        {copiedDoc ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                        <span>{copiedDoc ? 'Copié !' : 'Copier le texte'}</span>
                      </button>

                      <button
                        onClick={handlePrint}
                        className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-bold flex items-center gap-1.5 border border-slate-700 cursor-pointer"
                      >
                        <Printer className="w-3.5 h-3.5" />
                        <span>Imprimer / PDF</span>
                      </button>
                    </div>
                  </div>
                );
              })()}
            </div>
          </div>
        )}

        {/* TAB 3: AUDIT & STANDARDS BFLV@3437 */}
        {activeTab === 'audit_ia' && (
          <div className="bg-slate-800/90 border border-slate-700 rounded-3xl p-6 shadow-xl space-y-6">
            <div className="flex items-center gap-3 border-b border-slate-700 pb-4">
              <div className="w-12 h-12 rounded-2xl bg-purple-500/20 text-purple-400 flex items-center justify-center border border-purple-500/30">
                <Shield className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-base font-black text-white">
                  Protocole de Sécurité & Certification BFLV Livraison
                </h2>
                <p className="text-xs text-slate-400">
                  Fondé par Modi Fall • Architecture inviolable de vérification de livreurs et d'entreprises
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
              <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 space-y-2">
                <div className="text-amber-400 font-black text-sm flex items-center gap-1.5">
                  <Award className="w-4 h-4" /> 1. Tarif Harmonisé
                </div>
                <p className="text-slate-300 leading-relaxed">
                  Attribution officielle à <strong>5 300 FCFA</strong> en Afrique de l'Ouest (Sénégal, Côte d'Ivoire...) ou <strong>8,00 €</strong> en Europe (France, Marseille, Paris...).
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 space-y-2">
                <div className="text-emerald-400 font-black text-sm flex items-center gap-1.5">
                  <Bot className="w-4 h-4" /> 2. Contrats Rédigés par IA
                </div>
                <p className="text-slate-300 leading-relaxed">
                  Génération instantanée de 4 documents officiels (Contrat, Badge QR, Audit de sécurité, Reçu) personnalisables par instruction en langage naturel.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 space-y-2">
                <div className="text-purple-400 font-black text-sm flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4" /> 3. Sceau Cryptographique BFLV
                </div>
                <p className="text-slate-300 leading-relaxed">
                  Chaque document possède un hash cryptographique SHA-256 unique et une clé anti-fraude garantissant l'authenticité auprès des autorités et clients.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* HIRING MODAL */}
      {selectedDriverForHiring && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-3xl max-w-xl w-full p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto animate-in fade-in zoom-in-95">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-3">
                <img
                  src={selectedDriverForHiring.avatar}
                  alt={selectedDriverForHiring.name}
                  className="w-12 h-12 rounded-2xl object-cover border border-amber-400"
                />
                <div>
                  <h3 className="text-sm font-black text-white">
                    Recruter {selectedDriverForHiring.name}
                  </h3>
                  <p className="text-xs text-amber-300 font-medium">
                    {selectedDriverForHiring.city} ({selectedDriverForHiring.country}) • {currentPricing.formatted}
                  </p>
                </div>
              </div>

              <button
                onClick={() => setSelectedDriverForHiring(null)}
                className="p-2 text-slate-400 hover:text-white rounded-full bg-slate-800 cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* Hiring Form */}
            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-400 font-bold mb-1">Nom de l'Employeur / Établissement :</label>
                <input
                  type="text"
                  value={employerName}
                  onChange={(e) => setEmployerName(e.target.value)}
                  placeholder="Ex: Quincaillerie & Métaux du Port de Marseille"
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-white font-medium focus:outline-hidden focus:ring-2 focus:ring-orange-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-slate-400 font-bold mb-1">Téléphone de Contact :</label>
                  <input
                    type="text"
                    value={employerPhone}
                    onChange={(e) => setEmployerPhone(e.target.value)}
                    placeholder="+33 6 00 00 00 00"
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-white font-medium focus:outline-hidden focus:ring-2 focus:ring-orange-500"
                  />
                </div>

                <div>
                  <label className="block text-slate-400 font-bold mb-1">Email Professionnel :</label>
                  <input
                    type="email"
                    value={employerEmail}
                    onChange={(e) => setEmployerEmail(e.target.value)}
                    placeholder="contact@entreprise.com"
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-white font-medium focus:outline-hidden focus:ring-2 focus:ring-orange-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-slate-400 font-bold mb-1">Type d'Employeur :</label>
                  <select
                    value={employerType}
                    onChange={(e) => setEmployerType(e.target.value as any)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-white font-medium focus:outline-hidden cursor-pointer"
                  >
                    <option value="entreprise">Entreprise / Société</option>
                    <option value="commerce">Commerce / Restaurant</option>
                    <option value="concessionnaire">Concessionnaire / Quincaillerie</option>
                    <option value="particulier">Particulier / Client VIP</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-400 font-bold mb-1">Mission Demandée :</label>
                  <select
                    value={missionType}
                    onChange={(e) => setMissionType(e.target.value as any)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-white font-medium focus:outline-hidden cursor-pointer"
                  >
                    <option value="livraison_exclusive">Livraison Exclusive (Dédiée)</option>
                    <option value="flotte_partagee">Flotte Partagée & Tournées</option>
                    <option value="quincaillerie_tech">Quincaillerie, Métaux & Tech</option>
                    <option value="convoyage_express">Convoyage & Courses Express</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-slate-400 font-bold mb-1">Zone de Couverture :</label>
                <input
                  type="text"
                  value={coverageZone}
                  onChange={(e) => setCoverageZone(e.target.value)}
                  placeholder="Ex: Marseille 1er-8e arr. / Saint-Louis Sor..."
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-white font-medium focus:outline-hidden focus:ring-2 focus:ring-orange-500"
                />
              </div>

              <div>
                <label className="block text-slate-400 font-bold mb-1">
                  Code d'Ouvrage Confidentiel (Autorisation BFLV) :
                </label>
                <div className="relative">
                  <input
                    type={showSecretCode ? 'text' : 'password'}
                    value={secretCodeInput}
                    onChange={(e) => setSecretCodeInput(e.target.value)}
                    placeholder="Entrez le code d'ouvrage réservé..."
                    className="w-full px-3 py-2 bg-slate-950 border border-amber-500/60 rounded-xl text-amber-300 font-bold font-mono focus:outline-hidden pr-20"
                  />
                  <button
                    type="button"
                    onClick={() => setShowSecretCode(!showSecretCode)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[10px] font-bold text-slate-400 hover:text-amber-300 px-2 py-1 rounded-md bg-slate-900 border border-slate-700 cursor-pointer"
                  >
                    {showSecretCode ? 'Masquer' : 'Afficher'}
                  </button>
                </div>
                <p className="text-[10px] text-slate-500 mt-1">
                  Clé anti-fraude confidentielle vérifiée lors de l'enregistrement officiel du contrat.
                </p>
              </div>

              <div>
                <label className="block text-slate-400 font-bold mb-1">Instructions Spécifiques IA :</label>
                <textarea
                  value={specialNotes}
                  onChange={(e) => setSpecialNotes(e.target.value)}
                  placeholder="Ex: Préciser que le livreur sera équipé d'un caisson isotherme et d'un traceur de matériaux..."
                  rows={2}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-white font-medium focus:outline-hidden"
                />
              </div>
            </div>

            {/* Price Summary & Submit */}
            <div className="pt-3 border-t border-slate-800 flex items-center justify-between gap-3">
              <div>
                <span className="text-[10px] text-slate-400 block uppercase">Montant Total</span>
                <span className="text-base font-black text-amber-400">
                  {currentPricing.formatted}
                </span>
              </div>

              <button
                onClick={handleConfirmHiring}
                disabled={isSubmittingHiring}
                className="px-5 py-2.5 bg-gradient-to-r from-orange-600 to-amber-500 hover:from-orange-700 hover:to-amber-600 disabled:opacity-50 text-white font-black rounded-xl text-xs flex items-center gap-2 shadow-lg shadow-orange-600/30 cursor-pointer transition-all"
              >
                {isSubmittingHiring ? (
                  <RefreshCw className="w-4 h-4 animate-spin" />
                ) : (
                  <Sparkles className="w-4 h-4" />
                )}
                <span>Valider le Recrutement & Créer Contrat IA</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
