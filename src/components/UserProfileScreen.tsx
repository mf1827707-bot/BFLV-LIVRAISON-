import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { useI18n } from '../i18n/I18nContext';
import { Order } from '../types';
import { OrderHistorySection } from './profile/OrderHistorySection';
import { InvoiceAndDeliveryReceiptModal } from './InvoiceAndDeliveryReceiptModal';
import { DriverRatingModal } from './DriverRatingModal';
import {
  User as UserIcon,
  Camera,
  Mail,
  Phone,
  MapPin,
  Package,
  LogOut,
  ShieldCheck,
  CheckCircle2,
  Sparkles,
  Save,
  Upload,
  Globe,
  Settings,
  ChevronRight,
  Receipt,
  RotateCcw,
} from 'lucide-react';

export const UserProfileScreen: React.FC = () => {
  const {
    currentUser,
    setCurrentUser,
    orders,
    navigateTo,
    setSelectedOrderId,
    showToast,
    loginAsRole,
  } = useApp();

  const {
    currentLanguage,
    setShowLanguageModal,
    t,
    formatDate,
  } = useI18n();

  // Active top tab in profile: 'orders' (default) | 'profile' | 'settings'
  const [activeTab, setActiveTab] = useState<'orders' | 'profile' | 'settings'>('orders');

  // Modals state for Invoices and Driver Rating
  const [selectedInvoiceOrder, setSelectedInvoiceOrder] = useState<Order | null>(null);
  const [isInvoiceModalOpen, setIsInvoiceModalOpen] = useState(false);
  const [invoiceInitialTab, setInvoiceInitialTab] = useState<'invoice' | 'receipt'>('invoice');

  const [selectedRatingOrder, setSelectedRatingOrder] = useState<Order | null>(null);
  const [isRatingModalOpen, setIsRatingModalOpen] = useState(false);

  // Local state for authentic client-provided profile information
  const [name, setName] = useState(currentUser?.name || '');
  const [email, setEmail] = useState(currentUser?.email || '');
  const [phone, setPhone] = useState(currentUser?.phone || '');
  const [city, setCity] = useState(currentUser?.city || 'Dakar');
  const [district, setDistrict] = useState(currentUser?.district || 'Plateau');
  const [avatarUrl, setAvatarUrl] = useState<string>(currentUser?.avatar || '');
  const [isSaved, setIsSaved] = useState(false);

  const handleOpenInvoice = (order: Order, initialTab: 'invoice' | 'receipt' = 'invoice') => {
    setSelectedInvoiceOrder(order);
    setInvoiceInitialTab(initialTab);
    setIsInvoiceModalOpen(true);
  };

  const handleOpenRating = (order: Order) => {
    setSelectedRatingOrder(order);
    setIsRatingModalOpen(true);
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      showToast('Veuillez renseigner votre vrai nom.');
      return;
    }

    if (currentUser) {
      const updatedUser = {
        ...currentUser,
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        city: city.trim(),
        district: district.trim(),
        avatar: avatarUrl || undefined,
      };
      setCurrentUser(updatedUser);
      setIsSaved(true);
      showToast('Votre profil réel a été mis à jour avec succès !');
      setTimeout(() => setIsSaved(false), 3000);
    }
  };

  // Handle local image file upload
  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatarUrl(reader.result as string);
        showToast('Photo de profil chargée. Pensez à enregistrer vos modifications.');
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50/70 py-8 px-4 sm:px-6 pb-28">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header Title */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-black text-slate-900">
              {t('profile.title', 'Mon Profil & Espace Client')}
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Gérez vos commandes passées, factures PDF officielles, coordonnées réelles et préférences BFLV.
            </p>
          </div>

          {/* Quick User Identity Badge */}
          <div className="flex items-center gap-2.5 px-3 py-1.5 bg-white rounded-2xl border border-slate-200 shadow-xs">
            <div className="w-8 h-8 rounded-xl bg-orange-100 text-orange-700 flex items-center justify-center font-black text-xs overflow-hidden">
              {avatarUrl ? (
                <img src={avatarUrl} alt="Avatar" className="w-full h-full object-cover" />
              ) : (
                (name || 'BFLV').substring(0, 2).toUpperCase()
              )}
            </div>
            <div>
              <span className="text-xs font-black text-slate-800 block line-clamp-1">
                {name || 'Client BFLV'}
              </span>
              <span className="text-[10px] font-bold text-orange-600 block">
                {currentUser?.role?.toUpperCase() || 'CLIENT'}
              </span>
            </div>
          </div>
        </div>

        {/* Profile Navigation Tabs */}
        <div className="flex items-center p-1.5 bg-slate-200/80 rounded-2xl gap-1">
          <button
            onClick={() => setActiveTab('orders')}
            className={`flex-1 py-2.5 px-3 rounded-xl text-xs sm:text-sm font-extrabold flex items-center justify-center gap-2 transition-all cursor-pointer ${
              activeTab === 'orders'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Package className="w-4 h-4 text-orange-600" />
            <span>Historique & Factures</span>
            <span className="px-1.5 py-0.2 rounded-full text-[10px] font-black bg-orange-100 text-orange-700">
              {orders.length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('profile')}
            className={`flex-1 py-2.5 px-3 rounded-xl text-xs sm:text-sm font-extrabold flex items-center justify-center gap-2 transition-all cursor-pointer ${
              activeTab === 'profile'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <UserIcon className="w-4 h-4 text-orange-600" />
            <span>Mon Profil Réel</span>
          </button>

          <button
            onClick={() => setActiveTab('settings')}
            className={`flex-1 py-2.5 px-3 rounded-xl text-xs sm:text-sm font-extrabold flex items-center justify-center gap-2 transition-all cursor-pointer ${
              activeTab === 'settings'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Settings className="w-4 h-4 text-orange-600" />
            <span>Paramètres & Rôles</span>
          </button>
        </div>

        {/* TAB 1: ORDER HISTORY & INVOICES */}
        {activeTab === 'orders' && (
          <OrderHistorySection
            onOpenInvoice={handleOpenInvoice}
            onOpenRating={handleOpenRating}
          />
        )}

        {/* TAB 2: AUTHENTIC PROFILE CARD / FORM */}
        {activeTab === 'profile' && (
          <form
            onSubmit={handleSaveProfile}
            className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-xl space-y-6 animate-in fade-in"
          >
            {/* Empty Profile Frame / Silhouette with Photo Upload */}
            <div className="flex flex-col sm:flex-row items-center gap-6 pb-6 border-b border-slate-100">
              <div className="relative group">
                <div className="w-28 h-28 rounded-3xl border-2 border-dashed border-slate-300 bg-slate-100 flex items-center justify-center overflow-hidden shadow-inner">
                  {avatarUrl ? (
                    <img
                      src={avatarUrl}
                      alt={name || 'Photo de profil'}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="flex flex-col items-center justify-center text-slate-400 p-2 text-center">
                      <UserIcon className="w-12 h-12 stroke-1" />
                      <span className="text-[9px] font-bold mt-1 text-slate-400">
                        Cadre Vide
                      </span>
                    </div>
                  )}
                </div>

                {/* Upload Overlay Button */}
                <label className="absolute bottom-0 right-0 p-2 bg-orange-600 hover:bg-orange-700 text-white rounded-2xl shadow-lg cursor-pointer transition-all">
                  <Camera className="w-4 h-4" />
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoUpload}
                    className="hidden"
                  />
                </label>
              </div>

              <div className="flex-1 text-center sm:text-left space-y-1">
                <div className="flex items-center justify-center sm:justify-start gap-2">
                  <h2 className="text-lg font-black text-slate-900">
                    {name || 'Nom non défini'}
                  </h2>
                  <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200">
                    {currentUser?.role?.toUpperCase() || 'CLIENT'}
                  </span>
                </div>
                <p className="text-xs text-slate-500">
                  {avatarUrl
                    ? 'Photo de profil personnalisée enregistrée'
                    : 'Aucune photo configurée. Cliquez sur l\'icône appareil photo pour ajouter votre vraie image.'}
                </p>
                <div className="pt-1 flex items-center justify-center sm:justify-start gap-1 text-[11px] font-bold text-emerald-700">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>Compte Authentifié BFLV Livraison</span>
                </div>
              </div>
            </div>

            {/* Form Fields: Real User Information */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-black text-slate-700 uppercase tracking-wider mb-1.5">
                  Nom & Prénom Réels <span className="text-orange-600">*</span>
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ex: Modi Fall, Amadou Diallo, Sophie Dubois..."
                  className="w-full px-4 py-3 rounded-2xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-900 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-orange-500 transition-all"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-black text-slate-700 uppercase tracking-wider mb-1.5">
                  Numéro de Téléphone Réel <span className="text-orange-600">*</span>
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="Ex: +221 77 123 45 67 ou +33 6 12 34 56 78"
                    className="w-full pl-10 pr-4 py-3 rounded-2xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-900 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-orange-500 transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-black text-slate-700 uppercase tracking-wider mb-1.5">
                  Adresse E-mail Réelle
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Ex: contact@mon-domaine.com"
                    className="w-full pl-10 pr-4 py-3 rounded-2xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-900 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-orange-500 transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-black text-slate-700 uppercase tracking-wider mb-1.5">
                  Ville & Quartier de Résidence
                </label>
                <div className="relative">
                  <MapPin className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                  <input
                    type="text"
                    value={`${city}${district ? ` - ${district}` : ''}`}
                    onChange={(e) => {
                      const parts = e.target.value.split('-');
                      setCity(parts[0]?.trim() || '');
                      if (parts[1]) setDistrict(parts[1].trim());
                    }}
                    placeholder="Ex: Dakar - Plateau ou Marseille - Vieux-Port"
                    className="w-full pl-10 pr-4 py-3 rounded-2xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-900 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-orange-500 transition-all"
                  />
                </div>
              </div>
            </div>

            {/* Submit Button */}
            <div className="pt-2 flex items-center justify-between">
              <div className="text-xs text-slate-500">
                {isSaved && (
                  <span className="inline-flex items-center gap-1 text-emerald-600 font-bold">
                    <CheckCircle2 className="w-4 h-4" />
                    Profil enregistré
                  </span>
                )}
              </div>

              <button
                type="submit"
                className="py-3.5 px-6 bg-orange-600 hover:bg-orange-700 text-white rounded-2xl text-xs font-black shadow-lg shadow-orange-600/25 flex items-center gap-2 cursor-pointer transition-all"
              >
                <Save className="w-4 h-4" />
                <span>Enregistrer mon profil réel</span>
              </button>
            </div>
          </form>
        )}

        {/* TAB 3: SETTINGS, LANGUAGES & ROLES */}
        {activeTab === 'settings' && (
          <div className="space-y-6 animate-in fade-in">
            {/* Profil → Paramètres → Langue 🌐 */}
            <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-4">
              <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
                <Settings className="w-5 h-5 text-orange-600" />
                <div>
                  <h2 className="text-sm font-black text-slate-900 uppercase tracking-wider">
                    Paramètres & Préférences Générales
                  </h2>
                  <p className="text-xs text-slate-400">
                    Profil → Paramètres → Langue 🌐
                  </p>
                </div>
              </div>

              <div
                onClick={() => setShowLanguageModal(true)}
                className="p-4 rounded-2xl bg-gradient-to-r from-orange-50/70 via-amber-50/40 to-slate-50 border border-orange-200/80 hover:border-orange-400 flex items-center justify-between gap-4 cursor-pointer transition-all shadow-xs group active:scale-99"
              >
                <div className="flex items-center gap-3.5">
                  <div className="w-12 h-12 rounded-2xl bg-white border border-orange-200 flex items-center justify-center text-2xl shadow-xs group-hover:scale-105 transition-transform">
                    {currentLanguage.flag}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-black uppercase text-slate-500">
                        {t('profile.language_setting', 'Langue de l\'application 🌐')}
                      </span>
                      <span className="text-[10px] font-black uppercase bg-orange-100 text-orange-700 px-2 py-0.5 rounded-md">
                        Actif
                      </span>
                    </div>
                    <h3 className="text-sm sm:text-base font-extrabold text-slate-900 group-hover:text-orange-600 transition-colors">
                      {currentLanguage.nativeName} ({currentLanguage.name})
                    </h3>
                    <p className="text-[11px] text-slate-400">
                      {currentLanguage.region} • Cliquez pour changer parmi toutes les langues d'Afrique, d'Europe et du monde
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1 text-xs font-bold text-orange-600 bg-white py-2 px-3 rounded-xl border border-orange-200 shadow-xs group-hover:bg-orange-600 group-hover:text-white transition-all">
                  <Globe className="w-4 h-4" />
                  <span className="hidden sm:inline">Changer</span>
                  <ChevronRight className="w-4 h-4" />
                </div>
              </div>
            </div>

            {/* Role Switcher */}
            <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-400 mb-3">
                Environnement de rôle BFLV
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                <button
                  onClick={() => loginAsRole('client')}
                  className="p-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-orange-50 hover:text-orange-600 text-left cursor-pointer"
                >
                  👤 Mode Client
                </button>
                <button
                  onClick={() => loginAsRole('entreprise')}
                  className="p-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-orange-50 hover:text-orange-600 text-left cursor-pointer"
                >
                  🏢 Mode Vendeur
                </button>
                <button
                  onClick={() => loginAsRole('livreur')}
                  className="p-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-orange-50 hover:text-orange-600 text-left cursor-pointer"
                >
                  🛵 Mode Livreur
                </button>
                <button
                  onClick={() => loginAsRole('admin')}
                  className="p-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-orange-50 hover:text-orange-600 text-left cursor-pointer"
                >
                  🛡️ Mode Admin
                </button>
              </div>
            </div>

            {/* Sign Out */}
            <button
              onClick={() => {
                showToast('Déconnexion effectuée.');
                navigateTo('welcome');
              }}
              className="w-full py-3.5 bg-red-50 hover:bg-red-100 text-red-600 text-xs font-bold rounded-2xl border border-red-200 transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>Se déconnecter de BFLV</span>
            </button>
          </div>
        )}

        {/* Global Modals: Official PDF Tax Invoice & Delivery Receipt Modal */}
        {selectedInvoiceOrder && (
          <InvoiceAndDeliveryReceiptModal
            isOpen={isInvoiceModalOpen}
            onClose={() => setIsInvoiceModalOpen(false)}
            order={selectedInvoiceOrder}
            initialTab={invoiceInitialTab}
          />
        )}

        {/* Global Modals: Driver Rating Modal */}
        {selectedRatingOrder && (
          <DriverRatingModal
            isOpen={isRatingModalOpen}
            onClose={() => setIsRatingModalOpen(false)}
            order={selectedRatingOrder}
          />
        )}
      </div>
    </div>
  );
};

