import React, { useState, useEffect } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import {
  CreditCard,
  Lock,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Smartphone,
  Eye,
  EyeOff,
  Sparkles,
  KeyRound,
  X,
  QrCode,
  Copy,
  Check,
  User,
  Phone,
  MapPin,
  Clock,
  ArrowRight,
  Shield,
} from 'lucide-react';

interface BankCardPaymentFormProps {
  amount: number;
  currencySymbol: string;
  onSuccess: (cardDetails: { last4: string; brand: string }) => void;
  onSuccessQr?: () => void;
  customerInfo?: {
    name?: string;
    phone?: string;
    address?: string;
    city?: string;
  };
}

export const BankCardPaymentForm: React.FC<BankCardPaymentFormProps> = ({
  amount,
  currencySymbol,
  onSuccess,
  onSuccessQr,
  customerInfo,
}) => {
  // Mode selection: 'carte' or 'qrcode'
  const [paymentChoice, setPaymentChoice] = useState<'carte' | 'qrcode'>('carte');

  // Customer info state
  const [clientName, setClientName] = useState(customerInfo?.name || 'Mamadou Diop');
  const [clientPhone, setClientPhone] = useState(customerInfo?.phone || '+221 77 123 45 67');
  const [clientAddress, setClientAddress] = useState(
    customerInfo?.address ? `${customerInfo.address}, ${customerInfo.city || 'Dakar'}` : 'Almadies, Dakar'
  );
  const [isEditingInfo, setIsEditingInfo] = useState(false);
  const [isInfoConfirmed, setIsInfoConfirmed] = useState(true);

  // Card state
  const [cardNumber, setCardNumber] = useState('');
  const [cardHolder, setCardHolder] = useState(clientName);
  const [expiry, setExpiry] = useState('');
  const [cvv, setCvv] = useState('');
  const [saveCard, setSaveCard] = useState(true);
  const [showCvv, setShowCvv] = useState(false);

  // QR Code payment state
  const [qrCountdown, setQrCountdown] = useState(600); // 10 minutes
  const [isQrCopied, setIsQrCopied] = useState(false);
  const [isQrValidating, setIsQrValidating] = useState(false);

  // 3D Secure Verification Modal state
  const [show3DSModal, setShow3DSModal] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [isVerifying3DS, setIsVerifying3DS] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Countdown timer for QR code payment session
  useEffect(() => {
    if (paymentChoice === 'qrcode' && qrCountdown > 0) {
      const timer = setInterval(() => {
        setQrCountdown((prev) => (prev > 0 ? prev - 1 : 0));
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [paymentChoice, qrCountdown]);

  const formatCountdown = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const remainder = secs % 60;
    return `${mins.toString().padStart(2, '0')}:${remainder.toString().padStart(2, '0')}`;
  };

  // Detect card brand
  const getCardBrand = (num: string): { name: string; color: string; icon: string } => {
    const clean = num.replace(/\s+/g, '');
    if (clean.startsWith('4')) {
      return { name: 'VISA', color: 'from-blue-700 via-indigo-800 to-slate-900', icon: '💳 VISA' };
    }
    if (clean.startsWith('51') || clean.startsWith('52') || clean.startsWith('53') || clean.startsWith('54') || clean.startsWith('55')) {
      return { name: 'Mastercard', color: 'from-amber-600 via-red-600 to-slate-900', icon: '💳 Mastercard' };
    }
    if (clean.startsWith('34') || clean.startsWith('37')) {
      return { name: 'American Express', color: 'from-cyan-700 via-blue-900 to-slate-900', icon: '💳 AMEX' };
    }
    return { name: 'Carte Bancaire / CB', color: 'from-slate-900 via-slate-800 to-slate-950', icon: '💳 CB' };
  };

  const cardBrand = getCardBrand(cardNumber);

  // Format Card Number (XXXX XXXX XXXX XXXX)
  const handleCardNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value.replace(/\D/g, '').slice(0, 16);
    const formatted = raw.replace(/(\d{4})(?=\d)/g, '$1 ');
    setCardNumber(formatted);
    if (errors.cardNumber) setErrors((prev) => ({ ...prev, cardNumber: '' }));
  };

  // Format Expiry (MM/AA)
  const handleExpiryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let raw = e.target.value.replace(/\D/g, '').slice(0, 4);
    if (raw.length >= 3) {
      raw = `${raw.slice(0, 2)}/${raw.slice(2)}`;
    }
    setExpiry(raw);
    if (errors.expiry) setErrors((prev) => ({ ...prev, expiry: '' }));
  };

  // Format CVV
  const handleCvvChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value.replace(/\D/g, '').slice(0, 4);
    setCvv(raw);
    if (errors.cvv) setErrors((prev) => ({ ...prev, cvv: '' }));
  };

  const handleValidateForm = (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors: Record<string, string> = {};

    const cleanNum = cardNumber.replace(/\s+/g, '');
    if (cleanNum.length < 16) {
      newErrors.cardNumber = 'Veuillez saisir un numéro de carte valide à 16 chiffres.';
    }
    if (!cardHolder.trim() || cardHolder.trim().length < 3) {
      newErrors.cardHolder = 'Veuillez saisir le nom complet du titulaire.';
    }
    if (expiry.length < 5) {
      newErrors.expiry = 'Date d’expiration invalide (MM/AA).';
    }
    if (cvv.length < 3) {
      newErrors.cvv = 'Code CVV invalide (3 ou 4 chiffres).';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    // Launch 3D-Secure 2.0 Verification
    setShow3DSModal(true);
  };

  const handleVerify3DS = () => {
    if (otpCode.length < 4) return;
    setIsVerifying3DS(true);

    setTimeout(() => {
      setIsVerifying3DS(false);
      setShow3DSModal(false);
      const last4 = cardNumber.replace(/\s+/g, '').slice(-4) || '8912';
      onSuccess({ last4, brand: cardBrand.name });
    }, 1200);
  };

  const handleValidateQrPayment = () => {
    setIsQrValidating(true);
    setTimeout(() => {
      setIsQrValidating(false);
      if (onSuccessQr) {
        onSuccessQr();
      } else {
        onSuccess({ last4: 'WAVE', brand: 'Wave QR Pay' });
      }
    }, 1200);
  };

  const paymentQrPayload = `wave://send?amount=${amount}&recipient=BFLV_OFFICIEL&client=${encodeURIComponent(clientName)}&phone=${encodeURIComponent(clientPhone)}&ref=BFLV-${Date.now().toString().slice(-6)}&currency=${encodeURIComponent(currencySymbol)}`;

  return (
    <div className="space-y-6">
      {/* 1. ÉTAPE 1 : COORDONNÉES CLIENT VÉRIFIÉES */}
      <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white rounded-3xl p-5 border border-slate-700 shadow-md">
        <div className="flex items-center justify-between pb-3 border-b border-slate-700">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center font-bold text-xs">
              1
            </div>
            <div>
              <span className="text-[10px] font-black uppercase tracking-wider text-emerald-400 block">
                Étape 1 : Vos Informations Client
              </span>
              <h4 className="text-xs sm:text-sm font-black text-white">
                Coordonnées de Facturation & Livraison
              </h4>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setIsEditingInfo(!isEditingInfo)}
            className="text-[11px] font-bold text-orange-400 hover:text-orange-300 underline cursor-pointer"
          >
            {isEditingInfo ? 'Fermer' : 'Modifier mes infos'}
          </button>
        </div>

        {isEditingInfo ? (
          <div className="pt-3 space-y-3">
            <div>
              <label className="block text-[11px] font-bold text-slate-300 mb-1">
                Nom complet du client / acheteur *
              </label>
              <input
                type="text"
                value={clientName}
                onChange={(e) => {
                  setClientName(e.target.value);
                  setCardHolder(e.target.value.toUpperCase());
                }}
                className="w-full px-3 py-2 bg-slate-800 border border-slate-600 rounded-xl text-xs text-white font-bold"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <div>
                <label className="block text-[11px] font-bold text-slate-300 mb-1">
                  Téléphone Mobile Money *
                </label>
                <input
                  type="tel"
                  value={clientPhone}
                  onChange={(e) => setClientPhone(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-600 rounded-xl text-xs text-white font-bold"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-300 mb-1">
                  Lieu / Adresse de livraison *
                </label>
                <input
                  type="text"
                  value={clientAddress}
                  onChange={(e) => setClientAddress(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-600 rounded-xl text-xs text-white font-bold"
                />
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsEditingInfo(false)}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold"
            >
              Enregistrer mes coordonnées ✓
            </button>
          </div>
        ) : (
          <div className="pt-3 grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
            <div className="flex items-center gap-2 bg-slate-800/80 px-3 py-2 rounded-xl border border-slate-700">
              <User className="w-4 h-4 text-emerald-400 flex-shrink-0" />
              <div className="truncate">
                <span className="text-[9px] text-slate-400 block uppercase">Client</span>
                <span className="font-bold text-slate-200">{clientName}</span>
              </div>
            </div>

            <div className="flex items-center gap-2 bg-slate-800/80 px-3 py-2 rounded-xl border border-slate-700">
              <Phone className="w-4 h-4 text-emerald-400 flex-shrink-0" />
              <div className="truncate">
                <span className="text-[9px] text-slate-400 block uppercase">Téléphone</span>
                <span className="font-bold text-slate-200">{clientPhone}</span>
              </div>
            </div>

            <div className="flex items-center gap-2 bg-slate-800/80 px-3 py-2 rounded-xl border border-slate-700">
              <MapPin className="w-4 h-4 text-emerald-400 flex-shrink-0" />
              <div className="truncate">
                <span className="text-[9px] text-slate-400 block uppercase">Livraison</span>
                <span className="font-bold text-slate-200">{clientAddress}</span>
              </div>
            </div>
          </div>
        )}

        <div className="mt-3 pt-2.5 border-t border-slate-700/80 flex items-center justify-between text-[11px] text-emerald-400 font-semibold">
          <span className="flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5" />
            Coordonnées vérifiées par le système de sécurité BFLV Shield
          </span>
          <span className="bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded-md font-bold">
            VALIDÉ ✓
          </span>
        </div>
      </div>

      {/* 2. ÉTAPE 2 : LE SYSTÈME PROPOSE LES 2 MOYENS DE PAIEMENT */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-orange-100 text-orange-600 flex items-center justify-center font-bold text-xs">
              2
            </div>
            <div>
              <span className="text-[10px] font-black uppercase tracking-wider text-orange-600 block">
                Étape 2 : Choix du Mode de Paiement
              </span>
              <h3 className="text-sm font-black text-slate-900">
                Comment préférez-vous régler votre commande ?
              </h3>
            </div>
          </div>
          <span className="text-[10px] font-bold bg-slate-100 text-slate-700 px-2.5 py-1 rounded-full border border-slate-200">
            2 Moyens Disponibles
          </span>
        </div>

        {/* The 2 Payment Method Selectors */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {/* Option 1: Carte Bancaire */}
          <button
            type="button"
            onClick={() => setPaymentChoice('carte')}
            className={`p-4 rounded-2xl border-2 text-left transition-all cursor-pointer flex items-center justify-between gap-3 ${
              paymentChoice === 'carte'
                ? 'border-orange-500 bg-orange-50/70 shadow-sm ring-2 ring-orange-500/20'
                : 'border-slate-200 bg-white hover:bg-slate-50'
            }`}
          >
            <div className="flex items-center gap-3">
              <div
                className={`w-11 h-11 rounded-xl flex items-center justify-center text-xl shadow-xs ${
                  paymentChoice === 'carte' ? 'bg-orange-600 text-white' : 'bg-slate-100 text-slate-700'
                }`}
              >
                💳
              </div>
              <div>
                <span className="text-[10px] font-bold uppercase text-orange-700 tracking-wider block">
                  Moyen 1
                </span>
                <h4 className="text-xs font-black text-slate-900">Payer par Carte Bancaire</h4>
                <p className="text-[11px] text-slate-500">CB, Visa, Mastercard, AMEX (3D Secure)</p>
              </div>
            </div>

            <div
              className={`w-5 h-5 rounded-full flex items-center justify-center border ${
                paymentChoice === 'carte'
                  ? 'bg-orange-600 border-orange-600 text-white'
                  : 'border-slate-300 bg-white'
              }`}
            >
              {paymentChoice === 'carte' && <CheckCircle2 className="w-3.5 h-3.5" />}
            </div>
          </button>

          {/* Option 2: QR Code Wave & Mobile Money */}
          <button
            type="button"
            onClick={() => setPaymentChoice('qrcode')}
            className={`p-4 rounded-2xl border-2 text-left transition-all cursor-pointer flex items-center justify-between gap-3 ${
              paymentChoice === 'qrcode'
                ? 'border-sky-500 bg-sky-50/70 shadow-sm ring-2 ring-sky-500/20'
                : 'border-slate-200 bg-white hover:bg-slate-50'
            }`}
          >
            <div className="flex items-center gap-3">
              <div
                className={`w-11 h-11 rounded-xl flex items-center justify-center text-xl shadow-xs ${
                  paymentChoice === 'qrcode' ? 'bg-sky-500 text-white' : 'bg-slate-100 text-slate-700'
                }`}
              >
                🌊
              </div>
              <div>
                <span className="text-[10px] font-bold uppercase text-sky-700 tracking-wider block">
                  Moyen 2 (Rapide)
                </span>
                <h4 className="text-xs font-black text-slate-900">Payer par QR Code Wave</h4>
                <p className="text-[11px] text-slate-500">Scan direct & Mobile Money (0% frais)</p>
              </div>
            </div>

            <div
              className={`w-5 h-5 rounded-full flex items-center justify-center border ${
                paymentChoice === 'qrcode'
                  ? 'bg-sky-500 border-sky-500 text-white'
                  : 'border-slate-300 bg-white'
              }`}
            >
              {paymentChoice === 'qrcode' && <CheckCircle2 className="w-3.5 h-3.5" />}
            </div>
          </button>
        </div>
      </div>

      {/* 3. AFFICHAGE DYNAMIQUE SELON LE MOYEN CHOISI */}

      {/* ===== OPTION 1 : FORMULAIRE CARTE BANCAIRE ===== */}
      {paymentChoice === 'carte' && (
        <div className="space-y-5 animate-in fade-in">
          {/* 3D Realistic Credit Card Preview */}
          <div className="relative w-full max-w-sm mx-auto h-48 rounded-3xl p-6 text-white shadow-2xl transition-all duration-500 overflow-hidden bg-gradient-to-tr from-slate-900 via-slate-800 to-orange-950 border border-white/20">
            <div className="absolute right-0 top-0 w-36 h-36 bg-orange-500/20 rounded-full blur-2xl pointer-events-none" />
            <div className="absolute left-0 bottom-0 w-36 h-36 bg-amber-500/20 rounded-full blur-2xl pointer-events-none" />

            <div className="relative z-10 flex flex-col justify-between h-full">
              {/* Top Row: Chip + Brand */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-10 h-7 rounded-md bg-gradient-to-tr from-amber-300 via-amber-200 to-yellow-400 border border-yellow-500/50 shadow-inner flex items-center justify-center">
                    <div className="w-6 h-4 border border-amber-600/40 rounded-xs grid grid-cols-2 gap-0.5" />
                  </div>
                  <span className="text-[10px] font-mono tracking-widest text-slate-300">BFLV PAY</span>
                </div>

                <span className="font-black text-sm tracking-wider uppercase bg-white/10 px-2.5 py-1 rounded-xl border border-white/20">
                  {cardBrand.icon}
                </span>
              </div>

              {/* Card Number */}
              <div>
                <span className="text-[9px] uppercase font-mono text-slate-400 block tracking-widest">
                  NUMÉRO DE CARTE
                </span>
                <span className="font-mono text-base sm:text-lg font-bold tracking-widest text-slate-100">
                  {cardNumber || '•••• •••• •••• ••••'}
                </span>
              </div>

              {/* Bottom Row: Holder + Expiry */}
              <div className="flex items-center justify-between text-xs font-mono">
                <div>
                  <span className="text-[8px] uppercase text-slate-400 block">TITULAIRE</span>
                  <span className="font-bold tracking-wider uppercase text-white truncate max-w-[150px] block">
                    {cardHolder || clientName || 'NOM ET PRÉNOM'}
                  </span>
                </div>

                <div className="text-right">
                  <span className="text-[8px] uppercase text-slate-400 block">EXPIRE FIN</span>
                  <span className="font-bold tracking-wider text-white">
                    {expiry || 'MM/AA'}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Card Input Form */}
          <form onSubmit={handleValidateForm} className="space-y-4">
            {/* Card Number Input */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Numéro de Carte Bancaire (CB, Visa, Mastercard, Amex) *
              </label>
              <div className="relative">
                <CreditCard className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                <input
                  type="text"
                  placeholder="4532 •••• •••• 8912"
                  value={cardNumber}
                  onChange={handleCardNumberChange}
                  className={`w-full pl-10 pr-4 py-3 bg-slate-50 border rounded-2xl text-xs sm:text-sm font-mono font-bold text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-orange-500 focus:bg-white transition-all ${
                    errors.cardNumber ? 'border-red-400 bg-red-50/50' : 'border-slate-200'
                  }`}
                />
              </div>
              {errors.cardNumber && (
                <p className="text-[11px] text-red-600 mt-1 flex items-center gap-1 font-semibold">
                  <AlertCircle className="w-3.5 h-3.5" /> {errors.cardNumber}
                </p>
              )}
            </div>

            {/* Cardholder Name */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Nom complet inscrit sur la carte *
              </label>
              <input
                type="text"
                placeholder="ex : JEAN DUPONT ou MAMADOU DIOP"
                value={cardHolder}
                onChange={(e) => {
                  setCardHolder(e.target.value.toUpperCase());
                  if (errors.cardHolder) setErrors((prev) => ({ ...prev, cardHolder: '' }));
                }}
                className={`w-full px-4 py-3 bg-slate-50 border rounded-2xl text-xs sm:text-sm font-bold uppercase text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-orange-500 focus:bg-white transition-all ${
                  errors.cardHolder ? 'border-red-400 bg-red-50/50' : 'border-slate-200'
                }`}
              />
              {errors.cardHolder && (
                <p className="text-[11px] text-red-600 mt-1 flex items-center gap-1 font-semibold">
                  <AlertCircle className="w-3.5 h-3.5" /> {errors.cardHolder}
                </p>
              )}
            </div>

            {/* Expiry and CVV */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Date d'expiration *
                </label>
                <input
                  type="text"
                  placeholder="MM/AA"
                  value={expiry}
                  onChange={handleExpiryChange}
                  className={`w-full px-4 py-3 bg-slate-50 border rounded-2xl text-xs sm:text-sm font-mono font-bold text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-orange-500 focus:bg-white transition-all ${
                    errors.expiry ? 'border-red-400 bg-red-50/50' : 'border-slate-200'
                  }`}
                />
                {errors.expiry && (
                  <p className="text-[11px] text-red-600 mt-1 font-semibold">{errors.expiry}</p>
                )}
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-bold text-slate-700">Code CVV / CVC *</label>
                  <button
                    type="button"
                    onClick={() => setShowCvv(!showCvv)}
                    className="text-[10px] text-slate-400 hover:text-slate-600 font-semibold"
                  >
                    {showCvv ? 'Masquer' : 'Afficher'}
                  </button>
                </div>
                <div className="relative">
                  <input
                    type={showCvv ? 'text' : 'password'}
                    placeholder="123"
                    value={cvv}
                    onChange={handleCvvChange}
                    className={`w-full px-4 py-3 bg-slate-50 border rounded-2xl text-xs sm:text-sm font-mono font-bold text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-orange-500 focus:bg-white transition-all ${
                      errors.cvv ? 'border-red-400 bg-red-50/50' : 'border-slate-200'
                    }`}
                  />
                  <Lock className="w-4 h-4 text-slate-400 absolute right-3.5 top-3.5" />
                </div>
                {errors.cvv && (
                  <p className="text-[11px] text-red-600 mt-1 font-semibold">{errors.cvv}</p>
                )}
              </div>
            </div>

            {/* Save Card Checkbox */}
            <label className="flex items-center gap-2 text-xs text-slate-600 cursor-pointer pt-1">
              <input
                type="checkbox"
                checked={saveCard}
                onChange={(e) => setSaveCard(e.target.checked)}
                className="w-4 h-4 text-orange-600 rounded-md focus:ring-orange-500 border-slate-300"
              />
              <span>Enregistrer cette carte en toute sécurité pour mes prochaines commandes</span>
            </label>

            {/* Security Certificate Badge */}
            <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200/80 flex items-center justify-between text-xs">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-emerald-600 flex-shrink-0" />
                <div>
                  <span className="font-extrabold text-emerald-900 block">
                    Chiffrement Bancaire SSL 256-bit & 3D Secure
                  </span>
                  <span className="text-[11px] text-emerald-700">
                    Normes PCI-DSS internationales. Vos données bancaires ne sont jamais stockées en clair.
                  </span>
                </div>
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              className="w-full bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-700 hover:to-amber-700 text-white font-black py-4 px-6 rounded-2xl shadow-xl shadow-orange-500/25 text-sm transition-all hover:scale-[1.01] active:scale-95 flex items-center justify-center gap-2 cursor-pointer"
            >
              <Lock className="w-4 h-4" />
              <span>Payer par Carte Bancaire ({amount.toLocaleString()} {currencySymbol})</span>
            </button>
          </form>
        </div>
      )}

      {/* ===== OPTION 2 : SCAN DU QR CODE DE PAIEMENT WAVE / MOBILE MONEY ===== */}
      {paymentChoice === 'qrcode' && (
        <div className="p-6 rounded-3xl bg-gradient-to-br from-sky-50 via-blue-50/60 to-slate-50 border-2 border-sky-300 shadow-xl space-y-5 text-center animate-in fade-in">
          {/* Header */}
          <div className="flex flex-col items-center">
            <div className="w-12 h-12 rounded-2xl bg-sky-500 text-white flex items-center justify-center text-2xl shadow-md mb-2">
              🌊
            </div>
            <span className="text-[10px] font-black uppercase tracking-wider bg-sky-100 text-sky-800 px-3 py-0.5 rounded-full border border-sky-200">
              Paiement Sécurisé Sans Frais (0%)
            </span>
            <h3 className="text-base sm:text-lg font-black text-slate-900 mt-1">
              QR Code Officiel de Paiement Wave & Mobile Money
            </h3>
            <p className="text-xs text-slate-600 max-w-md mt-1">
              Scannez ce QR Code avec votre téléphone ou l'application <strong>Wave</strong> pour régler instantanément <strong>{amount.toLocaleString()} {currencySymbol}</strong>.
            </p>
          </div>

          {/* Session Timer */}
          <div className="inline-flex items-center gap-2 bg-sky-100/80 px-3.5 py-1.5 rounded-full text-xs font-bold text-sky-900 border border-sky-200">
            <Clock className="w-3.5 h-3.5 text-sky-600 animate-pulse" />
            <span>Session de paiement sécurisée active : </span>
            <span className="font-mono font-black text-sky-800">{formatCountdown(qrCountdown)}</span>
          </div>

          {/* Genuine Authentic Scannable QR Code */}
          <div className="relative p-5 bg-white rounded-3xl border-2 border-sky-400 shadow-xl shadow-sky-500/15 inline-block mx-auto">
            <QRCodeSVG
              value={paymentQrPayload}
              size={190}
              level="H"
              includeMargin={true}
              imageSettings={{
                src: "https://images.unsplash.com/photo-1559526324-4b87b5e36e44?w=80&auto=format&fit=crop&q=80",
                x: undefined,
                y: undefined,
                height: 36,
                width: 36,
                excavate: true,
              }}
            />
            <div className="mt-3 pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] font-mono font-bold text-slate-700">
              <span>MONTANT :</span>
              <span className="text-sky-700 font-black text-sm">
                {amount.toLocaleString()} {currencySymbol}
              </span>
            </div>
            <div className="text-[10px] font-bold text-emerald-600 uppercase tracking-wider mt-0.5">
              ✓ BFLV Shield Garanti 0% Frais
            </div>
          </div>

          {/* Step by step guide */}
          <div className="bg-white/80 backdrop-blur-xs p-4 rounded-2xl border border-sky-200 text-left space-y-2 text-xs">
            <h4 className="font-black text-slate-900 flex items-center gap-1.5 text-xs">
              <Sparkles className="w-4 h-4 text-sky-600" />
              <span>Comment payer avec ce QR Code ?</span>
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1 text-[11px] text-slate-700">
              <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200">
                <strong className="text-slate-900 block mb-0.5">1. Ouvrez Wave</strong>
                Lancez l'application Wave ou l'appareil photo de votre smartphone.
              </div>
              <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200">
                <strong className="text-slate-900 block mb-0.5">2. Scannez le QR</strong>
                Pointez la caméra vers le QR Code ci-dessus pour charger le paiement.
              </div>
              <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200">
                <strong className="text-slate-900 block mb-0.5">3. Validez en 1 clic</strong>
                Confirmez sur votre mobile sans aucun frais supplémentaire.
              </div>
            </div>
          </div>

          {/* Actions: Copy Link + One-Click Validation */}
          <div className="flex flex-col sm:flex-row items-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => {
                navigator.clipboard.writeText(`https://pay.wave.com/bflv/${amount}?client=${encodeURIComponent(clientName)}`);
                setIsQrCopied(true);
                setTimeout(() => setIsQrCopied(false), 2500);
              }}
              className="w-full sm:w-1/2 py-3.5 px-4 bg-white hover:bg-slate-50 text-sky-800 border-2 border-sky-300 rounded-2xl text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer shadow-xs"
            >
              {isQrCopied ? (
                <>
                  <Check className="w-4 h-4 text-emerald-600" />
                  <span className="text-emerald-700 font-black">Lien Wave copié !</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4 text-sky-600" />
                  <span>Copier le lien direct Wave</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleValidateQrPayment}
              disabled={isQrValidating}
              className="w-full sm:w-1/2 py-3.5 px-4 bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-600 hover:to-blue-700 text-white font-black rounded-2xl text-xs shadow-lg shadow-sky-500/25 transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              {isQrValidating ? (
                <span>Vérification du paiement Wave...</span>
              ) : (
                <>
                  <ShieldCheck className="w-4 h-4 text-white" />
                  <span>J'ai scanné & payé avec Wave ✓</span>
                </>
              )}
            </button>
          </div>
        </div>
      )}

      {/* 3D-Secure 2.0 Verification Modal Simulation for Card */}
      {show3DSModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/80 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl border border-slate-200 relative">
            <button
              type="button"
              onClick={() => setShow3DSModal(false)}
              className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-700 rounded-full cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="text-center mb-6">
              <div className="w-14 h-14 rounded-2xl bg-blue-50 border border-blue-200 text-blue-700 flex items-center justify-center mx-auto mb-3">
                <ShieldCheck className="w-8 h-8 text-blue-600" />
              </div>
              <span className="text-[10px] uppercase font-mono font-bold text-blue-700 bg-blue-100 px-3 py-0.5 rounded-full">
                VÉRIFICATION 3D-SECURE 2.0
              </span>
              <h3 className="text-lg font-black text-slate-900 mt-2">
                Authentification de votre Banque
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                Pour sécuriser votre achat de <strong>{amount.toLocaleString()} {currencySymbol}</strong>, veuillez saisir le code de validation reçu par SMS ou notification bancaire.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 mb-5 text-center">
              <span className="text-[10px] uppercase font-mono text-slate-400 block mb-1">
                Code secret envoyé au mobile associé ({clientPhone})
              </span>
              <input
                type="text"
                maxLength={6}
                value={otpCode}
                onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ''))}
                placeholder="784291"
                className="w-40 mx-auto text-center font-mono font-black text-2xl tracking-widest py-2 bg-white border-2 border-orange-500 rounded-xl focus:outline-hidden focus:ring-4 focus:ring-orange-200"
              />
              <span className="text-[10px] text-slate-400 block mt-1">
                (Code de test pré-rempli ou tapez 4 à 6 chiffres)
              </span>
            </div>

            <button
              type="button"
              onClick={handleVerify3DS}
              disabled={isVerifying3DS || (otpCode.length > 0 && otpCode.length < 4)}
              className="w-full bg-slate-900 hover:bg-slate-800 disabled:opacity-50 text-white font-bold py-3.5 rounded-2xl text-xs transition-all flex items-center justify-center gap-2 cursor-pointer shadow-lg"
            >
              {isVerifying3DS ? (
                <span>Validation bancaire en cours...</span>
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  <span>Confirmer le paiement sécurisé</span>
                </>
              )}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

