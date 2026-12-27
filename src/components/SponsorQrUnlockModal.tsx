import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  Lock,
  Unlock,
  KeyRound,
  ShieldCheck,
  UserCheck,
  Mail,
  Phone,
  MapPin,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  Sparkles,
  ShoppingBag,
  Store,
  Bike,
  QrCode,
  Percent,
  X,
} from 'lucide-react';
import { SponsorAffiliate } from '../types';
import { QRCodeSVG } from 'qrcode.react';

interface SponsorQrUnlockModalProps {
  isOpen: boolean;
  onClose: () => void;
  targetAffiliate?: SponsorAffiliate;
  onSuccessUnlocked?: (affiliate: SponsorAffiliate) => void;
}

export const SponsorQrUnlockModal: React.FC<SponsorQrUnlockModalProps> = ({
  isOpen,
  onClose,
  targetAffiliate,
  onSuccessUnlocked,
}) => {
  const {
    currentUser,
    selectedCity,
    selectedCountry,
    sponsorAffiliates,
    unlockSponsorQrCode,
    showToast,
    navigateTo,
  } = useApp();

  // Wizard Step: 1 = Code & Identité, 2 = Choix du Rôle (3 choix), 3 = Succès Déverrouillé
  const [currentStep, setCurrentStep] = useState<1 | 2 | 3>(1);

  // Form State
  const [secretCode, setSecretCode] = useState('');
  const [showSecretCode, setShowSecretCode] = useState(false);
  const [fullName, setFullName] = useState(currentUser?.name || '');
  const [email, setEmail] = useState(currentUser?.email || '');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [phone, setPhone] = useState(currentUser?.phone || '');
  const [city, setCity] = useState(selectedCity || 'Marseille');

  // Question: À qui appartient le code promo qu'il veut scanner ?
  const [selectedSponsorId, setSelectedSponsorId] = useState<string>(
    targetAffiliate?.id || sponsorAffiliates[0]?.id || ''
  );
  const [customSponsorName, setCustomSponsorName] = useState<string>('');
  const [isCustomSponsor, setIsCustomSponsor] = useState(false);

  // Final Step Question: 3 Choix
  // 1: client (acheteur), 2: entreprise (vendeur), 3: livreur (travailleur)
  const [selectedUserType, setSelectedUserType] = useState<'client' | 'entreprise' | 'livreur'>('client');

  // Error & Status
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [unlockedResult, setUnlockedResult] = useState<SponsorAffiliate | null>(null);

  if (!isOpen) return null;

  const currentSponsorObj = sponsorAffiliates.find((s) => s.id === selectedSponsorId);

  // Step 1 Validation -> Go to Step 2
  const handleProceedToStep2 = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!secretCode.trim()) {
      setErrorMessage("Veuillez saisir le Code d'Ouvrage Confidentiel pour continuer.");
      return;
    }
    if (!fullName.trim()) {
      setErrorMessage('Veuillez saisir votre nom complet.');
      return;
    }
    if (!email.trim() || !email.includes('@')) {
      setErrorMessage('Veuillez saisir une adresse email valide.');
      return;
    }
    if (!phone.trim()) {
      setErrorMessage('Veuillez renseigner votre numéro de téléphone.');
      return;
    }
    if (!city.trim()) {
      setErrorMessage('Veuillez indiquer votre ville de résidence.');
      return;
    }

    const sponsorTargetName = isCustomSponsor ? customSponsorName.trim() : (currentSponsorObj?.name || 'Sponsor Certifié');
    if (!sponsorTargetName) {
      setErrorMessage('Veuillez préciser à qui appartient le code promo que vous voulez scanner.');
      return;
    }

    setCurrentStep(2);
  };

  // Step 2 Submission -> Execute Unlock & Profile Setup
  const handleFinalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    const sponsorTargetName = isCustomSponsor
      ? customSponsorName.trim()
      : (currentSponsorObj?.name || 'Sponsor BFLV');

    const res = unlockSponsorQrCode({
      secretCode: secretCode.trim(),
      fullName: fullName.trim(),
      email: email.trim(),
      password: password || undefined,
      phone: phone.trim(),
      city: city.trim(),
      sponsorName: sponsorTargetName,
      sponsorId: isCustomSponsor ? undefined : selectedSponsorId,
      userType: selectedUserType,
    });

    if (!res.success) {
      setErrorMessage(res.message);
      setCurrentStep(1); // Return to step 1 to fix code
    } else {
      const aff = res.affiliate || currentSponsorObj || sponsorAffiliates[0];
      setUnlockedResult(aff);
      setCurrentStep(3);
      if (onSuccessUnlocked) {
        onSuccessUnlocked(aff);
      }
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md overflow-y-auto animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl max-w-xl w-full p-6 sm:p-8 border border-slate-200 shadow-2xl relative max-h-[92vh] flex flex-col justify-between my-auto">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-900 flex items-center justify-center transition-all cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Header Ribbon */}
        <div className="mb-5">
          <div className="flex items-center gap-2 mb-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-black bg-orange-600 text-white shadow-md shadow-orange-600/25 uppercase tracking-wide">
              <ShieldCheck className="w-3.5 h-3.5" />
              Accès Sécurisé & Anti-Fraude
            </span>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 text-amber-900 border border-amber-300">
              <Lock className="w-3 h-3 text-amber-700" />
              Code d'Ouvrage Exigé
            </span>
          </div>

          <h2 className="text-xl sm:text-2xl font-black text-slate-900 leading-tight">
            Déverrouiller le QR Code Promo Sponsor (-10%)
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Le QR Code est confidentiel. Renseignez votre Code d'Ouvrage et vos informations pour activer votre réduction.
          </p>

          {/* Progress Indicator */}
          <div className="grid grid-cols-3 gap-2 mt-4">
            <div
              className={`h-1.5 rounded-full transition-all ${
                currentStep >= 1 ? 'bg-orange-600' : 'bg-slate-200'
              }`}
            />
            <div
              className={`h-1.5 rounded-full transition-all ${
                currentStep >= 2 ? 'bg-orange-600' : 'bg-slate-200'
              }`}
            />
            <div
              className={`h-1.5 rounded-full transition-all ${
                currentStep === 3 ? 'bg-emerald-500' : 'bg-slate-200'
              }`}
            />
          </div>
        </div>

        {/* Error Alert */}
        {errorMessage && (
          <div className="mb-4 p-3.5 bg-rose-50 border border-rose-200 text-rose-800 text-xs rounded-2xl flex items-start gap-2.5">
            <AlertTriangle className="w-4 h-4 flex-shrink-0 text-rose-600 mt-0.5" />
            <div>
              <strong className="block font-bold">Accès non autorisé :</strong>
              <span>{errorMessage}</span>
            </div>
          </div>
        )}

        {/* STEP 1: CODE D'OUVRAGE & COORDONNÉES + CHOIX DU SPONSOR */}
        {currentStep === 1 && (
          <form onSubmit={handleProceedToStep2} className="space-y-4 overflow-y-auto pr-1 max-h-[60vh]">
            {/* Secret Code Input (Protected & Masked) */}
            <div className="bg-gradient-to-r from-orange-50 to-amber-50 p-4 rounded-2xl border border-orange-200 shadow-xs">
              <label className="block text-xs font-black text-orange-950 uppercase mb-1 flex items-center justify-between">
                <span className="flex items-center gap-1.5">
                  <KeyRound className="w-4 h-4 text-orange-600" />
                  Code d'Ouvrage Confidentiel Requis *
                </span>
                <span className="text-[10px] text-orange-800 font-bold bg-orange-200/70 px-2 py-0.5 rounded-md">
                  Clé Maître
                </span>
              </label>
              <p className="text-[11px] text-orange-800/80 mb-2.5">
                Délivré exclusivement par <strong>Modi Fall (Fondateur BFLV)</strong> ou transmis par un sponsor certifié.
              </p>

              <div className="relative">
                <input
                  type={showSecretCode ? 'text' : 'password'}
                  value={secretCode}
                  onChange={(e) => setSecretCode(e.target.value)}
                  placeholder="Entrez votre Code d'Ouvrage Secret..."
                  className="w-full pl-4 pr-11 py-3 rounded-xl bg-white border border-orange-300 text-sm font-mono font-black text-orange-950 focus:ring-2 focus:ring-orange-600 focus:outline-hidden tracking-wider uppercase"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowSecretCode(!showSecretCode)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-orange-600 p-1 cursor-pointer"
                >
                  {showSecretCode ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* User Identity Info */}
            <div className="space-y-3">
              <h3 className="text-xs font-black text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                <UserCheck className="w-3.5 h-3.5 text-orange-600" />
                <span>Vos Coordonnées Obligatoires</span>
              </h3>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                  Nom et Prénom *
                </label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="ex: Amadou Diallo"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs sm:text-sm text-slate-900 focus:ring-2 focus:ring-orange-500 focus:outline-hidden"
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1 flex items-center gap-1">
                    <Mail className="w-3 h-3 text-slate-400" />
                    <span>Adresse E-mail *</span>
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="amadou@gmail.com"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs sm:text-sm text-slate-900 focus:ring-2 focus:ring-orange-500 focus:outline-hidden"
                    required
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1 flex items-center gap-1">
                    <Phone className="w-3 h-3 text-slate-400" />
                    <span>Numéro de Téléphone *</span>
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+33 6 12 34 56 78 / +221 77..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs sm:text-sm text-slate-900 focus:ring-2 focus:ring-orange-500 focus:outline-hidden"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1 flex items-center gap-1">
                    <Lock className="w-3 h-3 text-slate-400" />
                    <span>Mot de Passe du Compte *</span>
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full pl-3.5 pr-9 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs sm:text-sm text-slate-900 focus:ring-2 focus:ring-orange-500 focus:outline-hidden"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1 flex items-center gap-1">
                    <MapPin className="w-3 h-3 text-slate-400" />
                    <span>Votre Ville de Résidence *</span>
                  </label>
                  <input
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="Marseille, Paris, Dakar, Thiès..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs sm:text-sm text-slate-900 focus:ring-2 focus:ring-orange-500 focus:outline-hidden"
                    required
                  />
                </div>
              </div>
            </div>

            {/* Mandatory Question: À qui appartient le code promo qu'il veut scanner ? */}
            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200">
              <label className="block text-xs font-black text-slate-900 uppercase mb-1.5 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-orange-600" />
                <span>À qui appartient le code promo que vous voulez scanner ? *</span>
              </label>
              <p className="text-[11px] text-slate-500 mb-3">
                Sélectionnez l'influenceur, créateur ou boutique certifiée partenaire de la campagne :
              </p>

              <div className="space-y-2">
                {sponsorAffiliates.slice(0, 3).map((aff) => (
                  <label
                    key={aff.id}
                    onClick={() => {
                      setSelectedSponsorId(aff.id);
                      setIsCustomSponsor(false);
                    }}
                    className={`flex items-center justify-between p-2.5 rounded-xl border cursor-pointer transition-all ${
                      !isCustomSponsor && selectedSponsorId === aff.id
                        ? 'bg-orange-50 border-orange-500 ring-2 ring-orange-500/20'
                        : 'bg-white border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <img
                        src={aff.avatar}
                        alt={aff.name}
                        className="w-8 h-8 rounded-lg object-cover"
                      />
                      <div>
                        <div className="text-xs font-bold text-slate-900">{aff.name}</div>
                        <div className="text-[10px] text-slate-500">{aff.channelName}</div>
                      </div>
                    </div>
                    <span className="font-mono text-xs font-black text-orange-600 bg-white px-2 py-0.5 rounded-md border border-orange-200">
                      {aff.promoCode} (-10%)
                    </span>
                  </label>
                ))}

                {/* Custom Sponsor Option */}
                <label
                  onClick={() => setIsCustomSponsor(true)}
                  className={`flex items-center justify-between p-2.5 rounded-xl border cursor-pointer transition-all ${
                    isCustomSponsor
                      ? 'bg-orange-50 border-orange-500 ring-2 ring-orange-500/20'
                      : 'bg-white border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center gap-2 text-xs font-bold text-slate-800">
                    <Store className="w-4 h-4 text-orange-600" />
                    <span>Autre Sponsor ou Commerce Partenaire</span>
                  </div>
                  <span className="text-[10px] text-slate-400 font-bold">Saisie manuelle</span>
                </label>

                {isCustomSponsor && (
                  <input
                    type="text"
                    value={customSponsorName}
                    onChange={(e) => setCustomSponsorName(e.target.value)}
                    placeholder="Précisez le nom du sponsor ou vendeur..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-orange-300 text-xs text-slate-900 focus:ring-2 focus:ring-orange-500 focus:outline-hidden"
                    required
                  />
                )}
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3.5 bg-orange-600 hover:bg-orange-700 text-white rounded-2xl text-xs sm:text-sm font-black shadow-lg shadow-orange-600/25 flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <span>Continuer vers l'Étape Finale (Votre Profil)</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        )}

        {/* STEP 2: DERNIÈRE ÉTAPE QUESTION (3 CHOIX CLAIRS & PROFESSIONNELS) */}
        {currentStep === 2 && (
          <form onSubmit={handleFinalSubmit} className="space-y-4">
            <div className="text-center mb-2">
              <span className="text-[11px] font-black text-orange-600 bg-orange-50 px-3 py-1 rounded-full border border-orange-200">
                QUESTION FINALE OBLIGATOIRE
              </span>
              <h3 className="text-base sm:text-lg font-black text-slate-900 mt-2">
                Quel est votre statut sur la plateforme BFLV Livraison ?
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Sélectionnez l'une des 3 options pour configurer votre accès et débloquer le QR Code :
              </p>
            </div>

            <div className="space-y-3">
              {/* Option 1: Client (Acheteur) */}
              <div
                onClick={() => setSelectedUserType('client')}
                className={`p-4 rounded-2xl border-2 transition-all cursor-pointer flex items-start gap-3.5 ${
                  selectedUserType === 'client'
                    ? 'border-orange-500 bg-orange-50/70 shadow-md ring-2 ring-orange-500/20'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${
                    selectedUserType === 'client'
                      ? 'bg-orange-600 text-white'
                      : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  <ShoppingBag className="w-5 h-5" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs sm:text-sm font-black text-slate-900">
                      1er Choix : Client (Acheteur)
                    </h4>
                    <span className="text-[10px] font-black text-orange-600 bg-orange-100 px-2 py-0.5 rounded-full">
                      -10% Immédiats
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                    Je souhaite commander des produits, plats, quincaillerie ou matériels avec livraison express à domicile ou au bureau.
                  </p>
                </div>
              </div>

              {/* Option 2: Entrepreneur (Vendeur) */}
              <div
                onClick={() => setSelectedUserType('entreprise')}
                className={`p-4 rounded-2xl border-2 transition-all cursor-pointer flex items-start gap-3.5 ${
                  selectedUserType === 'entreprise'
                    ? 'border-orange-500 bg-orange-50/70 shadow-md ring-2 ring-orange-500/20'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${
                    selectedUserType === 'entreprise'
                      ? 'bg-orange-600 text-white'
                      : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  <Store className="w-5 h-5" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs sm:text-sm font-black text-slate-900">
                      2ème Choix : Entrepreneur (Vendeur)
                    </h4>
                    <span className="text-[10px] font-black text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">
                      Boutique & Vente
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                    Je possède un commerce, un restaurant ou une activité et je souhaite vendre mes articles et recruter des livreurs agréés.
                  </p>
                </div>
              </div>

              {/* Option 3: Livreur (Travailleur) */}
              <div
                onClick={() => setSelectedUserType('livreur')}
                className={`p-4 rounded-2xl border-2 transition-all cursor-pointer flex items-start gap-3.5 ${
                  selectedUserType === 'livreur'
                    ? 'border-orange-500 bg-orange-50/70 shadow-md ring-2 ring-orange-500/20'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${
                    selectedUserType === 'livreur'
                      ? 'bg-orange-600 text-white'
                      : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  <Bike className="w-5 h-5" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs sm:text-sm font-black text-slate-900">
                      3ème Choix : Livreur (Travailleur)
                    </h4>
                    <span className="text-[10px] font-black text-amber-800 bg-amber-100 px-2 py-0.5 rounded-full">
                      Missions & Revenus
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                    Je souhaite effectuer des livraisons professionnelles sécurisées, postuler aux contrats et générer des revenus réguliers.
                  </p>
                </div>
              </div>
            </div>

            {/* Recap Badge */}
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between text-xs">
              <span className="text-slate-500">Sponsor ciblé :</span>
              <strong className="text-slate-900">
                {isCustomSponsor ? customSponsorName : (currentSponsorObj?.name || 'Sponsor Certifié')}
              </strong>
            </div>

            <div className="flex items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setCurrentStep(1)}
                className="px-4 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition-all cursor-pointer"
              >
                Retour
              </button>

              <button
                type="submit"
                className="flex-1 py-3.5 bg-gradient-to-r from-orange-600 to-amber-500 hover:from-orange-700 hover:to-amber-600 text-white rounded-xl text-xs sm:text-sm font-black shadow-lg shadow-orange-600/25 flex items-center justify-center gap-2 transition-all cursor-pointer"
              >
                <Unlock className="w-4 h-4" />
                <span>Valider & Déverrouiller le QR Code (-10%)</span>
              </button>
            </div>
          </form>
        )}

        {/* STEP 3: SUCCÈS - QR CODE DÉVERROUILLÉ & SCAN RÉUSSI */}
        {currentStep === 3 && unlockedResult && (
          <div className="text-center py-2 space-y-4 animate-in fade-in zoom-in duration-300">
            <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 mx-auto flex items-center justify-center shadow-lg shadow-emerald-500/20">
              <CheckCircle2 className="w-8 h-8" />
            </div>

            <div>
              <span className="inline-block text-[11px] font-black text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200 mb-1.5 uppercase">
                Accès Validé sous Sceau Sécurisé
              </span>
              <h3 className="text-xl sm:text-2xl font-black text-slate-900">
                QR Code Déverrouillé avec Succès !
              </h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1">
                Félicitations <strong>{fullName}</strong>. Votre profil <strong>{selectedUserType.toUpperCase()}</strong> est activé et la réduction de -10% avec <strong>{unlockedResult.name}</strong> est validée !
              </p>
            </div>

            {/* Unlocked QR Code Display */}
            <div className="bg-white p-4 sm:p-5 rounded-3xl border-2 border-orange-500 shadow-xl max-w-xs mx-auto">
              <div className="flex items-center justify-center gap-2 mb-2">
                <Percent className="w-4 h-4 text-orange-600" />
                <span className="text-xs font-black text-slate-900 uppercase">
                  {unlockedResult.name}
                </span>
              </div>

              {/* Genuine Real Scannable QR Code */}
              <div className="flex justify-center p-2 bg-white rounded-2xl">
                <QRCodeSVG
                  value={`https://bflv-livraison.app/promo?code=${encodeURIComponent(unlockedResult.promoCode)}&sponsor=${encodeURIComponent(unlockedResult.name)}&discount=10&claimedBy=${encodeURIComponent(fullName)}&role=${encodeURIComponent(selectedUserType)}`}
                  size={180}
                  level="H"
                  includeMargin={true}
                  imageSettings={{
                    src: "https://images.unsplash.com/photo-1526367790999-0150786686a2?w=100&auto=format&fit=crop&q=80",
                    x: undefined,
                    y: undefined,
                    height: 32,
                    width: 32,
                    excavate: true,
                  }}
                />
              </div>

              <div className="bg-slate-900 text-white py-1.5 px-3 rounded-xl font-mono text-xs font-black tracking-wider mt-3 flex items-center justify-between">
                <span>{unlockedResult.promoCode}</span>
                <span className="text-orange-400">-10% ACTIF</span>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              <button
                onClick={() => {
                  onClose();
                  navigateTo(
                    selectedUserType === 'client'
                      ? 'cart'
                      : selectedUserType === 'entreprise'
                      ? 'enterprise_space'
                      : 'driver_space'
                  );
                }}
                className="w-full py-3 bg-orange-600 hover:bg-orange-700 text-white rounded-xl text-xs font-black shadow-lg shadow-orange-600/25 transition-all cursor-pointer"
              >
                {selectedUserType === 'client'
                  ? 'Voir Mon Panier (-10% Appliqués)'
                  : selectedUserType === 'entreprise'
                  ? 'Accéder à Mon Espace Entreprise'
                  : 'Accéder aux Missions de Livraison'}
              </button>

              <button
                onClick={onClose}
                className="w-full py-3 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-bold transition-all cursor-pointer"
              >
                Fermer & Explorer BFLV
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
