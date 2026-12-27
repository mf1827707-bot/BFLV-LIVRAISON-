import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { useI18n } from '../i18n/I18nContext';
import { getLocalizedInstructions } from '../i18n/translations/instructionsTranslator';
import { DriverProfile } from '../types';
import {
  Bike,
  Navigation,
  CheckCircle2,
  DollarSign,
  MapPin,
  Clock,
  Phone,
  ShieldCheck,
  Package,
  Award,
  Sparkles,
  Star,
  Lock,
  Eye,
  EyeOff,
  TrendingUp,
  AlertCircle,
  Bell,
  UserCheck,
  FileCheck,
  Send,
  Zap,
  ArrowUpRight,
  Shield,
  ThumbsUp,
  MessageSquare,
  ChevronRight,
  RefreshCw,
  Wallet,
  Globe,
  Gift,
  Calendar,
  Heart,
  Mic,
  Bot,
  Volume2,
  Plus,
} from 'lucide-react';
import { VoiceAssistantModal } from './VoiceAssistantModal';
import { MultiDropRouteOptimizerModal } from './driver/MultiDropRouteOptimizerModal';
import { DriverOfflineManager } from './driver/DriverOfflineManager';
import { SecuritySystemDashboardModal } from './SecuritySystemDashboardModal';

