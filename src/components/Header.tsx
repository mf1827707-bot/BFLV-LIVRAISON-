import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { BFLVLogo } from './BFLVLogo';
import { SecuritySystemDashboardModal } from './SecuritySystemDashboardModal';
import { PaymentSpaceModal } from './PaymentSpaceModal';
import { CountryItem } from '../types';
import {
  MapPin,
  Bell,
  ShoppingCart,
  User as UserIcon,
  Shield,
  ShieldCheck,
  Store,
  Bike,
  Bot,
  Sparkles,
  ChevronDown,
  LogOut,
  Globe,
  FileCheck2,
  Search,
  X,
  QrCode,
  Award,
  CreditCard,
  Navigation,
  Gift,
  Wallet,
  Crown,
  Mic,
  Plus,
  MessageSquare,
} from 'lucide-react';
import { NotificationModal } from './NotificationModal';
import { useI18n } from '../i18n/I18nContext';
import { getDefaultLanguageForCountry } from '../utils/countryLanguageMapping';

export const Header: React.FC = () => {
  const {
    currentScreen,
    navigateTo,
    currentUser,
    loginAsRole,
    logout,
    cart,
    unreadNotifsCount,
    selectedCountry,
    selectedCountryCode,
    setSelectedCountryCode,
    selectedCity,
    setSelectedCity,
    africanCountries,
    europeanCountries,
    wallet,
    bflvPlusSubscription,
  } = useApp();

  const {
    currentLanguage,
    setShowLanguageModal,
    setLanguage,
    t,
  } = useI18n();

  const [showRoleMenu, setShowRoleMenu] = useState(false);
  const [showNotifs, setShowNotifs] = useState(false);
  const [showCountryModal, setShowCountryModal] = useState(false);
  const [showSecurityModal, setShowSecurityModal] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [geoTab, setGeoTab] = useState<'europe' | 'afrique' | 'asie'>('europe');
  const [geoSearch, setGeoSearch] = useState('');

  const totalCartItems = cart.reduce((sum, item) => sum + item.quantity, 0);

  const asianHubs: CountryItem[] = [
    {
      code: 'JP',
      name: 'Japon (Japan)',
      continent: 'Asie',
      flag: '🇯🇵',
      capital: 'Tokyo',
      currency: 'Yen Japonais (JPY)',
      currencySymbol: '¥',
      phoneCode: '+81',
      supportedPaymentMethods: ['carte_bancaire', 'paypal', 'apple_pay', 'cash'],
      regions: [
        { id: 'jp_tok', name: 'Tokyo (Shinjuku / Shibuya / Ginza / Roppongi)', isPopular: true },
        { id: 'jp_osa', name: 'Osaka (Umeda / Namba / Dotonbori)', isPopular: true },
        { id: 'jp_kyo', name: 'Kyoto (Gion / Arashiyama / Kawaramachi)', isPopular: true },
        { id: 'jp_yok', name: 'Yokohama (Minato Mirai / Chinatown)' },
        { id: 'jp_nag', name: 'Nagoya (Sakae / Meieki)' },
      ],
    },
    {
      code: 'CN',
      name: 'Chine (China)',
      continent: 'Asie',
      flag: '🇨🇳',
      capital: 'Pékin (Beijing)',
      currency: 'Yuan Chinois (CNY)',
      currencySymbol: '¥',
      phoneCode: '+86',
      supportedPaymentMethods: ['carte_bancaire', 'apple_pay', 'cash'],
      regions: [
        { id: 'cn_sha', name: 'Shanghai (Pudong / Huangpu / Jing’an / Bund)', isPopular: true },
        { id: 'cn_bei', name: 'Pékin / Beijing (Chaoyang / Haidian / Sanlitun)', isPopular: true },
        { id: 'cn_she', name: 'Shenzhen (Nanshan / Futian / Luohu)', isPopular: true },
        { id: 'cn_gua', name: 'Guangzhou / Canton (Tianhe / Yuexiu)', isPopular: true },
      ],
    },
  ];

  const activeCountryList =
    geoTab === 'europe'
      ? europeanCountries
      : geoTab === 'afrique'
      ? africanCountries
      : asianHubs;

  const filteredCountries = activeCountryList.filter(
    (c) =>
      c.name.toLowerCase().includes(geoSearch.toLowerCase()) ||
      c.regions.some((r) => r.name.toLowerCase().includes(geoSearch.toLowerCase()))
  );

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-xs">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-2">
        {/* Left: Brand Logo */}
        <div
          onClick={() => {
            if (currentUser?.role === 'entreprise') navigateTo('enterprise_space');
            else if (currentUser?.role === 'livreur') navigateTo('driver_space');
            else if (currentUser?.role === 'admin') navigateTo('admin_space');
            else navigateTo('home');
          }}
          className="cursor-pointer flex-shrink-0 transition-transform active:scale-95"
        >
          <BFLVLogo size="md" />
        </div>

        {/* Center: Country & Region Picker + International Language Picker */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          {/* Country Selector */}
          <div className="relative">
            <button
              onClick={() => setShowCountryModal(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200/80 rounded-full border border-slate-200 transition-colors cursor-pointer"
              title="Sélectionner le Pays & Zone de livraison"
            >
              <span className="text-base leading-none">{selectedCountry?.flag || '🇪🇺'}</span>
              <span className="hidden sm:inline">
                <strong className="text-slate-900">{selectedCountry?.name || 'France'}</strong> (
                <span className="text-orange-600 font-bold">{selectedCountry?.currencySymbol || '€'}</span>)
              </span>
              <ChevronDown className="w-3 h-3 text-slate-400" />
            </button>
          </div>

          {/* Language Selector Trigger */}
          <div className="relative">
            <button
              onClick={() => setShowLanguageModal(true)}
              className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 text-xs font-bold text-slate-800 bg-orange-50/80 hover:bg-orange-100/80 rounded-full border border-orange-200/90 transition-all cursor-pointer shadow-xs active:scale-95"
              title="Langue de l'application (Toutes langues d'Afrique & d'Europe)"
            >
              <Globe className="w-3.5 h-3.5 text-orange-600" />
              <span className="text-base leading-none">{currentLanguage.flag}</span>
              <span className="hidden md:inline font-extrabold text-orange-950">
                {currentLanguage.nativeName}
              </span>
              <ChevronDown className="w-3 h-3 text-orange-400" />
            </button>
          </div>
        </div>

        {/* Right: Actions */}
        <div className="flex items-center gap-1.5 sm:gap-2.5">
          {/* Portefeuille BFLV Quick Trigger */}
          <button
            onClick={() => navigateTo('wallet')}
            title="Accéder au Portefeuille Numérique BFLV"
            className={`hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-black transition-all cursor-pointer ${
              currentScreen === 'wallet'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'bg-emerald-50 text-emerald-900 border border-emerald-300 hover:bg-emerald-100'
            }`}
          >
            <Wallet className="w-3.5 h-3.5 text-emerald-600" />
            <span className="font-extrabold font-mono">
              {wallet.balance.toLocaleString()} {wallet.currency}
            </span>
          </button>

          {/* Loyalty Program Trigger */}
          <button
            onClick={() => navigateTo('loyalty')}
            title="Programme de Fidélité BFLV"
            className={`hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-black transition-all cursor-pointer ${
              currentScreen === 'loyalty'
                ? 'bg-amber-600 text-white shadow-xs'
                : 'bg-amber-50 text-amber-900 border border-amber-300 hover:bg-amber-100'
            }`}
          >
            <Gift className="w-3.5 h-3.5 text-amber-600" />
            <span>Fidélité</span>
          </button>

          {/* BFLV Événementiel Quick Access Button */}
          <button
            onClick={() => navigateTo(currentScreen === 'bflv_event' ? 'home' : 'bflv_event')}
            title="BFLV Événementiel (Mariages, Réceptions, Conférences, Buffets & Location)"
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-black transition-all cursor-pointer shadow-xs ${
              currentScreen === 'bflv_event'
                ? 'bg-gradient-to-r from-orange-600 via-amber-600 to-yellow-500 text-white ring-2 ring-orange-300'
                : 'bg-gradient-to-r from-orange-50 to-amber-50 text-orange-950 border border-orange-300 hover:bg-orange-100'
            }`}
          >
            <Crown className={`w-3.5 h-3.5 ${currentScreen === 'bflv_event' ? 'text-yellow-300' : 'text-orange-600'}`} />
            <span className="font-extrabold tracking-tight">BFLV Événementiel</span>
            <span className="hidden sm:inline-block text-[9px] px-1.5 py-0.2 rounded-full bg-orange-600 text-white font-black uppercase">
              Premium
            </span>
          </button>

          {/* Enterprise Dashboard Quick Access Button */}
          <button
            onClick={() => {
              loginAsRole('entreprise');
              navigateTo('enterprise_space');
            }}
            title="Accéder au Tableau de bord Entreprise & Vendeur"
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-black transition-all cursor-pointer ${
              currentScreen === 'enterprise_space'
                ? 'bg-gradient-to-r from-orange-600 to-amber-600 text-white shadow-xs'
                : 'bg-amber-50 text-amber-950 border border-amber-300 hover:bg-amber-100'
            }`}
          >
            <Store className="w-3.5 h-3.5 text-amber-600" />
            <span className="hidden sm:inline">Tableau Entreprise</span>
            <span className="sm:hidden">Entreprise</span>
          </button>

          {/* Driver Dashboard Quick Access Button */}
          <button
            onClick={() => {
              loginAsRole('livreur');
              navigateTo('driver_space');
            }}
            title="Accéder au Tableau de bord du Livreur"
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-black transition-all cursor-pointer ${
              currentScreen === 'driver_space'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'bg-emerald-50 text-emerald-900 border border-emerald-300 hover:bg-emerald-100'
            }`}
          >
            <Bike className="w-3.5 h-3.5 text-emerald-600" />
            <span className="hidden sm:inline">Tableau Livreur</span>
            <span className="sm:hidden">Livreur</span>
          </button>

          {/* Driver Marketplace Quick Trigger */}
          <button
            onClick={() => navigateTo('driver_marketplace')}
            title="Espace Vente & Recrutement de Livreurs BFLV (5 300 F)"
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-black transition-all cursor-pointer ${
              currentScreen === 'driver_marketplace' || currentScreen === 'driver_recruitment_card'
                ? 'bg-orange-600 text-white shadow-xs'
                : 'bg-amber-50 text-amber-950 border border-amber-300 hover:bg-amber-100'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-orange-600" />
            <span className="hidden sm:inline">Vente Livreurs (5300 F)</span>
            <span className="sm:hidden">Livreurs 5300 F</span>
          </button>

          {/* Security Center Quick Trigger (Visible on Mobile & Desktop) */}
          <button
            onClick={() => setShowSecurityModal(true)}
            title="Système de Sécurité BFLV Shield"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-black bg-emerald-50 text-emerald-800 border border-emerald-300 hover:bg-emerald-100 transition-all cursor-pointer shadow-2xs"
          >
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            <span>Sécurité 100%</span>
          </button>

          {/* Sponsor & Influencer Space Quick Trigger */}
          <button
            onClick={() => navigateTo('sponsor_hub')}
            title="Espace Sponsor & QR Codes -10%"
            className={`hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-black transition-all cursor-pointer ${
              currentScreen === 'sponsor_hub'
                ? 'bg-orange-600 text-white shadow-xs'
                : 'bg-orange-50 text-orange-800 border border-orange-200 hover:bg-orange-100'
            }`}
          >
            <QrCode className="w-3.5 h-3.5 text-orange-600" />
            <span>Sponsor & QR -10%</span>
          </button>

          {/* AI Enterprise Licensing Trigger */}
          <button
            onClick={() => navigateTo('enterprise_license_onboarding')}
            title="Intégration d'Entreprise & Licence IA"
            className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-black bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white shadow-xs transition-all cursor-pointer"
          >
            <FileCheck2 className="w-3.5 h-3.5" />
            <span>Licence Entreprise IA</span>
            <Sparkles className="w-3 h-3 text-amber-200 animate-pulse" />
          </button>

          {/* Voice & AI Assistant Trigger */}
          <button
            onClick={() => navigateTo('ai_assistant')}
            title="Assistant Vocal & Commande Intelligente BFLV"
            className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-full text-xs font-black transition-all cursor-pointer ${
              currentScreen === 'ai_assistant'
                ? 'bg-gradient-to-r from-orange-600 to-amber-600 text-white shadow-xs'
                : 'bg-gradient-to-r from-amber-50 to-orange-50 text-orange-950 hover:bg-orange-100 border border-orange-200 shadow-xs'
            }`}
          >
            <div className="relative">
              <Mic className="w-3.5 h-3.5 text-orange-600" />
              <span className="absolute -top-0.5 -right-0.5 w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
            </div>
            <span className="hidden sm:inline font-bold">Commande Vocale & IA</span>
          </button>

          {/* Notifications Trigger */}
          <div className="relative">
            <button
              onClick={() => setShowNotifs(!showNotifs)}
              className="relative p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-full transition-colors cursor-pointer"
              title="Notifications"
            >
              <Bell className="w-5 h-5" />
              {unreadNotifsCount > 0 && (
                <span className="absolute top-1 right-1 w-4 h-4 bg-orange-600 text-white text-[10px] font-black rounded-full flex items-center justify-center animate-pulse">
                  {unreadNotifsCount}
                </span>
              )}
            </button>

            {showNotifs && <NotificationModal onClose={() => setShowNotifs(false)} />}
          </div>

          {/* BFLV Discussion Button */}
          <button
            onClick={() => navigateTo('bflv_discussion')}
            className={`relative p-2 text-slate-700 hover:text-slate-900 hover:bg-orange-50 rounded-full transition-all cursor-pointer border border-slate-200/90 shadow-2xs ${
              currentScreen === 'bflv_discussion' ? 'bg-orange-100 text-orange-600 border-orange-300' : 'bg-white'
            }`}
            title="BFLV Discussion & Négociation"
          >
            <MessageSquare className="w-5 h-5 text-orange-600" />
          </button>

          {/* Cart Button (for Clients) */}
          <button
            onClick={() => navigateTo('cart')}
            className={`relative p-2 text-slate-700 hover:text-slate-900 hover:bg-orange-50 rounded-full transition-all cursor-pointer border border-slate-200/90 shadow-2xs ${
              currentScreen === 'cart' ? 'bg-orange-100 text-orange-600 border-orange-300' : 'bg-white'
            }`}
            title="Mon Panier BFLV"
          >
            <ShoppingCart className="w-5 h-5 text-slate-800" />
            {totalCartItems > 0 && (
              <span className="absolute -top-1 -right-1 min-w-5 h-5 px-1 bg-orange-600 text-white text-[10px] font-black rounded-full flex items-center justify-center shadow-md animate-bounce">
                {totalCartItems}
              </span>
            )}
          </button>

          {/* User Profile & Role Switcher */}
          <div className="relative">
            <button
              onClick={() => setShowRoleMenu(!showRoleMenu)}
              className="flex items-center gap-1.5 p-1.5 rounded-full hover:bg-slate-100 transition-colors border border-slate-200 cursor-pointer"
            >
              <div className="w-7 h-7 rounded-full bg-slate-900 text-white text-xs font-bold flex items-center justify-center">
                {currentUser?.name ? currentUser.name.charAt(0).toUpperCase() : 'U'}
              </div>
              <ChevronDown className="w-3.5 h-3.5 text-slate-500 hidden sm:block" />
            </button>

            {showRoleMenu && (
              <div className="absolute right-0 mt-2 w-64 bg-white rounded-2xl shadow-xl border border-slate-200 py-2 z-50 text-xs animate-in fade-in zoom-in-95">
                <div className="px-4 py-2 border-b border-slate-100">
                  <p className="font-bold text-slate-900">{currentUser?.name || 'Utilisateur BFLV'}</p>
                  <p className="text-slate-500 text-[11px] truncate">{currentUser?.email}</p>
                  <span className="inline-block mt-1 px-2 py-0.5 rounded-full bg-orange-100 text-orange-700 font-extrabold text-[10px] uppercase">
                    Rôle : {currentUser?.role}
                  </span>
                </div>

                {/* Role Switchers */}
                <div className="py-1.5 border-b border-slate-100">
                  <div className="px-4 py-1 text-[10px] uppercase tracking-wider text-slate-400 font-bold">
                    Espaces BFLV
                  </div>
                  <button
                    onClick={() => {
                      loginAsRole('client');
                      setShowRoleMenu(false);
                    }}
                    className="w-full px-4 py-1.5 text-xs text-left flex items-center gap-2 hover:bg-orange-50 hover:text-orange-600 font-medium text-slate-700 cursor-pointer"
                  >
                    <UserIcon className="w-3.5 h-3.5 text-orange-600" />
                    <span>🛍️ Espace Client</span>
                  </button>
                  <button
                    onClick={() => {
                      loginAsRole('entreprise');
                      setShowRoleMenu(false);
                    }}
                    className="w-full px-4 py-1.5 text-xs text-left flex items-center gap-2 hover:bg-orange-50 hover:text-orange-600 font-medium text-slate-700 cursor-pointer"
                  >
                    <Store className="w-3.5 h-3.5 text-amber-600" />
                    <span>🏬 [ TBL de bord entreprise ]</span>
                  </button>
                  <button
                    onClick={() => {
                      navigateTo('enterprise_license_onboarding');
                      setShowRoleMenu(false);
                    }}
                    className="w-full px-4 py-1.5 text-xs text-left flex items-center gap-2 hover:bg-amber-50 hover:text-amber-700 font-bold text-amber-800 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5 text-amber-600" />
                    <span>🏬 Créer Boutique & Cages de vente</span>
                  </button>
                  <button
                    onClick={() => {
                      loginAsRole('livreur');
                      setShowRoleMenu(false);
                    }}
                    className="w-full px-4 py-1.5 text-xs text-left flex items-center gap-2 hover:bg-orange-50 hover:text-orange-600 font-medium text-slate-700 cursor-pointer"
                  >
                    <Bike className="w-3.5 h-3.5 text-emerald-600" />
                    <span>🛵 Espace Livreur Express</span>
                  </button>
                  <button
                    onClick={() => {
                      navigateTo('driver_marketplace');
                      setShowRoleMenu(false);
                    }}
                    className="w-full px-4 py-1.5 text-xs text-left flex items-center gap-2 hover:bg-emerald-50 hover:text-emerald-700 font-bold text-emerald-800 cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                    <span>🛵 Ventes & Recrutement Livreurs (5300 F)</span>
                  </button>
                  <button
                    onClick={() => {
                      navigateTo('register');
                      setShowRoleMenu(false);
                    }}
                    className="w-full px-4 py-1.5 text-xs text-left flex items-center gap-2 hover:bg-teal-50 hover:text-teal-700 font-bold text-teal-800 cursor-pointer"
                  >
                    <ShieldCheck className="w-3.5 h-3.5 text-teal-600" />
                    <span>🤖 Inscription Livreur (Agrément IA)</span>
                  </button>
                  <button
                    onClick={() => {
                      loginAsRole('admin');
                      setShowRoleMenu(false);
                    }}
                    className="w-full px-4 py-1.5 text-xs text-left flex items-center gap-2 hover:bg-orange-50 hover:text-orange-600 font-medium text-slate-700 cursor-pointer"
                  >
                    <Shield className="w-3.5 h-3.5 text-purple-600" />
                    <span>🛡️ Administration & Sécurité</span>
                  </button>
                  <button
                    onClick={() => {
                      navigateTo('sponsor_hub');
                      setShowRoleMenu(false);
                    }}
                    className="w-full px-4 py-1.5 text-xs text-left flex items-center gap-2 hover:bg-orange-50 hover:text-orange-600 font-medium text-slate-700 cursor-pointer"
                  >
                    <QrCode className="w-3.5 h-3.5 text-orange-600" />
                    <span>🌟 Espace Sponsor & Influenceurs</span>
                  </button>
                  <button
                    onClick={() => {
                      navigateTo('bflv_event');
                      setShowRoleMenu(false);
                    }}
                    className="w-full px-4 py-1.5 text-xs text-left flex items-center gap-2 hover:bg-amber-50 hover:text-amber-800 font-bold text-amber-900 cursor-pointer"
                  >
                    <Crown className="w-3.5 h-3.5 text-amber-600" />
                    <span>👑 Univers 2 : BFLV Événementiel (Traiteurs, Déco & Location)</span>
                  </button>
                </div>

                {/* Profile & Navigation */}
                <div className="py-1.5 border-b border-slate-100">
                  <button
                    onClick={() => {
                      navigateTo('wallet');
                      setShowRoleMenu(false);
                    }}
                    className="w-full px-4 py-1.5 text-xs text-left flex items-center gap-2 hover:bg-emerald-50 text-emerald-800 font-bold cursor-pointer"
                  >
                    <Wallet className="w-3.5 h-3.5 text-emerald-600" />
                    <span>💳 Portefeuille BFLV ({wallet.balance.toLocaleString()} {wallet.currency})</span>
                  </button>

                  <button
                    onClick={() => {
                      navigateTo('loyalty');
                      setShowRoleMenu(false);
                    }}
                    className="w-full px-4 py-1.5 text-xs text-left flex items-center gap-2 hover:bg-amber-50 text-amber-800 font-bold cursor-pointer"
                  >
                    <Gift className="w-3.5 h-3.5 text-amber-600" />
                    <span>🎁 Programme de Fidélité</span>
                  </button>

                  {/* BFLV Plus VIP (Visible si activé ou accessible admin) */}
                  <button
                    onClick={() => {
                      navigateTo('bflv_plus');
                      setShowRoleMenu(false);
                    }}
                    className="w-full px-4 py-1.5 text-xs text-left flex items-center justify-between hover:bg-amber-50 text-amber-900 font-bold cursor-pointer"
                  >
                    <div className="flex items-center gap-2">
                      <Crown className="w-3.5 h-3.5 text-amber-500" />
                      <span>👑 BFLV Plus (VIP Pass)</span>
                    </div>
                    <span className={`text-[9px] px-1.5 py-0.5 rounded font-bold ${
                      bflvPlusSubscription.isFeatureEnabled
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-slate-200 text-slate-600'
                    }`}>
                      {bflvPlusSubscription.isFeatureEnabled ? 'Activé' : 'Bouton Actif'}
                    </span>
                  </button>

                  <button
                    onClick={() => {
                      navigateTo('logistics_network');
                      setShowRoleMenu(false);
                    }}
                    className="w-full px-4 py-1.5 text-xs text-left flex items-center gap-2 hover:bg-blue-50 text-blue-800 font-bold cursor-pointer"
                  >
                    <Globe className="w-3.5 h-3.5 text-blue-600" />
                    <span>🌍 Hubs Logistiques & Fret B2B</span>
                  </button>
                </div>

                {/* Profile & Navigation */}
                <div className="py-1.5">
                  <button
                    onClick={() => {
                      setShowSecurityModal(true);
                      setShowRoleMenu(false);
                    }}
                    className="w-full px-4 py-1.5 text-xs text-left flex items-center gap-2 hover:bg-emerald-50 text-emerald-800 font-medium cursor-pointer"
                  >
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Système de Sécurité BFLV</span>
                  </button>
                  <button
                    onClick={() => {
                      navigateTo('profile');
                      setShowRoleMenu(false);
                    }}
                    className="w-full px-4 py-1.5 text-xs text-left flex items-center gap-2 hover:bg-slate-50 font-medium text-slate-700 cursor-pointer"
                  >
                    <UserIcon className="w-3.5 h-3.5 text-slate-400" />
                    <span>Mon Profil & Adresses</span>
                  </button>
                  <button
                    onClick={() => {
                      logout();
                      setShowRoleMenu(false);
                    }}
                    className="w-full px-4 py-1.5 text-xs text-left flex items-center gap-2 hover:bg-red-50 text-red-600 font-medium cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5 text-red-500" />
                    <span>Déconnexion</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* TOP SPACES NAVIGATION BAR (Espaces BFLV demandés) */}
      <div className="bg-slate-900 text-white border-t border-slate-800/80 overflow-x-auto scrollbar-none py-1.5 px-2 sm:px-4">
        <div className="max-w-7xl mx-auto flex items-center gap-1.5 sm:gap-2 min-w-max">
          {/* DUAL UNIVERSES SWITCHER */}
          <div className="flex items-center gap-1 bg-slate-800/90 p-0.5 rounded-xl border border-slate-700/80 mr-1.5 shadow-xs">
            <button
              type="button"
              onClick={() => navigateTo('home')}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-black transition-all cursor-pointer ${
                currentScreen !== 'bflv_event'
                  ? 'bg-orange-600 text-white shadow-xs'
                  : 'text-slate-300 hover:text-white hover:bg-slate-700/50'
              }`}
            >
              <span>🛒 Univers 1 : Quotidien</span>
            </button>
            <button
              type="button"
              onClick={() => navigateTo('bflv_event')}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-black transition-all cursor-pointer ${
                currentScreen === 'bflv_event'
                  ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-xs ring-1 ring-amber-300'
                  : 'text-amber-300 hover:text-white hover:bg-amber-500/20'
              }`}
            >
              <Crown className="w-3 h-3 text-amber-300" />
              <span>👑 Univers 2 : Événementiel</span>
              <span className="text-[9px] px-1 py-0.2 rounded bg-amber-400 text-slate-950 font-black">
                PRO
              </span>
            </button>
          </div>

          <span className="text-[10px] uppercase font-black tracking-wider text-orange-400 pl-1 pr-1 hidden lg:inline-flex items-center gap-1">
            <Sparkles className="w-3 h-3 text-amber-300" />
            Espaces :
          </span>

          {/* Portefeuille BFLV */}
          <button
            type="button"
            onClick={() => navigateTo('wallet')}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-black transition-all cursor-pointer ${
              currentScreen === 'wallet'
                ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-xs'
                : 'bg-emerald-950/80 text-emerald-300 hover:bg-emerald-800 hover:text-white border border-emerald-700/80'
            }`}
          >
            <Wallet className="w-3.5 h-3.5 text-emerald-400" />
            <span>[ Portefeuille BFLV ]</span>
            <span className="text-[9px] bg-emerald-500/20 text-emerald-300 px-1.5 py-0.2 rounded-md font-bold">
              {wallet.balance.toLocaleString()} {wallet.currency}
            </span>
          </button>

          {/* Fidélité */}
          <button
            type="button"
            onClick={() => navigateTo('loyalty')}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-black transition-all cursor-pointer ${
              currentScreen === 'loyalty'
                ? 'bg-amber-600 text-white shadow-xs'
                : 'bg-slate-800/90 text-slate-200 hover:bg-slate-700 hover:text-white border border-slate-700/80'
            }`}
          >
            <Gift className="w-3.5 h-3.5 text-amber-400" />
            <span>[ Fidélité ]</span>
          </button>

          {/* Hubs Logistiques B2B */}
          <button
            type="button"
            onClick={() => navigateTo('logistics_network')}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-black transition-all cursor-pointer ${
              currentScreen === 'logistics_network'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'bg-slate-800/90 text-slate-200 hover:bg-slate-700 hover:text-white border border-slate-700/80'
            }`}
          >
            <Globe className="w-3.5 h-3.5 text-blue-400" />
            <span>[ Réseau Logistique B2B ]</span>
          </button>

          {/* BFLV Plus VIP (Apparaît dans la barre principale dès qu'il est activé) */}
          {bflvPlusSubscription.isFeatureEnabled && (
            <button
              type="button"
              onClick={() => navigateTo('bflv_plus')}
              className={`flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-black transition-all cursor-pointer ${
                currentScreen === 'bflv_plus'
                  ? 'bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-950 shadow-xs'
                  : 'bg-amber-950/80 text-amber-300 hover:bg-amber-700 hover:text-white border border-amber-600/80'
              }`}
            >
              <Crown className="w-3.5 h-3.5 text-amber-400" />
              <span>[ BFLV Plus VIP ]</span>
              <span className="text-[9px] bg-amber-400/20 text-amber-300 px-1.5 py-0.2 rounded-md font-bold">
                Livraison 0 F
              </span>
            </button>
          )}

          {/* 1. TBL de bord entreprise */}
          <button
            type="button"
            onClick={() => {
              loginAsRole('entreprise');
              navigateTo('enterprise_space');
            }}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-black transition-all cursor-pointer ${
              currentScreen === 'enterprise_space'
                ? 'bg-gradient-to-r from-orange-600 to-amber-600 text-white shadow-xs'
                : 'bg-slate-800/90 text-slate-200 hover:bg-slate-700 hover:text-white border border-slate-700/80'
            }`}
          >
            <Store className="w-3.5 h-3.5 text-amber-400" />
            <span>[ TBL de bord entreprise ]</span>
          </button>

          {/* 1b. Créer Boutique & + de Cages */}
          <button
            type="button"
            onClick={() => navigateTo('enterprise_license_onboarding')}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-black transition-all cursor-pointer ${
              currentScreen === 'enterprise_license_onboarding'
                ? 'bg-amber-600 text-white shadow-xs'
                : 'bg-amber-950/70 text-amber-300 hover:bg-amber-700 hover:text-white border border-amber-600/70'
            }`}
          >
            <Plus className="w-3.5 h-3.5 text-amber-400" />
            <span>[ + Cages & Boutique ]</span>
          </button>

          {/* 2. Espace Livreur (Tableau de bord Livreur) */}
          <button
            type="button"
            onClick={() => {
              loginAsRole('livreur');
              navigateTo('driver_space');
            }}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-black transition-all cursor-pointer ${
              currentScreen === 'driver_space'
                ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-xs'
                : 'bg-emerald-950/80 text-emerald-300 hover:bg-emerald-700 hover:text-white border border-emerald-700/80'
            }`}
          >
            <Bike className="w-3.5 h-3.5 text-emerald-400" />
            <span>[ Espace Livreur ]</span>
            <span className="text-[9px] bg-emerald-500/20 text-emerald-300 px-1.5 py-0.2 rounded-md font-bold">
              Tableau de Bord
            </span>
          </button>

          {/* 2b. Vente Livreurs & Recrutement (5300 F) */}
          <button
            type="button"
            onClick={() => navigateTo('driver_marketplace')}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-black transition-all cursor-pointer ${
              currentScreen === 'driver_marketplace' || currentScreen === 'driver_recruitment_card'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'bg-emerald-950/70 text-emerald-300 hover:bg-emerald-700 hover:text-white border border-emerald-600/70'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
            <span>[ Vente Livreurs 5300 F ]</span>
          </button>

          {/* 3. Espace Client */}
          <button
            type="button"
            onClick={() => {
              loginAsRole('client');
              navigateTo('home');
            }}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-black transition-all cursor-pointer ${
              currentScreen === 'home' && currentUser?.role === 'client'
                ? 'bg-gradient-to-r from-orange-600 to-amber-600 text-white shadow-xs'
                : 'bg-slate-800/90 text-slate-200 hover:bg-slate-700 hover:text-white border border-slate-700/80'
            }`}
          >
            <UserIcon className="w-3.5 h-3.5 text-orange-400" />
            <span>[ Espace Client ]</span>
          </button>

          {/* 3. Espace de Paiement */}
          <button
            type="button"
            onClick={() => setShowPaymentModal(true)}
            className="flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-black bg-slate-800/90 text-slate-200 hover:bg-emerald-600 hover:text-white border border-slate-700/80 transition-all cursor-pointer"
          >
            <CreditCard className="w-3.5 h-3.5 text-emerald-400" />
            <span>[ Espace de Paiement ]</span>
            <span className="text-[9px] bg-emerald-500/20 text-emerald-300 px-1.5 py-0.2 rounded-md font-bold">
              0% Wave / OM
            </span>
          </button>

          {/* 4. Espace Système SCT */}
          <button
            type="button"
            onClick={() => setShowSecurityModal(true)}
            className="flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-black bg-slate-800/90 text-slate-200 hover:bg-emerald-600 hover:text-white border border-slate-700/80 transition-all cursor-pointer"
          >
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span>[ Espace Système SCT ]</span>
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          </button>

          {/* 5. Espace Localisation de CMD */}
          <button
            type="button"
            onClick={() => navigateTo('order_tracking')}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-black transition-all cursor-pointer ${
              currentScreen === 'order_tracking'
                ? 'bg-gradient-to-r from-orange-600 to-amber-600 text-white shadow-xs'
                : 'bg-slate-800/90 text-slate-200 hover:bg-slate-700 hover:text-white border border-slate-700/80'
            }`}
          >
            <Navigation className="w-3.5 h-3.5 text-amber-400" />
            <span>[ Espace Localisation de CMD ]</span>
            <span className="text-[9px] bg-amber-500/20 text-amber-300 px-1.5 py-0.2 rounded-md font-bold">
              GPS Direct
            </span>
          </button>

          {/* 6. Espace Sponsor */}
          <button
            type="button"
            onClick={() => navigateTo('sponsor_hub')}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-black transition-all cursor-pointer ${
              currentScreen === 'sponsor_hub'
                ? 'bg-gradient-to-r from-orange-600 to-amber-600 text-white shadow-xs'
                : 'bg-slate-800/90 text-slate-200 hover:bg-slate-700 hover:text-white border border-slate-700/80'
            }`}
          >
            <Gift className="w-3.5 h-3.5 text-orange-400" />
            <span>[ Espace Sponsor ]</span>
            <span className="text-[9px] bg-orange-500/20 text-orange-300 px-1.5 py-0.2 rounded-md font-bold">
              -10% QR
            </span>
          </button>
        </div>
      </div>

      {/* Global Country & Region Picker Modal */}
      {showCountryModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 shadow-2xl border border-slate-200 max-h-[85vh] flex flex-col space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <Globe className="w-5 h-5 text-orange-600" />
                <h3 className="text-base font-black text-slate-900">
                  Sélectionnez votre Pays & Région de Livraison
                </h3>
              </div>
              <button
                onClick={() => setShowCountryModal(false)}
                className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-full cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* 3 Continent Tabs */}
            <div className="grid grid-cols-3 gap-2 p-1 bg-slate-100 rounded-2xl">
              <button
                onClick={() => setGeoTab('europe')}
                className={`py-2 text-xs font-extrabold rounded-xl transition-all cursor-pointer ${
                  geoTab === 'europe'
                    ? 'bg-white text-orange-700 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                🇪🇺 Europe ({europeanCountries.length} Pays)
              </button>

              <button
                onClick={() => setGeoTab('afrique')}
                className={`py-2 text-xs font-extrabold rounded-xl transition-all cursor-pointer ${
                  geoTab === 'afrique'
                    ? 'bg-white text-orange-700 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                🌍 Afrique ({africanCountries.length} Pays)
              </button>

              <button
                onClick={() => setGeoTab('asie')}
                className={`py-2 text-xs font-extrabold rounded-xl transition-all cursor-pointer ${
                  geoTab === 'asie'
                    ? 'bg-white text-orange-700 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                🇯🇵 🇨🇳 Asie & Hubs
              </button>
            </div>

            {/* Search Input */}
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                type="text"
                placeholder="Rechercher un pays, une capitale ou une région (ex: Paris, Bruxelles, Madrid, Dakar, Tokyo...)"
                value={geoSearch}
                onChange={(e) => setGeoSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-2xl text-xs text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-orange-500 focus:bg-white"
              />
            </div>

            {/* Countries & Regions List */}
            <div className="flex-1 overflow-y-auto space-y-3 pr-1">
              {filteredCountries.map((c) => {
                const isSelected = selectedCountryCode === c.code;
                return (
                  <div
                    key={c.code}
                    className={`p-3.5 rounded-2xl border transition-all ${
                      isSelected
                        ? 'border-orange-500 bg-orange-50/40 ring-2 ring-orange-500/20'
                        : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <button
                        onClick={() => {
                          setSelectedCountryCode(c.code);
                          setSelectedCity(`${c.capital} (Capitale)`);
                          const lang = getDefaultLanguageForCountry(c.code);
                          setLanguage(lang, { skipConfirmation: true });
                          setShowCountryModal(false);
                        }}
                        className="flex items-center gap-2 text-left cursor-pointer"
                      >
                        <span className="text-xl">{c.flag}</span>
                        <div>
                          <h4 className="text-xs font-black text-slate-900 hover:text-orange-600">
                            {c.name}
                          </h4>
                          <span className="text-[10px] text-slate-500">
                            Capitale : {c.capital} • Devise : <strong>{c.currencySymbol}</strong>
                          </span>
                        </div>
                      </button>

                      <button
                        onClick={() => {
                          setSelectedCountryCode(c.code);
                          setSelectedCity(`${c.capital} (Capitale)`);
                          const lang = getDefaultLanguageForCountry(c.code);
                          setLanguage(lang, { skipConfirmation: true });
                          setShowCountryModal(false);
                        }}
                        className={`text-[11px] font-bold px-3 py-1 rounded-xl transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-orange-600 text-white'
                            : 'bg-slate-200 text-slate-700 hover:bg-orange-600 hover:text-white'
                        }`}
                      >
                        {isSelected ? 'Sélectionné' : 'Choisir ce pays'}
                      </button>
                    </div>

                    {/* Regions chips */}
                    <div className="flex flex-wrap gap-1.5 pt-1.5 border-t border-slate-100">
                      <span className="text-[10px] font-bold text-slate-400 self-center">
                        Régions :
                      </span>
                      {c.regions.slice(0, 10).map((r) => (
                        <button
                          key={r.name}
                          onClick={() => {
                            setSelectedCountryCode(c.code);
                            setSelectedCity(r.name);
                            const lang = getDefaultLanguageForCountry(c.code);
                            setLanguage(lang, { skipConfirmation: true });
                            setShowCountryModal(false);
                          }}
                          className={`text-[10px] px-2 py-0.5 rounded-lg border transition-all cursor-pointer ${
                            selectedCity === r.name && isSelected
                              ? 'bg-orange-600 text-white border-orange-600 font-bold'
                              : 'bg-white text-slate-600 border-slate-200 hover:border-orange-300'
                          }`}
                        >
                          {r.name}
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Security Modal */}
      {showSecurityModal && (
        <SecuritySystemDashboardModal onClose={() => setShowSecurityModal(false)} />
      )}

      {/* Payment Space Modal */}
      {showPaymentModal && (
        <PaymentSpaceModal onClose={() => setShowPaymentModal(false)} />
      )}
    </header>
  );
};
