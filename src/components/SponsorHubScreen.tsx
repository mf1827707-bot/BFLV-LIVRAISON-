import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { useI18n } from '../i18n/I18nContext';
import {
  Sparkles,
  QrCode,
  ShieldCheck,
  KeyRound,
  Download,
  Share2,
  Copy,
  CheckCircle2,
  TrendingUp,
  Wallet,
  ArrowRight,
  UserCheck,
  Smartphone,
  CreditCard,
  Lock,
  Unlock,
  Flame,
  Award,
  ExternalLink,
  Percent,
  Layers,
  AlertTriangle,
  PlusCircle,
  Eye,
  EyeOff,
} from 'lucide-react';
import { SponsorAffiliate } from '../types';
import { SponsorQrUnlockModal } from './SponsorQrUnlockModal';
import { QRCodeSVG } from 'qrcode.react';

export const SponsorHubScreen: React.FC = () => {
  const { language, t } = useI18n();
  const {
    currentUser,
    selectedCountry,
    sponsorAffiliates,
    secretWorkCodes,
    generateSecretWorkCode,
    claimInfluencerProfileWithSecretCode,
    withdrawAffiliateEarnings,
    applyPromoCode,
    unlockedSponsorSession,
    lockSponsorQrCode,
    navigateTo,
    showToast,
  } = useApp();

  const currencySymbol = selectedCountry?.currencySymbol || 'FCFA';

  // Active Tab
  const [activeTab, setActiveTab] = useState<'creators' | 'qr_studio' | 'activate_secret' | 'admin_keys'>('creators');

  // Selected affiliate to view/show QR
  const [selectedAffiliateId, setSelectedAffiliateId] = useState<string>(
    sponsorAffiliates[0]?.id || ''
  );
  const activeAffiliate =
    sponsorAffiliates.find((a) => a.id === selectedAffiliateId) || sponsorAffiliates[0];

  // Unlock Modal State
  const [isUnlockModalOpen, setIsUnlockModalOpen] = useState(false);
  const [targetAffiliateForModal, setTargetAffiliateForModal] = useState<SponsorAffiliate | undefined>(undefined);

  // Secret Work Code Activation Form State
  const [claimName, setClaimName] = useState('');
  const [claimChannel, setClaimChannel] = useState('');
  const [claimSocialLink, setClaimSocialLink] = useState('');
  const [claimSecretCode, setClaimSecretCode] = useState('');
  const [claimCustomPromo, setClaimCustomPromo] = useState('');
  const [claimError, setClaimError] = useState<string | null>(null);
  const [claimSuccess, setClaimSuccess] = useState<string | null>(null);

  // Admin Work Code Generator Form State
  const [newAuthTo, setNewAuthTo] = useState('');
  const [newAssignedRole, setNewAssignedRole] = useState<'influenceur' | 'vendeur'>('influenceur');
  const [newDiscountRate, setNewDiscountRate] = useState<number>(10);
  const [newCommissionRate, setNewCommissionRate] = useState<number>(10);
  const [generatedCodeResult, setGeneratedCodeResult] = useState<string | null>(null);

  // Payout / Withdrawal Form State
  const [isWithdrawModalOpen, setIsWithdrawModalOpen] = useState(false);
  const [withdrawAmount, setWithdrawAmount] = useState<string>('');
  const [withdrawMethod, setWithdrawMethod] = useState<'wave' | 'orange_money' | 'carte_bancaire' | 'paypal'>('wave');
  const [withdrawDestination, setWithdrawDestination] = useState<string>('+221 77 123 45 67');

  // Display passkey state
  const [showPasskey, setShowPasskey] = useState(false);

  // Copy helper
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const handleCopy = (text: string, label: string) => {
    navigator.clipboard?.writeText(text);
    setCopiedKey(label);
    showToast(`${label} copié dans le presse-papier !`);
    setTimeout(() => setCopiedKey(null), 2500);
  };

  // Trigger unlock modal with optional target
  const triggerUnlock = (affiliate?: SponsorAffiliate) => {
    setTargetAffiliateForModal(affiliate || activeAffiliate);
    setIsUnlockModalOpen(true);
  };

  // Claim handler
  const handleClaim = (e: React.FormEvent) => {
    e.preventDefault();
    setClaimError(null);
    setClaimSuccess(null);

    if (!claimName || !claimChannel || !claimSecretCode) {
      setClaimError('Veuillez remplir tous les champs obligatoires.');
      return;
    }

    const res = claimInfluencerProfileWithSecretCode({
      name: claimName,
      channelName: claimChannel,
      socialLink: claimSocialLink || 'https://instagram.com',
      secretWorkCode: claimSecretCode,
      customPromoCode: claimCustomPromo || undefined,
    });

    if (!res.success) {
      setClaimError(res.message);
    } else {
      setClaimSuccess(res.message);
      if (res.affiliate) {
        setSelectedAffiliateId(res.affiliate.id);
        setActiveTab('qr_studio');
      }
      setClaimName('');
      setClaimChannel('');
      setClaimSocialLink('');
      setClaimSecretCode('');
      setClaimCustomPromo('');
    }
  };

  // Generate Admin Key
  const handleGenerateKey = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAuthTo) {
      showToast('Veuillez entrer le nom de l’influenceur ou du commerce');
      return;
    }
    const created = generateSecretWorkCode({
      authorizedTo: newAuthTo,
      assignedRole: newAssignedRole,
      discountRate: newDiscountRate,
      commissionRate: newCommissionRate,
    });
    setGeneratedCodeResult(created.secretCode);
    setNewAuthTo('');
  };

  // Handle Withdrawal
  const handleWithdrawSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeAffiliate) return;
    const num = parseInt(withdrawAmount, 10);
    if (isNaN(num) || num <= 0) {
      showToast('Montant de retrait invalide');
      return;
    }
    const res = withdrawAffiliateEarnings(activeAffiliate.id, num, withdrawMethod.toUpperCase(), withdrawDestination);
    if (res.success) {
      setIsWithdrawModalOpen(false);
      setWithdrawAmount('');
    }
  };

  // Scan simulation
  const handleSimulateScan = (affiliate: SponsorAffiliate) => {
    if (!unlockedSponsorSession) {
      triggerUnlock(affiliate);
      return;
    }
    const res = applyPromoCode(affiliate.promoCode);
    if (res.success) {
      showToast(`📱 QR Code de ${affiliate.name} scanné avec succès ! -10% appliqués au panier`);
      navigateTo('cart');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 pb-28">
      {/* Top Banner Header */}
      <div className="bg-gradient-to-r from-slate-900 via-orange-950 to-slate-900 text-white pt-8 pb-12 px-4 sm:px-6 relative overflow-hidden border-b border-orange-500/20">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-orange-500/15 via-transparent to-transparent pointer-events-none" />

        <div className="max-w-5xl mx-auto relative z-10">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black bg-orange-500 text-white shadow-lg shadow-orange-500/30">
                <Flame className="w-3.5 h-3.5 fill-white" />
                {t('sponsor.official_program', 'PROGRAMME OFFICIEL SPONSOR & CRÉATEURS BFLV LIVRAISON')}
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                <ShieldCheck className="w-3.5 h-3.5" />
                {t('sponsor.anti_fraud_encrypted', '100% Anti-Fraude & Crypté')}
              </span>
            </div>

            <button
              onClick={() => {
                const sampleAffiliate = sponsorAffiliates[0];
                if (sampleAffiliate) handleSimulateScan(sampleAffiliate);
              }}
              className="px-4 py-2 rounded-2xl bg-white/10 hover:bg-white/20 text-white border border-white/20 text-xs font-bold flex items-center gap-2 transition-all cursor-pointer"
            >
              <Smartphone className="w-4 h-4 text-orange-400" />
              <span>{t('sponsor.test_scan_btn', 'Tester le Scan QR Code Public (-10%)')}</span>
            </button>
          </div>

          <h1 className="text-2xl sm:text-4xl font-black tracking-tight leading-tight mb-3">
            {t('sponsor.hero_title', 'Espace Sponsor BFLV Livraison : Offrez -10% au public sous Code d\'Ouvrage Sécurisé')}
          </h1>
          <p className="text-sm sm:text-base text-slate-300 max-w-3xl leading-relaxed">
            {t('sponsor.hero_desc', 'Chaque influenceur et boutique partenaire agréée par Modi Fall (Fondateur BFLV Livraison) reçoit un Code d\'Ouvrage Confidentiel pour activer son QR Code Professionnel. Le public déverrouille le QR code pour profiter de -10%, tandis que les commissions de 10% sont protégées contre toute fraude ou vol.')}
          </p>

          {/* Quick Metrics Ribbon */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6 pt-6 border-t border-white/10">
            <div className="bg-white/5 backdrop-blur-md rounded-2xl p-3.5 border border-white/10">
              <span className="text-[11px] font-bold text-slate-400 block uppercase">{t('sponsor.metric_public_discount', 'Réduction Public')}</span>
              <span className="text-xl sm:text-2xl font-black text-orange-400">{t('sponsor.metric_public_discount_val', '-10% Immédiat')}</span>
            </div>
            <div className="bg-white/5 backdrop-blur-md rounded-2xl p-3.5 border border-white/10">
              <span className="text-[11px] font-bold text-slate-400 block uppercase">{t('sponsor.metric_creator_commission', 'Commission Créateur')}</span>
              <span className="text-xl sm:text-2xl font-black text-emerald-400">{t('sponsor.metric_creator_commission_val', '+10% Par Vente')}</span>
            </div>
            <div className="bg-white/5 backdrop-blur-md rounded-2xl p-3.5 border border-white/10">
              <span className="text-[11px] font-bold text-slate-400 block uppercase">{t('sponsor.metric_security', 'Sécurité Anti-Vol')}</span>
              <span className="text-xl sm:text-2xl font-black text-amber-300">{t('sponsor.metric_security_val', 'Code d’Ouvrage')}</span>
            </div>
            <div className="bg-white/5 backdrop-blur-md rounded-2xl p-3.5 border border-white/10">
              <span className="text-[11px] font-bold text-slate-400 block uppercase">{t('sponsor.metric_instant_payout', 'Retrait Instantané')}</span>
              <span className="text-xl sm:text-2xl font-black text-sky-400">{t('sponsor.metric_instant_payout_val', 'CB & Mobile Money')}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 -mt-6">
        <div className="bg-white rounded-3xl p-1.5 shadow-xl border border-slate-200/90 flex flex-wrap items-center gap-1.5">
          <button
            onClick={() => setActiveTab('creators')}
            className={`flex-1 min-w-[140px] py-3 px-4 rounded-2xl text-xs sm:text-sm font-extrabold flex items-center justify-center gap-2 transition-all cursor-pointer ${
              activeTab === 'creators'
                ? 'bg-orange-600 text-white shadow-md shadow-orange-500/25'
                : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <Award className="w-4 h-4" />
            <span>{t('sponsor.tab_creators', 'Influenceurs & Vendeurs')}</span>
          </button>

          <button
            onClick={() => setActiveTab('qr_studio')}
            className={`flex-1 min-w-[140px] py-3 px-4 rounded-2xl text-xs sm:text-sm font-extrabold flex items-center justify-center gap-2 transition-all cursor-pointer ${
              activeTab === 'qr_studio'
                ? 'bg-orange-600 text-white shadow-md shadow-orange-500/25'
                : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <QrCode className="w-4 h-4" />
            <span>{t('sponsor.tab_qr_studio', 'Studio QR Code Pro 10%')}</span>
          </button>

          <button
            onClick={() => setActiveTab('activate_secret')}
            className={`flex-1 min-w-[140px] py-3 px-4 rounded-2xl text-xs sm:text-sm font-extrabold flex items-center justify-center gap-2 transition-all cursor-pointer ${
              activeTab === 'activate_secret'
                ? 'bg-orange-600 text-white shadow-md shadow-orange-500/25'
                : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <Lock className="w-4 h-4" />
            <span>{t('sponsor.tab_activate', 'Activer Code d\'Ouvrage Secret')}</span>
          </button>

          <button
            onClick={() => setActiveTab('admin_keys')}
            className={`flex-1 min-w-[140px] py-3 px-4 rounded-2xl text-xs sm:text-sm font-extrabold flex items-center justify-center gap-2 transition-all cursor-pointer ${
              activeTab === 'admin_keys'
                ? 'bg-slate-900 text-white shadow-md'
                : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <KeyRound className="w-4 h-4 text-amber-400" />
            <span>{t('sponsor.tab_founder_admin', '👑 Espace Fondateur Modi Fall')}</span>
          </button>
        </div>
      </div>

      {/* Main Content Sections */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-8">
        {/* TAB 1: CREATORS & VENDORS LIST & DASHBOARD */}
        {activeTab === 'creators' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-black text-slate-900">Influenceurs & Vendeurs Agréés BFLV</h2>
                <p className="text-xs sm:text-sm text-slate-500">
                  Tous ces créateurs disposent d'un Code d'Ouvrage officiel et reversent 10% de réduction à leur communauté.
                </p>
              </div>

              <button
                onClick={() => setActiveTab('activate_secret')}
                className="px-4 py-2.5 bg-orange-600 hover:bg-orange-700 text-white rounded-2xl text-xs font-black shadow-lg shadow-orange-500/20 flex items-center gap-2 transition-all cursor-pointer"
              >
                <PlusCircle className="w-4 h-4" />
                <span>Rejoindre avec mon Code d'Ouvrage</span>
              </button>
            </div>

            {/* Creators Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {sponsorAffiliates.map((aff) => {
                const isSelected = aff.id === selectedAffiliateId;
                return (
                  <div
                    key={aff.id}
                    className={`bg-white rounded-3xl p-5 border transition-all flex flex-col justify-between ${
                      isSelected
                        ? 'border-orange-500 ring-2 ring-orange-500/20 shadow-xl'
                        : 'border-slate-200/90 shadow-sm hover:border-slate-300'
                    }`}
                  >
                    <div>
                      {/* Top profile */}
                      <div className="flex items-center gap-3.5 mb-4">
                        <img
                          src={aff.avatar}
                          alt={aff.name}
                          className="w-14 h-14 rounded-2xl object-cover border border-slate-100 shadow-xs"
                        />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-1.5">
                            <h3 className="text-sm font-black text-slate-900 truncate">{aff.name}</h3>
                            <CheckCircle2 className="w-4 h-4 text-orange-500 flex-shrink-0" />
                          </div>
                          <p className="text-xs text-slate-500 truncate">{aff.channelName}</p>
                          <span className="inline-block mt-1 text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200">
                            {aff.type === 'influenceur' ? 'Influenceur Certifié' : 'Vendeur Officiel'}
                          </span>
                        </div>
                      </div>

                      {/* Promo Code Box */}
                      <div className="bg-orange-50/80 border border-orange-200/80 rounded-2xl p-3 mb-4">
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-[10px] font-black uppercase text-orange-800 tracking-wider">
                            Code Promo Dédié (-10%)
                          </span>
                          <span className="text-[10px] font-bold bg-orange-600 text-white px-2 py-0.5 rounded-full">
                            -10% Public
                          </span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="font-mono text-base font-black text-orange-950 tracking-wider">
                            {aff.promoCode}
                          </span>
                          <button
                            onClick={() => handleCopy(aff.promoCode, `Code ${aff.promoCode}`)}
                            className="p-1.5 hover:bg-orange-200 rounded-lg text-orange-800 transition-all cursor-pointer"
                            title="Copier le code"
                          >
                            <Copy className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      {/* Stats */}
                      <div className="grid grid-cols-2 gap-2 mb-4 text-center">
                        <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                          <span className="text-[10px] text-slate-400 block font-bold">Scans QR</span>
                          <span className="text-sm font-black text-slate-800">{aff.totalScans}</span>
                        </div>
                        <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                          <span className="text-[10px] text-slate-400 block font-bold">Ventes</span>
                          <span className="text-sm font-black text-slate-800">{aff.totalOrdersReferred}</span>
                        </div>
                      </div>

                      {/* Earnings */}
                      <div className="flex items-center justify-between text-xs py-2 px-3 bg-emerald-50/60 rounded-xl border border-emerald-100 mb-4">
                        <span className="font-bold text-emerald-800">Commissions (10%) :</span>
                        <span className="font-black text-emerald-700">
                          {aff.totalEarnings.toLocaleString()} {currencySymbol}
                        </span>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="space-y-2 pt-2 border-t border-slate-100">
                      <button
                        onClick={() => {
                          setSelectedAffiliateId(aff.id);
                          if (!unlockedSponsorSession) {
                            triggerUnlock(aff);
                          } else {
                            setActiveTab('qr_studio');
                          }
                        }}
                        className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-extrabold flex items-center justify-center gap-2 transition-all cursor-pointer"
                      >
                        <QrCode className="w-3.5 h-3.5 text-orange-400" />
                        <span>
                          {unlockedSponsorSession ? 'Ouvrir son Studio QR Code' : 'Déverrouiller le QR Code (-10%)'}
                        </span>
                      </button>

                      <button
                        onClick={() => handleSimulateScan(aff)}
                        className="w-full py-2 bg-orange-100 hover:bg-orange-200 text-orange-800 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                      >
                        <Percent className="w-3.5 h-3.5 text-orange-600" />
                        <span>Appliquer -10% au panier</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 2: QR STUDIO (PROFESSIONAL QR CODE THAT WORKS REALLY) */}
        {activeTab === 'qr_studio' && activeAffiliate && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left: Interactive Real QR Code Render Card */}
            <div className="lg:col-span-5 bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-xl flex flex-col items-center text-center">
              {unlockedSponsorSession ? (
                <div className="w-full mb-4">
                  <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs font-extrabold bg-emerald-100 text-emerald-900 border border-emerald-300 shadow-xs mb-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    <span>QR CODE ACTIF & CERTIFIÉ PAR CODE D'OUVRAGE</span>
                  </div>
                  <div className="bg-emerald-50/80 rounded-2xl p-3 border border-emerald-200 text-xs text-left">
                    <div className="flex items-center justify-between font-bold text-emerald-950 mb-1">
                      <span>Titulaire : {unlockedSponsorSession.fullName || unlockedSponsorSession.unlockedBy}</span>
                      <span className="capitalize px-2 py-0.5 rounded-md bg-emerald-200/80 text-[10px]">
                        {unlockedSponsorSession.userType === 'client'
                          ? 'Acheteur'
                          : unlockedSponsorSession.userType === 'entreprise'
                          ? 'Vendeur'
                          : 'Livreur'}
                      </span>
                    </div>
                    <p className="text-[11px] text-emerald-800">
                      Ville : <strong>{unlockedSponsorSession.city}</strong> • Sponsor : <strong>{unlockedSponsorSession.sponsorName}</strong>
                    </p>
                  </div>
                </div>
              ) : (
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold bg-amber-100 text-amber-900 border border-amber-300 mb-4">
                  <Lock className="w-3.5 h-3.5 text-amber-700" />
                  <span>QR CODE PROTÉGÉ PAR CODE D'OUVRAGE</span>
                </div>
              )}

              <h3 className="text-lg sm:text-xl font-black text-slate-900 mb-1">{activeAffiliate.name}</h3>
              <p className="text-xs text-slate-500 mb-6">{activeAffiliate.channelName}</p>

              {/* The Real Interactive Styled QR Code with Lock Overlay if not unlocked */}
              <div className="relative p-6 bg-white rounded-3xl border-2 border-orange-500 shadow-2xl shadow-orange-500/10 mb-6 group flex items-center justify-center">
                <div className={`transition-all duration-300 ${!unlockedSponsorSession ? 'blur-md opacity-30 select-none pointer-events-none' : 'hover:scale-105'}`}>
                  <QRCodeSVG
                    value={`https://bflv-livraison.app/promo?code=${encodeURIComponent(activeAffiliate.promoCode)}&sponsor=${encodeURIComponent(activeAffiliate.name)}&discount=10&origin=bflv_secure`}
                    size={220}
                    level="H"
                    includeMargin={true}
                    imageSettings={{
                      src: "https://images.unsplash.com/photo-1526367790999-0150786686a2?w=100&auto=format&fit=crop&q=80",
                      x: undefined,
                      y: undefined,
                      height: 38,
                      width: 38,
                      excavate: true,
                    }}
                  />
                </div>

                {/* Overlaid Padlock when locked */}
                {!unlockedSponsorSession && (
                  <div className="absolute inset-0 bg-slate-950/75 backdrop-blur-xs rounded-3xl flex flex-col items-center justify-center p-6 text-white text-center">
                    <div className="w-12 h-12 rounded-2xl bg-orange-600/90 text-white flex items-center justify-center mb-3 shadow-lg shadow-orange-600/40">
                      <Lock className="w-6 h-6" />
                    </div>
                    <span className="text-xs font-black uppercase tracking-wider text-amber-300 mb-1">
                      QR Code Verrouillé
                    </span>
                    <p className="text-[11px] text-slate-300 max-w-[200px] mb-3">
                      Code d'Ouvrage requis pour ouvrir ce QR Code et scanner -10%.
                    </p>
                    <button
                      onClick={() => triggerUnlock(activeAffiliate)}
                      className="py-2 px-4 bg-orange-500 hover:bg-orange-400 text-white text-xs font-black rounded-xl shadow-md transition-all cursor-pointer flex items-center gap-1.5"
                    >
                      <KeyRound className="w-3.5 h-3.5" />
                      <span>Déverrouiller</span>
                    </button>
                  </div>
                )}
              </div>

              {/* Promo Code Pill under QR */}
              <div className="bg-slate-900 text-white py-2.5 px-6 rounded-2xl font-mono text-sm font-black tracking-wider flex items-center gap-3 mb-4 shadow-md">
                <span>{unlockedSponsorSession ? activeAffiliate.promoCode : '••••••••'}</span>
                <span className="text-orange-400 text-xs">(-10% DIRECT)</span>
              </div>

              {/* Action buttons */}
              <div className="grid grid-cols-2 gap-2 w-full">
                <button
                  onClick={() => {
                    if (!unlockedSponsorSession) {
                      triggerUnlock(activeAffiliate);
                      return;
                    }
                    showToast('Téléchargement du QR Code Haute Définition (PNG/SVG)...');
                  }}
                  className="py-2.5 px-3 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Télécharger HD</span>
                </button>

                <button
                  onClick={() => handleSimulateScan(activeAffiliate)}
                  className="py-2.5 px-3 bg-orange-600 hover:bg-orange-700 text-white rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 shadow-md shadow-orange-500/20 transition-all cursor-pointer"
                >
                  <Smartphone className="w-3.5 h-3.5" />
                  <span>Simuler le Scan</span>
                </button>
              </div>

              {unlockedSponsorSession && (
                <button
                  onClick={() => {
                    lockSponsorQrCode();
                    showToast('Session QR Code verrouillée.');
                  }}
                  className="mt-3 text-xs text-slate-400 hover:text-slate-600 underline font-medium cursor-pointer"
                >
                  Verrouiller à nouveau l'accès
                </button>
              )}
            </div>

            {/* Right: Partner Wallet, Deep Link & Security Credentials */}
            <div className="lg:col-span-7 space-y-5">
              {/* Partner Financial Wallet & Payout */}
              <div className="bg-gradient-to-br from-slate-900 to-slate-800 text-white rounded-3xl p-6 sm:p-8 shadow-xl border border-slate-700">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <Wallet className="w-5 h-5 text-orange-400" />
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-300">
                      Portefeuille de Commissions (10% par vente)
                    </span>
                  </div>
                  <span className="text-[11px] font-black text-emerald-400 bg-emerald-950/80 border border-emerald-500/30 px-2.5 py-0.5 rounded-full">
                    Retrait Automatique
                  </span>
                </div>

                <div className="flex flex-wrap items-baseline justify-between gap-4 mb-6">
                  <div>
                    <span className="text-xs text-slate-400 block font-medium">Solde Disponible Immédiatement</span>
                    <span className="text-3xl sm:text-4xl font-black text-white">
                      {activeAffiliate.availableBalance.toLocaleString()}{' '}
                      <span className="text-orange-400 text-xl">{currencySymbol}</span>
                    </span>
                  </div>

                  <button
                    onClick={() => setIsWithdrawModalOpen(true)}
                    className="px-5 py-3 bg-gradient-to-r from-orange-600 to-amber-500 hover:from-orange-500 hover:to-amber-400 text-white rounded-2xl text-xs font-black shadow-lg shadow-orange-500/25 flex items-center gap-2 transition-all cursor-pointer hover:scale-105 active:scale-95"
                  >
                    <CreditCard className="w-4 h-4" />
                    <span>Demander un Virement Immédiat</span>
                  </button>
                </div>

                <div className="grid grid-cols-3 gap-3 pt-4 border-t border-slate-700/80 text-xs">
                  <div>
                    <span className="text-slate-400 block text-[11px]">Total Gagné</span>
                    <span className="font-bold text-slate-200">
                      {activeAffiliate.totalEarnings.toLocaleString()} {currencySymbol}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[11px]">Scans Réseau</span>
                    <span className="font-bold text-slate-200">{activeAffiliate.totalScans} scans</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[11px]">Commandes</span>
                    <span className="font-bold text-slate-200">{activeAffiliate.totalOrdersReferred} livrées</span>
                  </div>
                </div>
              </div>

              {/* Official Anti-Fraud Passkey Display (Masked with toggle) */}
              <div className="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-sm">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <Lock className="w-4 h-4 text-emerald-600" />
                    <h4 className="text-sm font-black text-slate-900">
                      Code d'Ouvrage Secret Anti-Fraude Associé
                    </h4>
                  </div>
                  <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 bg-emerald-100 text-emerald-800 rounded-md">
                    Actif & Protégé
                  </span>
                </div>

                <p className="text-xs text-slate-500 mb-3">
                  Ce Code d’Ouvrage certifie que personne d’autre ne peut percevoir vos gains ou revendiquer votre code promo.
                </p>

                <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3.5 flex items-center justify-between">
                  <div className="flex items-center gap-2 font-mono text-xs font-bold text-slate-800">
                    <KeyRound className="w-4 h-4 text-orange-600 flex-shrink-0" />
                    <span>{showPasskey ? activeAffiliate.secretWorkCode : '••••••••••••••••'}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setShowPasskey(!showPasskey)}
                      className="text-xs text-slate-500 hover:text-slate-800 font-bold flex items-center gap-1 cursor-pointer"
                    >
                      {showPasskey ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                      <span>{showPasskey ? 'Masquer' : 'Afficher'}</span>
                    </button>
                    <button
                      onClick={() => handleCopy(activeAffiliate.secretWorkCode, "Code d'Ouvrage")}
                      className="text-xs font-bold text-orange-600 hover:underline cursor-pointer"
                    >
                      {copiedKey === "Code d'Ouvrage" ? 'Copié !' : 'Copier'}
                    </button>
                  </div>
                </div>
              </div>

              {/* Direct Deep-Link Sharing for Social Media */}
              <div className="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-sm">
                <h4 className="text-sm font-black text-slate-900 mb-2 flex items-center gap-2">
                  <Share2 className="w-4 h-4 text-orange-600" />
                  <span>Lien de Partage Réseaux Sociaux (Stories, Bio TikTok/Insta)</span>
                </h4>
                <p className="text-xs text-slate-500 mb-3">
                  Vos abonnés cliquant sur ce lien obtiennent automatiquement les 10% de réduction sans devoir taper le code manuellement.
                </p>

                <div className="bg-orange-50/60 border border-orange-200/80 rounded-2xl p-3 flex items-center justify-between gap-3">
                  <span className="text-xs font-mono text-orange-950 truncate">
                    https://bflv-delivery.app/promo?code={activeAffiliate.promoCode}
                  </span>
                  <button
                    onClick={() =>
                      handleCopy(
                        `https://bflv-delivery.app/promo?code=${activeAffiliate.promoCode}`,
                        'Lien de parrainage'
                      )
                    }
                    className="px-3 py-1.5 bg-orange-600 hover:bg-orange-700 text-white rounded-xl text-xs font-bold flex-shrink-0 transition-all cursor-pointer"
                  >
                    {copiedKey === 'Lien de parrainage' ? 'Copié !' : 'Copier le Lien'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: ACTIVATE SECRET WORK CODE FORM */}
        {activeTab === 'activate_secret' && (
          <div className="max-w-2xl mx-auto bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-xl">
            <div className="text-center mb-6">
              <div className="w-14 h-14 rounded-2xl bg-orange-100 text-orange-600 mx-auto flex items-center justify-center mb-3">
                <Lock className="w-7 h-7" />
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-slate-900">
                Activation avec Code d'Ouvrage Secret
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 mt-1">
                Entrez le Code d’Ouvrage fourni personnellement par <strong>Modi Fall (Fondateur BFLV Livraison)</strong> pour débloquer votre statut certifié et générer votre QR Code officiel -10%.
              </p>
            </div>

            {claimError && (
              <div className="mb-4 p-3.5 bg-rose-50 border border-rose-200 text-rose-800 text-xs rounded-2xl flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 flex-shrink-0 text-rose-600" />
                <span>{claimError}</span>
              </div>
            )}

            {claimSuccess && (
              <div className="mb-4 p-3.5 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-2xl flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 flex-shrink-0 text-emerald-600" />
                <span>{claimSuccess}</span>
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleClaim} className="space-y-4">
              <div>
                <label className="block text-xs font-extrabold text-slate-700 uppercase mb-1.5">
                  Nom ou Pseudo Professionnel *
                </label>
                <input
                  type="text"
                  value={claimName}
                  onChange={(e) => setClaimName(e.target.value)}
                  placeholder="ex: Moussa Diop, Sarah Vente, Osaka Motors..."
                  className="w-full px-4 py-3 rounded-2xl bg-slate-50 border border-slate-200 text-xs sm:text-sm text-slate-900 font-medium focus:ring-2 focus:ring-orange-500 focus:outline-hidden"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-extrabold text-slate-700 uppercase mb-1.5">
                  Réseau Social ou Boutique *
                </label>
                <input
                  type="text"
                  value={claimChannel}
                  onChange={(e) => setClaimChannel(e.target.value)}
                  placeholder="ex: @MoussaTech / TikTok 180K, Magasin Quincaillerie Dakar..."
                  className="w-full px-4 py-3 rounded-2xl bg-slate-50 border border-slate-200 text-xs sm:text-sm text-slate-900 font-medium focus:ring-2 focus:ring-orange-500 focus:outline-hidden"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-extrabold text-slate-700 uppercase mb-1.5">
                  Lien Public (TikTok, Instagram, YouTube ou Web)
                </label>
                <input
                  type="url"
                  value={claimSocialLink}
                  onChange={(e) => setClaimSocialLink(e.target.value)}
                  placeholder="https://tiktok.com/@moncompte"
                  className="w-full px-4 py-3 rounded-2xl bg-slate-50 border border-slate-200 text-xs sm:text-sm text-slate-900 font-medium focus:ring-2 focus:ring-orange-500 focus:outline-hidden"
                />
              </div>

              <div className="bg-orange-50/80 p-4 rounded-2xl border border-orange-200">
                <label className="block text-xs font-black text-orange-950 uppercase mb-1 flex items-center gap-1.5">
                  <KeyRound className="w-4 h-4 text-orange-600" />
                  <span>Code d'Ouvrage Secret Anti-Fraude Reçu *</span>
                </label>
                <p className="text-[11px] text-orange-800/80 mb-2">
                  Format : <code className="font-mono font-bold">BFLV-OUVRAGE-VIP-999</code> ou code unique transmis par Modi Fall.
                </p>
                <input
                  type="text"
                  value={claimSecretCode}
                  onChange={(e) => setClaimSecretCode(e.target.value.toUpperCase())}
                  placeholder="BFLV-OUVRAGE-VIP-999"
                  className="w-full px-4 py-3 rounded-xl bg-white border border-orange-300 text-sm font-mono font-black text-orange-950 focus:ring-2 focus:ring-orange-600 focus:outline-hidden tracking-wider uppercase"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-extrabold text-slate-700 uppercase mb-1.5">
                  Code Promo Souhaité (Optionnel)
                </label>
                <input
                  type="text"
                  value={claimCustomPromo}
                  onChange={(e) => setClaimCustomPromo(e.target.value.toUpperCase())}
                  placeholder="ex: MOUSSA10 (laissera automatique si vide)"
                  className="w-full px-4 py-3 rounded-2xl bg-slate-50 border border-slate-200 text-xs sm:text-sm text-slate-900 font-mono font-bold focus:ring-2 focus:ring-orange-500 focus:outline-hidden"
                />
              </div>

              <button
                type="submit"
                className="w-full py-4 bg-orange-600 hover:bg-orange-700 text-white rounded-2xl text-sm font-black shadow-xl shadow-orange-500/25 transition-all cursor-pointer flex items-center justify-center gap-2"
              >
                <ShieldCheck className="w-5 h-5" />
                <span>Vérifier & Activer Mon Espace Sponsor</span>
              </button>
            </form>
          </div>
        )}

        {/* TAB 4: MASTER ADMIN & FOUNDER GENERATOR */}
        {activeTab === 'admin_keys' && (
          <div className="space-y-6">
            {/* Founder Authority Card */}
            <div className="bg-gradient-to-r from-amber-500 via-orange-600 to-slate-900 text-white rounded-3xl p-6 sm:p-7 shadow-xl flex flex-wrap items-center justify-between gap-4 border border-amber-400/30">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center text-2xl shadow-inner font-black text-amber-300">
                  MF
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-black uppercase bg-amber-400 text-slate-950 px-2.5 py-0.5 rounded-full">
                      Fondateur & Super Administrateur Suprême
                    </span>
                    <span className="text-xs font-bold text-amber-200">Agrément Officiel</span>
                  </div>
                  <h3 className="text-xl sm:text-2xl font-black text-white mt-1">
                    Modi Fall
                  </h3>
                  <p className="text-xs text-orange-100 mt-0.5">
                    Seul détenteur du registre secret et de l'autorité exclusive de création des Codes d'Ouvrage.
                  </p>
                </div>
              </div>

              <div className="bg-slate-950/60 backdrop-blur-md rounded-2xl p-3.5 border border-white/15 max-w-sm text-xs text-slate-300 leading-relaxed">
                <strong className="text-amber-300 block mb-1">Règle de Sécurité Absolue :</strong>
                Vous êtes le seul habilité à créer et transmettre ces codes secrets aux influenceurs sélectionnés. Aucun code ne peut être usurpé ou piraté.
              </div>
            </div>

            <div className="bg-slate-900 text-white rounded-3xl p-6 sm:p-8 border border-slate-800 shadow-xl">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-xl bg-orange-500/20 text-orange-400 flex items-center justify-center">
                  <KeyRound className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-black">Générateur Exclusif de Codes d'Ouvrage (Modi Fall)</h3>
                  <p className="text-xs text-slate-400">
                    Créez un code d'ouvrage secret crypté pour un influenceur ou vendeur spécifique, puis transmettez-le lui en privé.
                  </p>
                </div>
              </div>

              <form onSubmit={handleGenerateKey} className="grid grid-cols-1 sm:grid-cols-12 gap-4">
                <div className="sm:col-span-5">
                  <label className="block text-[11px] font-bold uppercase text-slate-400 mb-1">
                    Destinataire (Nom Influenceur ou Boutique)
                  </label>
                  <input
                    type="text"
                    value={newAuthTo}
                    onChange={(e) => setNewAuthTo(e.target.value)}
                    placeholder="ex: Fatou Vlog Dakar, Moussa Tech..."
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-xs sm:text-sm text-white focus:ring-2 focus:ring-orange-500 focus:outline-hidden"
                    required
                  />
                </div>

                <div className="sm:col-span-3">
                  <label className="block text-[11px] font-bold uppercase text-slate-400 mb-1">
                    Rôle Attribué
                  </label>
                  <select
                    value={newAssignedRole}
                    onChange={(e) => setNewAssignedRole(e.target.value as 'influenceur' | 'vendeur')}
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-xs sm:text-sm text-white focus:ring-2 focus:ring-orange-500 focus:outline-hidden"
                  >
                    <option value="influenceur">Influenceur Réseaux</option>
                    <option value="vendeur">Vendeur / Magasin</option>
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-bold uppercase text-slate-400 mb-1">
                    Réduction (%)
                  </label>
                  <input
                    type="number"
                    value={newDiscountRate}
                    onChange={(e) => setNewDiscountRate(parseInt(e.target.value, 10))}
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-xs sm:text-sm text-white font-bold"
                  />
                </div>

                <div className="sm:col-span-2 flex items-end">
                  <button
                    type="submit"
                    className="w-full py-2.5 bg-orange-600 hover:bg-orange-500 text-white rounded-xl text-xs font-black flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-md shadow-orange-600/30"
                  >
                    <PlusCircle className="w-4 h-4" />
                    <span>Créer le Code</span>
                  </button>
                </div>
              </form>

              {generatedCodeResult && (
                <div className="mt-4 p-4 bg-orange-950/80 border border-orange-500/40 rounded-2xl flex flex-wrap items-center justify-between gap-3 animate-in fade-in">
                  <div>
                    <span className="text-[10px] uppercase font-bold text-orange-400 block">
                      Code d'Ouvrage Secret Créé par Modi Fall :
                    </span>
                    <span className="font-mono text-sm sm:text-base font-black text-white tracking-wider">
                      {generatedCodeResult}
                    </span>
                  </div>
                  <button
                    onClick={() => handleCopy(generatedCodeResult, "Code d'Ouvrage")}
                    className="px-3.5 py-2 bg-orange-500 hover:bg-orange-400 text-white rounded-xl text-xs font-black cursor-pointer flex items-center gap-1.5"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    <span>{copiedKey === "Code d'Ouvrage" ? 'Copié !' : 'Copier pour l’envoyer à l’influenceur'}</span>
                  </button>
                </div>
              )}
            </div>

            {/* List of generated contracts */}
            <div className="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h4 className="text-base font-black text-slate-900">
                    Registre Secret des Codes d'Ouvrage Agréés ({secretWorkCodes.length})
                  </h4>
                  <p className="text-xs text-slate-500">
                    Gestion sécurisée des clés d'attribution émise par Modi Fall.
                  </p>
                </div>
                <span className="text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full">
                  Protection Anti-Vol 100%
                </span>
              </div>

              <div className="divide-y divide-slate-100">
                {secretWorkCodes.map((code) => (
                  <div key={code.id} className="py-3 flex flex-wrap items-center justify-between gap-3 text-xs">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-black text-slate-900">{code.secretCode}</span>
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                            code.isClaimed
                              ? 'bg-slate-100 text-slate-600'
                              : 'bg-emerald-100 text-emerald-800'
                          }`}
                        >
                          {code.isClaimed ? 'UTILISÉ / ACTIF' : 'DISPONIBLE'}
                        </span>
                      </div>
                      <p className="text-slate-500 mt-0.5">
                        Attribué à : <strong className="text-slate-800">{code.authorizedTo}</strong> • Réduction : {code.discountRate}% • Commission : {code.commissionRate}%
                      </p>
                    </div>

                    <button
                      onClick={() => handleCopy(code.secretCode, `Clé ${code.secretCode}`)}
                      className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-bold cursor-pointer"
                    >
                      Copier le code
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Withdrawal Modal */}
      {isWithdrawModalOpen && activeAffiliate && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 animate-in zoom-in-95">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
                <Wallet className="w-5 h-5 text-orange-600" />
                <span>Retrait de Commissions BFLV</span>
              </h3>
              <button
                onClick={() => setIsWithdrawModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 font-bold text-sm cursor-pointer"
              >
                ✕
              </button>
            </div>

            <p className="text-xs text-slate-500 mb-4">
              Solde disponible :{' '}
              <strong className="text-emerald-600">
                {activeAffiliate.availableBalance.toLocaleString()} {currencySymbol}
              </strong>
            </p>

            <form onSubmit={handleWithdrawSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Moyen de Réception</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setWithdrawMethod('wave')}
                    className={`py-2 px-3 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                      withdrawMethod === 'wave'
                        ? 'bg-sky-500 text-white border-sky-500'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    Wave Mobile
                  </button>
                  <button
                    type="button"
                    onClick={() => setWithdrawMethod('orange_money')}
                    className={`py-2 px-3 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                      withdrawMethod === 'orange_money'
                        ? 'bg-orange-500 text-white border-orange-500'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    Orange Money
                  </button>
                  <button
                    type="button"
                    onClick={() => setWithdrawMethod('carte_bancaire')}
                    className={`py-2 px-3 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                      withdrawMethod === 'carte_bancaire'
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    Carte Bancaire / Virement
                  </button>
                  <button
                    type="button"
                    onClick={() => setWithdrawMethod('paypal')}
                    className={`py-2 px-3 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                      withdrawMethod === 'paypal'
                        ? 'bg-blue-600 text-white border-blue-600'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    PayPal (Europe)
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Numéro de téléphone / IBAN / Email PayPal
                </label>
                <input
                  type="text"
                  value={withdrawDestination}
                  onChange={(e) => setWithdrawDestination(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs sm:text-sm text-slate-900 font-medium"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Montant à Retirer ({currencySymbol})
                </label>
                <input
                  type="number"
                  max={activeAffiliate.availableBalance}
                  value={withdrawAmount}
                  onChange={(e) => setWithdrawAmount(e.target.value)}
                  placeholder={`Max : ${activeAffiliate.availableBalance}`}
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs sm:text-sm text-slate-900 font-bold"
                  required
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsWithdrawModalOpen(false)}
                  className="flex-1 py-2.5 bg-slate-100 text-slate-700 rounded-xl text-xs font-bold cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-black shadow-md transition-all cursor-pointer"
                >
                  Confirmer le Retrait
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Unlock Sponsor QR Modal */}
      <SponsorQrUnlockModal
        isOpen={isUnlockModalOpen}
        onClose={() => setIsUnlockModalOpen(false)}
        targetAffiliate={targetAffiliateForModal}
        onSuccessUnlocked={(aff) => {
          setSelectedAffiliateId(aff.id);
          setActiveTab('qr_studio');
        }}
      />
    </div>
  );
};