export const DriverSpaceScreen: React.FC = () => {
  const { language, currentLanguage, t } = useI18n();
  const localizedConsignes = getLocalizedInstructions(language);

  const {
    orders,
    advanceOrderStatus,
    showToast,
    navigateTo,
    currentDriver,
    currentUser,
    driverReviews,
    driverBadges,
    requestDriverPayoutWave,
    notifications,
    selectedCountry,
    drivers,
  } = useApp();

  const [activeTab, setActiveTab] = useState<'dashboard' | 'earnings' | 'reviews' | 'badges' | 'profile' | 'notifications'>('dashboard');
  const [driverAvailable, setDriverAvailable] = useState(true);
  const [showVoiceModal, setShowVoiceModal] = useState(false);
  const [showMultiDropModal, setShowMultiDropModal] = useState(false);
  const [showPayoutModal, setShowPayoutModal] = useState(false);
  const [showSecurityModal, setShowSecurityModal] = useState(false);
  const [payoutAmount, setPayoutAmount] = useState('20000');
  const [payoutPhone, setPayoutPhone] = useState('+221 77 654 32 10');
  const [hideSensitiveFigures, setHideSensitiveFigures] = useState(false);
  const [selectedDriverId, setSelectedDriverId] = useState<string>('drv_1');
  const [quickClientMsg, setQuickClientMsg] = useState('');
  const [driverChatMessages, setDriverChatMessages] = useState<Array<{ id: string; sender: 'driver' | 'client'; text: string; time: string }>>([
    { id: '1', sender: 'client', text: 'Bonjour, je suis au 2ème étage porte droite, merci !', time: '12:15' },
    { id: '2', sender: 'driver', text: 'Bien reçu ! J’ai récupéré votre commande, j’arrive dans 8 minutes.', time: '12:18' },
  ]);

  // Priority: if current user is logged in as a driver, use their matched profile; otherwise use selectedDriverId or first driver
  const myLoggedInDriver = currentUser?.role === 'livreur'
    ? drivers.find((d) => d.userId === currentUser.id || d.id === currentUser.driverId || (currentUser.name && d.name.toLowerCase() === currentUser.name.toLowerCase()))
    : null;

  // Active driver information (allows switching between registered drivers)
  const activeDriverFromList =
    drivers.find((d) => d.id === selectedDriverId) || myLoggedInDriver || currentDriver || drivers[0];
  const driver: DriverProfile = activeDriverFromList || {
    id: 'drv_1',
    userId: currentUser?.id || 'usr_1',
    name: currentUser?.name || 'Moussa Sow',
    phone: currentUser?.phone || '+221 78 456 12 34',
    city: currentUser?.city || 'Dakar',
    district: currentUser?.district || 'Plateau / Almadies',
    country: currentUser?.country || 'Sénégal',
    vehicleType: 'moto' as const,
    vehicleNumber: 'DK-9842-AF',
    isVerified: true,
    isAvailable: true,
    rating: 5.0,
    totalDeliveries: 0,
    earningsToday: 0,
    punctualityRate: 98.6,
    avgDeliveryMinutes: 18,
    experienceYears: 2,
    badgeNumber: 'BFLV-DRV-SN-001',
    idCardVerified: true,
    drivingLicenseVerified: true,
    criminalRecordChecked: true,
    avatar: currentUser?.avatar,
  };

  // Active delivery assigned to courier
  const activeDelivery = orders.find(
    (o) => o.status !== 'livree' && o.status !== 'annulee'
  );

  // Completed deliveries for earnings calculation
  const completedOrders = orders.filter((o) => o.status === 'livree');

  // Filter reviews for this driver
  const reviews = driverReviews.filter(
    (r) => r.driverId === driver.id || (!driver.id && r.driverId === 'drv_1')
  );

  // Calculate live rating from reviews if available
  const avgRating =
    reviews.length > 0
      ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(2)
      : (driver.rating || 4.95).toFixed(2);

  // Financial figures
  const currencySymbol = selectedCountry?.currencySymbol || 'FCFA';
  const todayEarnings = completedOrders.length * 1500 + 18500;
  const weekEarnings = todayEarnings + 84000;
  const totalEarnings = 1420000 + todayEarnings;
  const availableWaveBalance = todayEarnings + 12500;

  // Rating distribution breakdown (5.0, 4.5, 4.0, <=3.5)
  const star5Count = reviews.filter((r) => r.rating >= 4.8).length;
  const star4HalfCount = reviews.filter((r) => r.rating >= 4.2 && r.rating < 4.8).length;
  const star4Count = reviews.filter((r) => r.rating >= 3.8 && r.rating < 4.2).length;
  const starOtherCount = reviews.filter((r) => r.rating < 3.8).length;

  const handleWavePayoutSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedAmount = parseInt(payoutAmount.replace(/\s/g, ''), 10);
    if (!parsedAmount || parsedAmount <= 0) {
      showToast('Veuillez entrer un montant valide.');
      return;
    }
    if (parsedAmount > availableWaveBalance) {
      showToast('Solde insuffisant pour ce montant.');
      return;
    }
    requestDriverPayoutWave(driver.id, parsedAmount, payoutPhone);
    setShowPayoutModal(false);
  };

  return (
    <div className="min-h-screen bg-slate-50/80 py-8 px-4 sm:px-6 pb-28">
      <div className="max-w-5xl mx-auto">
        {/* Driver Profile Switcher (Changer de Livreur & Voir son propre tableau de bord) */}
        <div className="bg-white rounded-2xl p-3 border border-slate-200 shadow-xs mb-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2">
            <span className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold">
              🛵
            </span>
            <div>
              <span className="font-extrabold text-slate-900 block text-xs">
                Compte Livreur Actif
              </span>
              <span className="text-[11px] text-slate-500">
                Chaque livreur accède à son propre espace privé et communique avec ses clients
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <label className="text-[11px] font-bold text-slate-500 whitespace-nowrap">
              Changer de Livreur :
            </label>
            <select
              value={selectedDriverId}
              onChange={(e) => {
                setSelectedDriverId(e.target.value);
                showToast(`Session livreur basculée sur : ${drivers.find(d => d.id === e.target.value)?.name || 'Livreur'}`);
              }}
              className="bg-slate-100 border border-slate-300 rounded-xl px-3 py-1.5 font-bold text-slate-800 focus:bg-white focus:ring-2 focus:ring-emerald-500 outline-hidden text-xs w-full sm:w-auto cursor-pointer"
            >
              {drivers.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name} ({d.city} - {d.vehicleType.toUpperCase()} - {d.rating}★)
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Private Encrypted Header Banner */}
        <div className="bg-gradient-to-r from-slate-950 via-emerald-950 to-slate-900 text-white rounded-3xl p-6 sm:p-8 shadow-xl mb-6 relative overflow-hidden">
          {/* Background watermark badge */}
          <div className="absolute right-[-20px] top-[-20px] opacity-10 pointer-events-none text-9xl">
            🛵
          </div>

          <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 relative z-10">
            {/* Driver Identity */}
            <div className="flex items-center gap-4">
              <div className="relative">
                {driver.avatar ? (
                  <img
                    src={driver.avatar}
                    alt={driver.name}
                    referrerPolicy="no-referrer"
                    className="w-18 h-18 rounded-2xl object-cover shadow-lg flex-shrink-0 border-2 border-emerald-400/50"
                  />
                ) : (
                  <div className="w-18 h-18 rounded-2xl bg-amber-500 text-white flex items-center justify-center text-3xl font-black shadow-lg flex-shrink-0 border-2 border-white/20">
                    🛵
                  </div>
                )}
                <span
                  className="absolute -bottom-1.5 -right-1.5 w-5 h-5 bg-emerald-500 rounded-full border-2 border-slate-950 flex items-center justify-center text-[10px] text-white font-bold"
                  title="Vérifié BFLV"
                >
                  ✓
                </span>
              </div>

              <div>
                <div className="flex flex-wrap items-center gap-2 mb-1.5">
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-black border border-emerald-500/30">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>Livreur Pro Agréé BFLV</span>
                  </span>
                  <span className="text-[11px] font-mono text-slate-300 bg-white/10 px-2 py-0.5 rounded-md border border-white/10">
                    Matricule: {driver.badgeNumber || 'BFLV-DRV-SN-001'}
                  </span>
                  {driver.drivingLicenseVerified && (
                    <span className="text-[10px] font-bold text-emerald-400 bg-emerald-950/60 px-2 py-0.5 rounded-md border border-emerald-700/50">
                      📜 Permis Validé IA
                    </span>
                  )}
                </div>
                <h1 className="text-2xl sm:text-3xl font-black text-white">
                  {driver.name}
                </h1>
                <p className="text-xs text-slate-300 mt-0.5">
                  Véhicule : <strong className="text-white">{driver.vehicleType?.toUpperCase()} ({driver.vehicleNumber || 'DK-9842-AF'})</strong> • Tél : <span className="text-emerald-300 font-mono font-semibold">{driver.phone}</span> • Zone : {driver.city} ({driver.district || 'Dakar'})
                </p>
              </div>
            </div>

            {/* Privacy Shield & Availability Switch & Voice Mode & Multi-Drop */}
            <div className="flex flex-wrap sm:flex-nowrap items-center gap-3 w-full lg:w-auto">
              <button
                type="button"
                onClick={() => setShowMultiDropModal(true)}
                className="flex items-center gap-2 bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 text-white px-3.5 py-2.5 rounded-2xl text-xs font-black shadow-md cursor-pointer transition-all active:scale-95"
                title="Optimiser l'itinéraire multi-arrêts pour plusieurs commandes par IA"
              >
                <Navigation className="w-4 h-4 animate-pulse" />
                <span>🧭 Optimiseur Multi-Drop IA</span>
              </button>

              <button
                type="button"
                onClick={() => setShowVoiceModal(true)}
                className="flex items-center gap-2 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white px-3.5 py-2.5 rounded-2xl text-xs font-black shadow-md cursor-pointer transition-all active:scale-95"
                title="Activer l'assistant vocal mains-libres pour coursier à moto"
              >
                <Mic className="w-4 h-4 animate-pulse" />
                <span>Mode Vocal</span>
              </button>

              <div className="flex items-center gap-2 bg-white/10 backdrop-blur-md px-3.5 py-2.5 rounded-2xl border border-white/15 text-xs font-semibold flex-1 sm:flex-none">
                <Lock className="w-4 h-4 text-emerald-400" />
                <div className="text-left">
                  <span className="text-[10px] text-slate-300 block leading-tight">Espace 100% Privé</span>
                  <span className="text-white font-bold text-xs">Revenus Confidentiels</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  setDriverAvailable(!driverAvailable);
                  showToast(
                    !driverAvailable
                      ? '🟢 Vous êtes maintenant EN LIGNE pour recevoir des courses.'
                      : '🔴 Vous êtes HORS LIGNE.'
                  );
                }}
                className={`px-4 py-2.5 rounded-2xl text-xs font-black transition-all flex items-center justify-center gap-2 cursor-pointer flex-1 sm:flex-none shadow-md ${
                  driverAvailable
                    ? 'bg-emerald-500 hover:bg-emerald-600 text-white'
                    : 'bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700'
                }`}
              >
                <span className={`w-2.5 h-2.5 rounded-full ${driverAvailable ? 'bg-white animate-pulse' : 'bg-red-400'}`} />
                <span>{driverAvailable ? 'EN SERVICE' : 'HORS LIGNE'}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Quick Driver Action Bar & Multi-Driver Switcher */}
        <div className="bg-white rounded-2xl p-3.5 border border-slate-200 shadow-xs mb-6 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-slate-700">Profil Actif :</span>
            <select
              value={selectedDriverId}
              onChange={(e) => setSelectedDriverId(e.target.value)}
              className="px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-black text-slate-900 focus:ring-2 focus:ring-emerald-500 cursor-pointer"
            >
              {drivers.map((d) => (
                <option key={d.id} value={d.id}>
                  🛵 {d.name} ({d.city} - {d.vehicleType?.toUpperCase()})
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
            <button
              type="button"
              onClick={() => navigateTo('driver_marketplace')}
              className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white text-xs font-black shadow-xs transition-all cursor-pointer"
              title="Accéder à l'Espace Vente & Recrutement de Livreurs (5 300 F)"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>🛵 Espace Livreurs 5 300 F</span>
            </button>

            <button
              type="button"
              onClick={() => setShowSecurityModal(true)}
              className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-300 text-xs font-black transition-all cursor-pointer"
              title="Ouvrir le Système de Sécurité BFLV Shield"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
              <span>🛡️ Sécurité 100%</span>
            </button>

            <button
              type="button"
              onClick={() => navigateTo('register')}
              className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black shadow-xs transition-all cursor-pointer"
              title="Créer un nouveau profil de coursier avec validation optique et IA BFLV"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>🛵 S'inscrire Livreur</span>
            </button>

            <button
              type="button"
              onClick={() => navigateTo('home')}
              className="flex items-center gap-1 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-all cursor-pointer"
            >
              <span>🛍️ Espace Client</span>
            </button>
          </div>
        </div>

        {/* Primary KPI Row with Private Masking Option */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 mb-6">
          {/* 1. Note moyenne */}
          <div className="bg-white p-4 rounded-3xl border border-slate-200 shadow-xs flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                Note Moyenne
              </span>
              <span className="w-7 h-7 rounded-xl bg-amber-50 text-amber-500 flex items-center justify-center text-sm font-bold">
                ⭐
              </span>
            </div>
            <div className="my-2">
              <div className="text-2xl font-black text-slate-900 flex items-baseline gap-1">
                <span className="text-amber-500">★</span> {avgRating}
                <span className="text-xs font-normal text-slate-400">/ 5</span>
              </div>
              <span className="text-[11px] font-bold text-emerald-600">
                Sur {reviews.length + 138} avis certifiés
              </span>
            </div>
            <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
              <div className="bg-amber-400 h-full rounded-full" style={{ width: `${(parseFloat(avgRating) / 5) * 100}%` }} />
            </div>
          </div>

          {/* 2. Total Livraisons */}
          <div className="bg-white p-4 rounded-3xl border border-slate-200 shadow-xs flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                Livraisons
              </span>
              <span className="w-7 h-7 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center text-sm font-bold">
                📦
              </span>
            </div>
            <div className="my-2">
              <div className="text-2xl font-black text-slate-900">
                {driver.totalDeliveries || 428}
              </div>
              <span className="text-[11px] font-semibold text-blue-600">
                {completedOrders.length + 4} aujourd'hui
              </span>
            </div>
            <span className="text-[10px] text-slate-400 font-medium">
              Taux de succès : <strong>99.4%</strong>
            </span>
          </div>

          {/* 3. Gains du Jour (Privé) */}
          <div className="bg-white p-4 rounded-3xl border border-slate-200 shadow-xs flex flex-col justify-between relative">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                <span>Gains du Jour</span>
                <span className="text-[9px] text-emerald-700 bg-emerald-50 px-1 rounded-sm font-black">PRIVÉ</span>
              </span>
              <button
                type="button"
                onClick={() => setHideSensitiveFigures(!hideSensitiveFigures)}
                className="text-slate-400 hover:text-slate-600 cursor-pointer"
                title="Masquer / Afficher les montants"
              >
                {hideSensitiveFigures ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            <div className="my-2">
              <div className="text-2xl font-black text-emerald-600 font-mono">
                {hideSensitiveFigures ? '••••••' : `${todayEarnings.toLocaleString()} ${currencySymbol}`}
              </div>
              <span className="text-[11px] font-bold text-slate-600">
                Solde Wave : {hideSensitiveFigures ? '••••' : `${availableWaveBalance.toLocaleString()} ${currencySymbol}`}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setShowPayoutModal(true)}
              className="text-[11px] font-extrabold text-emerald-700 hover:text-emerald-800 flex items-center gap-1 cursor-pointer"
            >
              <span>Demander virement Wave ➔</span>
            </button>
          </div>

          {/* 4. Badges BFLV */}
          <div className="bg-white p-4 rounded-3xl border border-slate-200 shadow-xs flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                Récompenses
              </span>
              <span className="w-7 h-7 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center text-sm font-bold">
                🏆
              </span>
            </div>
            <div className="my-2">
              <div className="text-2xl font-black text-purple-700">
                {driverBadges.filter((b) => b.isUnlocked).length} / {driverBadges.length}
              </div>
              <span className="text-[11px] font-bold text-purple-600">
                Niveau Élite Débloqué
              </span>
            </div>
            <span className="text-[10px] text-slate-400 font-medium">
              Basé sur courses réelles
            </span>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center gap-2 border-b border-slate-200 mb-6 pb-2 overflow-x-auto scrollbar-none">
          <button
            type="button"
            onClick={() => setActiveTab('dashboard')}
            className={`px-4 py-2.5 rounded-2xl text-xs font-extrabold transition-all whitespace-nowrap flex items-center gap-2 cursor-pointer ${
              activeTab === 'dashboard'
                ? 'bg-slate-900 text-white shadow-md'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Bike className="w-4 h-4" />
            <span>Tableau de Bord & Courses</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('earnings')}
            className={`px-4 py-2.5 rounded-2xl text-xs font-extrabold transition-all whitespace-nowrap flex items-center gap-2 cursor-pointer ${
              activeTab === 'earnings'
                ? 'bg-emerald-600 text-white shadow-md'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <DollarSign className="w-4 h-4" />
            <span>Revenus & Wave (Privé)</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('reviews')}
            className={`px-4 py-2.5 rounded-2xl text-xs font-extrabold transition-all whitespace-nowrap flex items-center gap-2 cursor-pointer ${
              activeTab === 'reviews'
                ? 'bg-amber-500 text-white shadow-md'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Star className="w-4 h-4" />
            <span>Avis Clients ({reviews.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('badges')}
            className={`px-4 py-2.5 rounded-2xl text-xs font-extrabold transition-all whitespace-nowrap flex items-center gap-2 cursor-pointer ${
              activeTab === 'badges'
                ? 'bg-purple-600 text-white shadow-md'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Award className="w-4 h-4" />
            <span>Badges & Récompenses</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('profile')}
            className={`px-4 py-2.5 rounded-2xl text-xs font-extrabold transition-all whitespace-nowrap flex items-center gap-2 cursor-pointer ${
              activeTab === 'profile'
                ? 'bg-slate-800 text-white shadow-md'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <UserCheck className="w-4 h-4" />
            <span>Profil Pro & Documents</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('notifications')}
            className={`px-4 py-2.5 rounded-2xl text-xs font-extrabold transition-all whitespace-nowrap flex items-center gap-2 cursor-pointer ${
              activeTab === 'notifications'
                ? 'bg-blue-600 text-white shadow-md'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Bell className="w-4 h-4" />
            <span>Notifications</span>
          </button>
        </div>

        {/* ========================================================================= */}
        {/* TAB 1: DASHBOARD & ACTIVE MISSIONS */}
        {/* ========================================================================= */}
        {activeTab === 'dashboard' && (
          <div className="space-y-6">
            {/* Offline First & Zone Blanche Sync Manager */}
            <DriverOfflineManager />

            {/* Active Delivery Card */}
            {activeDelivery ? (
              <div className="bg-white rounded-3xl border-2 border-orange-500 shadow-xl p-6 sm:p-8">
                <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-4">
                  <div className="flex items-center gap-2">
                    <span className="px-3 py-1 rounded-full bg-orange-100 text-orange-700 text-xs font-black animate-pulse flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-orange-600" />
                      <span>MISSION ACTIVE EN COURS</span>
                    </span>
                    <span className="text-xs font-mono font-bold text-slate-500">
                      #{activeDelivery.orderNumber}
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="text-xs font-bold text-slate-400">Gain de la course :</span>
                    <div className="text-base font-black text-emerald-600 font-mono">
                      + {activeDelivery.deliveryFee.toLocaleString()} {currencySymbol}
                    </div>
                  </div>
                </div>

                {/* Route Summary */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                  <div className="p-4 rounded-2xl bg-orange-50/70 border border-orange-200">
                    <div className="flex items-center gap-2 text-xs font-bold text-orange-950 mb-1">
                      <span className="text-base">🏪</span>
                      <span>1. Ramassage chez le commerçant :</span>
                    </div>
                    <p className="font-extrabold text-sm text-slate-900">
                      {activeDelivery.enterpriseName}
                    </p>
                    <p className="text-xs text-slate-500">
                      {activeDelivery.enterpriseAddress || 'Dakar Plateau'} • Prêt et emballé
                    </p>
                  </div>

                  <div className="p-4 rounded-2xl bg-blue-50/70 border border-blue-200">
                    <div className="flex items-center gap-2 text-xs font-bold text-blue-950 mb-1">
                      <span className="text-base">📍</span>
                      <span>2. Destination de livraison client :</span>
                    </div>
                    <p className="font-extrabold text-sm text-slate-900">
                      {activeDelivery.deliveryAddress.recipientName} ({activeDelivery.deliveryAddress.phone})
                    </p>
                    <p className="text-xs text-slate-600 font-medium">
                      {activeDelivery.deliveryAddress.street}, {activeDelivery.deliveryAddress.district}
                    </p>
                    {activeDelivery.deliveryAddress.notes && (
                      <p className="text-[11px] text-blue-700 italic mt-1">
                        « {activeDelivery.deliveryAddress.notes} »
                      </p>
                    )}
                  </div>
                </div>

                {/* Driver Special Mission Notices (Gift / Scheduled Order) */}
                {(activeDelivery.isGiftOrForOther || activeDelivery.isScheduled) && (
                  <div className="mb-4 grid grid-cols-1 md:grid-cols-2 gap-3">
                    {activeDelivery.isGiftOrForOther && activeDelivery.recipientInfo && (
                      <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-xs">
                        <div className="flex items-center gap-1.5 font-black text-rose-900 mb-1">
                          <Gift className="w-4 h-4 text-rose-600" />
                          <span>Mission Cadeau / Commande pour un tiers</span>
                        </div>
                        <p className="text-slate-700">
                          Remettre le colis à : <strong className="text-slate-900">{activeDelivery.recipientInfo.name}</strong> ({activeDelivery.recipientInfo.phone})
                        </p>
                        {activeDelivery.recipientInfo.noteToRecipient && (
                          <p className="text-[11px] text-rose-800 italic mt-1 bg-white p-2 rounded-xl border border-rose-100 flex items-start gap-1">
                            <Heart className="w-3 h-3 text-rose-500 flex-shrink-0 mt-0.5" />
                            <span>Mot : « {activeDelivery.recipientInfo.noteToRecipient} »</span>
                          </p>
                        )}
                        <div className="mt-1.5 text-[10px] font-bold text-rose-700 flex items-center gap-2">
                          {activeDelivery.recipientInfo.hidePriceOnDeliveryNote && (
                            <span className="bg-rose-100 px-2 py-0.5 rounded-md">
                              🚫 NE PAS ANNONCER LE PRIX (Cadeau surprise)
                            </span>
                          )}
                        </div>
                      </div>
                    )}

                    {activeDelivery.isScheduled && activeDelivery.scheduledTiming && (
                      <div className="p-3.5 rounded-2xl bg-indigo-50 border border-indigo-200 text-xs">
                        <div className="flex items-center gap-1.5 font-black text-indigo-900 mb-1">
                          <Calendar className="w-4 h-4 text-indigo-600" />
                          <span>Horaire de livraison programmé</span>
                        </div>
                        <p className="text-slate-700">
                          Créneau convenu : <strong className="text-indigo-800 bg-indigo-100 px-1.5 py-0.5 rounded-md">{activeDelivery.scheduledTiming.displayLabel}</strong>
                        </p>
                        <p className="text-[11px] text-slate-500 mt-1">
                          Occasion : {activeDelivery.scheduledTiming.occasion || 'Commande planifiée'}
                        </p>
                        {activeDelivery.scheduledTiming.notes && (
                          <p className="text-[11px] text-indigo-950 italic mt-1">
                            Consigne : {activeDelivery.scheduledTiming.notes}
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {/* Client Direct Communication & Live Chat */}
                <div className="mt-4 p-4 rounded-2xl bg-white border border-slate-200 space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-2.5">
                    <div className="flex items-center gap-2">
                      <MessageSquare className="w-4 h-4 text-emerald-600" />
                      <span className="font-extrabold text-xs text-slate-900">
                        Messagerie & Contact Direct avec le Client ({activeDelivery.deliveryAddress.recipientName})
                      </span>
                    </div>
                    <a
                      href={`tel:${activeDelivery.deliveryAddress.phone}`}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-bold text-xs border border-emerald-200 transition-all self-start sm:self-auto cursor-pointer"
                    >
                      <Phone className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Appeler le client ({activeDelivery.deliveryAddress.phone})</span>
                    </a>
                  </div>

                  {/* Chat messages */}
                  <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
                    {driverChatMessages.map((msg) => (
                      <div
                        key={msg.id}
                        className={`flex flex-col ${
                          msg.sender === 'driver' ? 'items-end' : 'items-start'
                        }`}
                      >
                        <div
                          className={`p-2.5 rounded-2xl max-w-[85%] text-xs font-medium ${
                            msg.sender === 'driver'
                              ? 'bg-slate-900 text-white rounded-br-none'
                              : 'bg-slate-100 text-slate-800 rounded-bl-none'
                          }`}
                        >
                          <p>{msg.text}</p>
                          <span
                            className={`text-[9px] block mt-0.5 ${
                              msg.sender === 'driver' ? 'text-slate-400 text-right' : 'text-slate-400'
                            }`}
                          >
                            {msg.time} • {msg.sender === 'driver' ? 'Vous (Livreur)' : 'Client'}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Quick message input */}
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (!quickClientMsg.trim()) return;
                      const newMsg = {
                        id: Date.now().toString(),
                        sender: 'driver' as const,
                        text: quickClientMsg.trim(),
                        time: new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }),
                      };
                      setDriverChatMessages((prev) => [...prev, newMsg]);
                      setQuickClientMsg('');
                      showToast('Message envoyé au client.');
                    }}
                    className="flex gap-2 pt-1"
                  >
                    <input
                      type="text"
                      value={quickClientMsg}
                      onChange={(e) => setQuickClientMsg(e.target.value)}
                      placeholder="Écrire un message au client (ex. J'arrive au portail)..."
                      className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-medium text-slate-900 focus:bg-white focus:ring-2 focus:ring-emerald-500 outline-hidden"
                    />
                    <button
                      type="submit"
                      className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-xs flex items-center gap-1.5 cursor-pointer"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>Envoyer</span>
                    </button>
                  </form>

                  {/* Quick canned replies */}
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {[
                      '📦 Colis récupéré, je suis en route !',
                      '📍 Je suis devant chez vous.',
                      '📞 Pouvez-vous répondre au téléphone s’il vous plaît ?',
                      '⏱️ J’arrive dans 5 minutes.',
                    ].map((canned, cIdx) => (
                      <button
                        key={cIdx}
                        type="button"
                        onClick={() => {
                          const newMsg = {
                            id: Date.now().toString(),
                            sender: 'driver' as const,
                            text: canned,
                            time: new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }),
                          };
                          setDriverChatMessages((prev) => [...prev, newMsg]);
                          showToast('Message rapide transmis au client.');
                        }}
                        className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-[10px] font-bold transition-all cursor-pointer"
                      >
                        {canned}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Status Action Buttons for Driver Mission */}
                <div className="bg-slate-50 p-4 sm:p-6 rounded-3xl border border-slate-200 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200 pb-3">
                    <div>
                      <span className="text-xs font-black text-slate-900 block">
                        Gestion de la Course en Temps Réel (BFLV Logistics Hub)
                      </span>
                      <span className="text-[11px] text-slate-500">
                        Chaque changement de statut notifie immédiatement le client, le commerçant et l'admin BFLV.
                      </span>
                    </div>
                    <span className="text-xs font-black px-3 py-1 rounded-full bg-indigo-100 text-indigo-800 uppercase self-start sm:self-auto">
                      Statut actuel : {activeDelivery.status.replace(/_/g, ' ')}
                    </span>
                  </div>

                  {/* Operational Action Steps Grid */}
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                    <button
                      type="button"
                      onClick={() => {
                        advanceOrderStatus(activeDelivery.id, 'en_route_recuperation');
                        showToast(`🛵 ${localizedConsignes.driverStep1}`);
                      }}
                      className={`py-3 px-3 rounded-2xl text-xs font-black transition-all cursor-pointer text-left flex flex-col justify-between ${
                        activeDelivery.status === 'en_route_recuperation'
                          ? 'bg-indigo-600 text-white shadow-md ring-2 ring-indigo-300'
                          : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      <span className="text-base mb-1">🛵</span>
                      <div>
                        <div className="font-bold">{localizedConsignes.driverStep1}</div>
                        <span className="text-[10px] opacity-75">{localizedConsignes.pickupProofInstructions.slice(0, 32)}...</span>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        advanceOrderStatus(activeDelivery.id, 'arrive_recuperation');
                        showToast(`🏪 ${localizedConsignes.driverStep2}`);
                      }}
                      className={`py-3 px-3 rounded-2xl text-xs font-black transition-all cursor-pointer text-left flex flex-col justify-between ${
                        activeDelivery.status === 'arrive_recuperation'
                          ? 'bg-amber-600 text-white shadow-md ring-2 ring-amber-300'
                          : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      <span className="text-base mb-1">🏪</span>
                      <div>
                        <div className="font-bold">{localizedConsignes.driverStep2}</div>
                        <span className="text-[10px] opacity-75">{localizedConsignes.tamperSealTitle}</span>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        advanceOrderStatus(activeDelivery.id, 'recuperee');
                        showToast(`📦 ${localizedConsignes.driverStep3}`);
                      }}
                      className={`py-3 px-3 rounded-2xl text-xs font-black transition-all cursor-pointer text-left flex flex-col justify-between ${
                        activeDelivery.status === 'recuperee'
                          ? 'bg-blue-600 text-white shadow-md ring-2 ring-blue-300'
                          : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      <span className="text-base mb-1">📦</span>
                      <div>
                        <div className="font-bold">{localizedConsignes.driverStep3}</div>
                        <span className="text-[10px] opacity-75">{localizedConsignes.statusLabelVerified}</span>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        advanceOrderStatus(activeDelivery.id, 'en_route');
                        showToast(`🚀 ${localizedConsignes.driverStep4}`);
                      }}
                      className={`py-3 px-3 rounded-2xl text-xs font-black transition-all cursor-pointer text-left flex flex-col justify-between ${
                        activeDelivery.status === 'en_route'
                          ? 'bg-purple-600 text-white shadow-md ring-2 ring-purple-300'
                          : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      <span className="text-base mb-1">🚀</span>
                      <div>
                        <div className="font-bold">{localizedConsignes.driverStep4}</div>
                        <span className="text-[10px] opacity-75">GPS & Live Tracking</span>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        advanceOrderStatus(activeDelivery.id, 'proximite');
                        showToast(`📍 ${localizedConsignes.driverStep5}`);
                      }}
                      className={`py-3 px-3 rounded-2xl text-xs font-black transition-all cursor-pointer text-left flex flex-col justify-between ${
                        activeDelivery.status === 'proximite'
                          ? 'bg-orange-600 text-white shadow-md ring-2 ring-orange-300'
                          : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      <span className="text-base mb-1">📍</span>
                      <div>
                        <div className="font-bold">{localizedConsignes.driverStep5}</div>
                        <span className="text-[10px] opacity-75">{localizedConsignes.pinSecurityBadge}</span>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        advanceOrderStatus(activeDelivery.id, 'livree');
                        showToast(`🎉 ${localizedConsignes.driverStep6}`);
                      }}
                      className="py-3 px-3 rounded-2xl text-xs font-black bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white shadow-lg transition-all cursor-pointer active:scale-98 text-left flex flex-col justify-between"
                    >
                      <span className="text-base mb-1">✅</span>
                      <div>
                        <div className="font-bold">{localizedConsignes.driverStep6}</div>
                        <span className="text-[10px] text-emerald-100">{localizedConsignes.deliveryOtpInstructions.slice(0, 32)}...</span>
                      </div>
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="bg-white rounded-3xl p-10 text-center border border-slate-200 shadow-sm">
                <Bike className="w-14 h-14 text-slate-300 mx-auto mb-3" />
                <h3 className="font-extrabold text-slate-800 text-base mb-1">
                  Aucune course active en cours
                </h3>
                <p className="text-xs text-slate-500 max-w-md mx-auto mb-4">
                  Votre statut est <strong>EN SERVICE</strong>. Dès qu'un commerce ou client valide une commande, vous recevrez une alerte sonore et une notification instantanée.
                </p>
                <button
                  type="button"
                  onClick={() => showToast('Actualisation des commandes prêtes aux alentours...')}
                  className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Actualiser le radar de courses</span>
                </button>
              </div>
            )}

            {/* Performance Statistics Overview */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-xs">
                <div className="flex items-center gap-2 text-xs font-bold text-slate-500 mb-1">
                  <Clock className="w-4 h-4 text-emerald-600" />
                  <span>Temps Moyen de Course</span>
                </div>
                <div className="text-xl font-black text-slate-900">
                  {driver.avgDeliveryMinutes || 18} minutes
                </div>
                <p className="text-[11px] text-emerald-600 font-semibold mt-1">
                  ⚡ 5 min plus rapide que la moyenne
                </p>
              </div>

              <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-xs">
                <div className="flex items-center gap-2 text-xs font-bold text-slate-500 mb-1">
                  <TrendingUp className="w-4 h-4 text-blue-600" />
                  <span>Taux de Ponctualité</span>
                </div>
                <div className="text-xl font-black text-slate-900">
                  {driver.punctualityRate || 98.6}%
                </div>
                <p className="text-[11px] text-blue-600 font-semibold mt-1">
                  🎯 Arrivée toujours dans les délais
                </p>
              </div>

              <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-xs">
                <div className="flex items-center gap-2 text-xs font-bold text-slate-500 mb-1">
                  <ThumbsUp className="w-4 h-4 text-amber-500" />
                  <span>Taux de Satisfaction</span>
                </div>
                <div className="text-xl font-black text-slate-900">
                  99.2%
                </div>
                <p className="text-[11px] text-amber-600 font-semibold mt-1">
                  ⭐ Qualité de service plébiscitée
                </p>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 2: PRIVATE EARNINGS & WAVE PAYOUTS */}
        {/* ========================================================================= */}
        {activeTab === 'earnings' && (
          <div className="space-y-6">
            {/* Strict Privacy Callout */}
            <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-950 text-xs flex items-start gap-3">
              <Lock className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" />
              <div>
                <strong className="block font-black text-emerald-900">
                  Protection Absolue de vos Revenus & Données Financières
                </strong>
                <p className="text-emerald-800 mt-0.5">
                  Vos gains de livraison, commissions, solde Wave et historiques de paiement sont strictement confidentiels. Les clients, commerçants et autres utilisateurs ne peuvent en aucun cas y avoir accès.
                </p>
              </div>
            </div>

            {/* Financial Balances */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-gradient-to-br from-emerald-600 to-teal-700 text-white p-6 rounded-3xl shadow-lg">
                <span className="text-xs font-bold text-emerald-100 uppercase">
                  Solde Retirable Wave
                </span>
                <div className="text-3xl font-black mt-2 font-mono">
                  {availableWaveBalance.toLocaleString()} <span className="text-sm font-normal">{currencySymbol}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setShowPayoutModal(true)}
                  className="mt-4 w-full py-2.5 px-4 bg-white text-emerald-800 font-black rounded-xl text-xs hover:bg-emerald-50 transition-all shadow-sm cursor-pointer"
                >
                  Demander un Virement Wave Immédiat
                </button>
              </div>

              <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs">
                <span className="text-xs font-bold text-slate-400 uppercase">
                  Revenus de la Semaine
                </span>
                <div className="text-2xl font-black text-slate-900 mt-2 font-mono">
                  {weekEarnings.toLocaleString()} <span className="text-sm font-normal text-slate-400">{currencySymbol}</span>
                </div>
                <span className="text-[11px] text-emerald-600 font-semibold block mt-1">
                  +18.4% par rapport à la semaine dernière
                </span>
              </div>

              <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs">
                <span className="text-xs font-bold text-slate-400 uppercase">
                  Cumul Total des Revenus BFLV
                </span>
                <div className="text-2xl font-black text-slate-900 mt-2 font-mono">
                  {totalEarnings.toLocaleString()} <span className="text-sm font-normal text-slate-400">{currencySymbol}</span>
                </div>
                <span className="text-[11px] text-slate-400 font-medium block mt-1">
                  Historique certifié & archivé
                </span>
              </div>
            </div>

            {/* Detailed Course Earnings History */}
            <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs">
              <h3 className="font-extrabold text-slate-900 text-base mb-4 flex items-center justify-between">
                <span>Historique Détaillé des Revenus par Course</span>
                <span className="text-xs text-slate-400 font-normal">Paiements Wave & Cash</span>
              </h3>

              <div className="divide-y divide-slate-100 text-xs">
                {orders.map((ord, idx) => (
                  <div key={ord.id} className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-slate-800">
                          #{ord.orderNumber}
                        </span>
                        <span className="font-semibold text-slate-900">
                          {ord.enterpriseName}
                        </span>
                        <span className="text-[10px] px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 font-bold">
                          Livrée & Clôturée
                        </span>
                      </div>
                      <p className="text-slate-400 text-[11px] mt-0.5">
                        Client : {ord.deliveryAddress.recipientName} ({ord.deliveryAddress.district}) • {new Date(ord.createdAt).toLocaleDateString('fr-FR')}
                      </p>
                    </div>

                    <div className="sm:text-right">
                      <div className="font-black text-emerald-600 font-mono text-sm">
                        + {ord.deliveryFee.toLocaleString()} {currencySymbol}
                      </div>
                      <span className="text-[10px] text-slate-400">
                        Réf Wave : WAVE-BFLV-2026-{idx + 1042}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 3: CUSTOMER REVIEWS & RATINGS */}
        {/* ========================================================================= */}
        {activeTab === 'reviews' && (
          <div className="space-y-6">
            {/* Rating Breakdown Card */}
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-xs">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
                {/* Score badge */}
                <div className="text-center md:border-r md:border-slate-100 md:pr-6">
                  <div className="text-5xl font-black text-slate-900 font-mono">
                    {avgRating}
                  </div>
                  <div className="flex items-center justify-center gap-1 text-amber-400 text-lg my-1.5">
                    {'★★★★★'.split('').map((s, i) => (
                      <span key={i}>{s}</span>
                    ))}
                  </div>
                  <p className="text-xs font-bold text-slate-500">
                    Basé sur {reviews.length + 138} évaluations
                  </p>
                  <span className="inline-block mt-2 px-3 py-1 rounded-full bg-amber-50 text-amber-700 text-xs font-bold border border-amber-200">
                    🏆 98.8% d'avis positifs
                  </span>
                </div>

                {/* Score breakdown bars */}
                <div className="md:col-span-2 space-y-2 text-xs">
                  <div className="flex items-center gap-3">
                    <span className="w-16 font-bold text-slate-600">5.0 étoiles</span>
                    <div className="flex-1 bg-slate-100 h-2.5 rounded-full overflow-hidden">
                      <div className="bg-amber-400 h-full rounded-full" style={{ width: '85%' }} />
                    </div>
                    <span className="w-8 text-right font-mono font-bold text-slate-400">85%</span>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="w-16 font-bold text-slate-600">4.5 étoiles</span>
                    <div className="flex-1 bg-slate-100 h-2.5 rounded-full overflow-hidden">
                      <div className="bg-amber-400 h-full rounded-full" style={{ width: '12%' }} />
                    </div>
                    <span className="w-8 text-right font-mono font-bold text-slate-400">12%</span>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="w-16 font-bold text-slate-600">4.0 étoiles</span>
                    <div className="flex-1 bg-slate-100 h-2.5 rounded-full overflow-hidden">
                      <div className="bg-amber-400 h-full rounded-full" style={{ width: '3%' }} />
                    </div>
                    <span className="w-8 text-right font-mono font-bold text-slate-400">3%</span>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="w-16 font-bold text-slate-600">&lt; 3.5 étoiles</span>
                    <div className="flex-1 bg-slate-100 h-2.5 rounded-full overflow-hidden">
                      <div className="bg-slate-300 h-full rounded-full" style={{ width: '0%' }} />
                    </div>
                    <span className="w-8 text-right font-mono font-bold text-slate-400">0%</span>
                  </div>
                </div>
              </div>
            </div>

            {/* List of customer comments */}
            <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs">
              <h3 className="font-extrabold text-slate-900 text-base mb-4 flex items-center justify-between">
                <span>Évaluations & Commentaires Récents ({reviews.length})</span>
                <span className="text-xs text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full font-bold">
                  ✓ Avis Clients Modérés & Vérifiés
                </span>
              </h3>

              <div className="space-y-4">
                {reviews.map((rev) => (
                  <div
                    key={rev.id}
                    className="p-4 rounded-2xl bg-slate-50/70 border border-slate-200 text-xs space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-full bg-amber-100 text-amber-700 font-bold flex items-center justify-center text-xs">
                          {rev.clientName.charAt(0)}
                        </div>
                        <div>
                          <div className="font-bold text-slate-900">{rev.clientName}</div>
                          <span className="text-[10px] text-slate-400">
                            {rev.clientCity || 'Dakar'} • Course #{rev.orderNumber}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-1 bg-amber-50 px-2.5 py-1 rounded-xl border border-amber-200">
                        <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                        <span className="font-black text-amber-700 font-mono">
                          {rev.rating.toFixed(1)} / 5
                        </span>
                      </div>
                    </div>

                    {rev.comment && (
                      <p className="text-slate-700 font-medium italic bg-white p-3 rounded-xl border border-slate-100">
                        « {rev.comment} »
                      </p>
                    )}

                    {rev.positiveTags && rev.positiveTags.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {rev.positiveTags.map((tag, tIdx) => (
                          <span
                            key={tIdx}
                            className="px-2 py-0.5 rounded-lg bg-slate-200/70 text-slate-700 text-[10px] font-bold"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 4: REWARDS & AUTOMATIC BADGES */}
        {/* ========================================================================= */}
        {activeTab === 'badges' && (
          <div className="space-y-6">
            <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs">
              <div className="mb-6">
                <h3 className="font-extrabold text-slate-900 text-lg">
                  Système de Badges & Récompenses BFLV
                </h3>
                <p className="text-xs text-slate-500">
                  Les badges sont automatiquement décernés par le système BFLV sur la base de vos performances réelles cumulées (et non sur une seule évaluation).
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {driverBadges.map((badge) => (
                  <div
                    key={badge.id}
                    className={`p-5 rounded-3xl border transition-all ${
                      badge.isUnlocked
                        ? 'bg-white border-purple-200 shadow-md ring-1 ring-purple-100'
                        : 'bg-slate-50 border-slate-200 opacity-60'
                    }`}
                  >
                    <div className="flex items-start gap-4">
                      <div
                        className={`w-14 h-14 rounded-2xl flex items-center justify-center text-2xl font-black shadow-md flex-shrink-0 bg-gradient-to-br ${badge.levelColor} text-white`}
                      >
                        {badge.icon}
                      </div>

                      <div className="flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <h4 className="font-extrabold text-sm text-slate-900">
                            {badge.title}
                          </h4>
                          {badge.isUnlocked ? (
                            <span className="text-[10px] font-black uppercase text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">
                              Débloqué ✓
                            </span>
                          ) : (
                            <span className="text-[10px] font-bold text-slate-400 bg-slate-200 px-2 py-0.5 rounded-full flex items-center gap-1">
                              <Lock className="w-2.5 h-2.5" /> Verrouillé
                            </span>
                          )}
                        </div>

                        <p className="text-xs text-slate-600 mt-1">
                          {badge.description}
                        </p>

                        <div className="mt-3 pt-2 border-t border-slate-100 flex items-center justify-between text-[11px]">
                          <span className="text-slate-400 font-medium">Critères requis :</span>
                          <span className="font-bold text-purple-700 font-mono">
                            {badge.criteria}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 5: PROFESSIONAL PROFILE & KYC DOCUMENTS */}
        {/* ========================================================================= */}
        {activeTab === 'profile' && (
          <div className="space-y-6">
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-xs">
              <h3 className="font-extrabold text-slate-900 text-lg mb-4">
                Dossier Professionnel & Certifications Officielles
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                  <span className="font-bold text-slate-400 uppercase text-[10px]">
                    Identité & Accréditation
                  </span>
                  <div className="flex justify-between">
                    <span className="text-slate-600">Nom complet :</span>
                    <strong className="text-slate-900">{driver.name}</strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600">Matricule officiel :</span>
                    <strong className="font-mono text-purple-700">{driver.badgeNumber || 'BFLV-DRV-SN-001'}</strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600">Téléphone de contact :</span>
                    <strong className="text-slate-900">{driver.phone}</strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600">Expérience :</span>
                    <strong className="text-slate-900">{driver.experienceYears || 4} ans de route</strong>
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                  <span className="font-bold text-slate-400 uppercase text-[10px]">
                    Véhicule & Homologation
                  </span>
                  <div className="flex justify-between">
                    <span className="text-slate-600">Type :</span>
                    <strong className="text-slate-900">{driver.vehicleType.toUpperCase()}</strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600">Immatriculation :</span>
                    <strong className="font-mono text-slate-900">{driver.vehicleNumber || 'DK-9842-AF'}</strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600">Zone d'intervention :</span>
                    <strong className="text-slate-900">{driver.city} ({driver.district || 'Région'})</strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600">Assurance Pro :</span>
                    <strong className="text-emerald-600">À jour (2026/2027)</strong>
                  </div>
                </div>
              </div>

              {/* Verified Documents */}
              <div className="mt-6 pt-6 border-t border-slate-100">
                <h4 className="font-bold text-slate-800 text-xs mb-3">
                  Pièces Justificatives Vérifiées par l'IA Anti-Fraude BFLV :
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center gap-2.5 text-xs text-emerald-950 font-bold">
                    <FileCheck className="w-5 h-5 text-emerald-600 flex-shrink-0" />
                    <span>Permis de Conduire Validé</span>
                  </div>

                  <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center gap-2.5 text-xs text-emerald-950 font-bold">
                    <ShieldCheck className="w-5 h-5 text-emerald-600 flex-shrink-0" />
                    <span>Carte Nationale d'Identité</span>
                  </div>

                  <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center gap-2.5 text-xs text-emerald-950 font-bold">
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />
                    <span>Casier Judiciaire Vierge</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 6: NOTIFICATIONS */}
        {/* ========================================================================= */}
        {activeTab === 'notifications' && (
          <div className="space-y-4">
            <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs">
              <h3 className="font-extrabold text-slate-900 text-base mb-4">
                Notifications Professionnelles du Livreur
              </h3>

              <div className="divide-y divide-slate-100 text-xs">
                {notifications.map((n) => (
                  <div key={n.id} className="py-3.5 flex items-start gap-3">
                    <div className="w-8 h-8 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center flex-shrink-0 mt-0.5">
                      <Bell className="w-4 h-4" />
                    </div>
                    <div className="flex-1">
                      <div className="font-bold text-slate-900">{n.title}</div>
                      <p className="text-slate-600 mt-0.5">{n.message}</p>
                      <span className="text-[10px] text-slate-400 mt-1 block">
                        {n.timestamp}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Wave Payout Modal */}
        {showPayoutModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in">
            <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
                <div className="flex items-center gap-2">
                  <span className="text-xl">🌊</span>
                  <h3 className="font-black text-slate-900 text-base">
                    Virement Immédiat vers Wave
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setShowPayoutModal(false)}
                  className="text-slate-400 hover:text-slate-600 text-lg font-bold cursor-pointer"
                >
                  ✕
                </button>
              </div>

              <form onSubmit={handleWavePayoutSubmit} className="space-y-4 text-xs">
                <div className="p-3 bg-emerald-50 rounded-2xl border border-emerald-200">
                  <span className="text-slate-500 block text-[11px]">Solde disponible :</span>
                  <span className="text-lg font-black text-emerald-700 font-mono">
                    {availableWaveBalance.toLocaleString()} {currencySymbol}
                  </span>
                </div>

                <div>
                  <label className="font-bold text-slate-700 mb-1 block">
                    Montant à virer ({currencySymbol}) :
                  </label>
                  <input
                    type="number"
                    value={payoutAmount}
                    onChange={(e) => setPayoutAmount(e.target.value)}
                    max={availableWaveBalance}
                    min={1000}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs font-bold text-slate-900 focus:bg-white focus:ring-2 focus:ring-emerald-500 outline-hidden font-mono"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 mb-1 block">
                    Numéro de Téléphone Wave du Livreur :
                  </label>
                  <input
                    type="tel"
                    value={payoutPhone}
                    onChange={(e) => setPayoutPhone(e.target.value)}
                    placeholder="+221 77 000 00 00"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs font-bold text-slate-900 focus:bg-white focus:ring-2 focus:ring-emerald-500 outline-hidden font-mono"
                  />
                </div>

                <p className="text-[10px] text-slate-400">
                  ⚡ Transfert instantané Wave sans frais de transaction pour les livreurs partenaires BFLV.
                </p>

                <button
                  type="submit"
                  className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold rounded-xl shadow-md transition-all cursor-pointer"
                >
                  Confirmer le Virement ({payoutAmount} {currencySymbol})
                </button>
              </form>
            </div>
          </div>
        )}

        {/* Voice Assistant Modal */}
        {showVoiceModal && (
          <VoiceAssistantModal onClose={() => setShowVoiceModal(false)} />
        )}

        {/* Multi-Drop Route Optimizer Modal */}
        <MultiDropRouteOptimizerModal
          isOpen={showMultiDropModal}
          onClose={() => setShowMultiDropModal(false)}
          driverOrders={orders}
        />

        {/* Security System Modal */}
        {showSecurityModal && (
          <SecuritySystemDashboardModal onClose={() => setShowSecurityModal(false)} />
        )}
      </div>
    </div>
  );
};
