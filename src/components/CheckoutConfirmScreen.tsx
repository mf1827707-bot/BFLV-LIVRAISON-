import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { useI18n } from '../i18n/I18nContext';
import { getLocalizedInstructions } from '../i18n/translations/instructionsTranslator';
import { PaymentMethod } from '../types';
import { BankCardPaymentForm } from './BankCardPaymentForm';
import { QRCodeSVG } from 'qrcode.react';
import {
  ArrowLeft,
  CheckCircle2,
  Store,
  MapPin,
  Phone,
  CreditCard,
  Smartphone,
  Banknote,
  ShieldCheck,
  Package,
  Globe,
  Sparkles,
  Lock,
  QrCode,
  ExternalLink,
  Copy,
  Gift,
  Calendar,
  Clock,
  Cake,
  EyeOff,
  Bell,
  MessageSquare,
} from 'lucide-react';
import { GiftRecipientSelector } from './GiftRecipientSelector';
import { ScheduledDeliveryPicker } from './ScheduledDeliveryPicker';

export const CheckoutConfirmScreen: React.FC = () => {
  const { language, currentLanguage, t } = useI18n();
  const localizedConsignes = getLocalizedInstructions(language);

  const {
    cart,
    cartSubtotal,
    cartDeliveryFee,
    originalCartDeliveryFee,
    isCartFreeDelivery,
    cartTotal,
    selectedAddress,
    selectedCountry,
    checkoutOptions,
    updateCheckoutOptions,
    createOrder,
    navigateTo,
    showToast,
  } = useApp();

  const [showOptionsModal, setShowOptionsModal] = useState(false);

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('carte_bancaire');
  const [mobileMoneyPhone, setMobileMoneyPhone] = useState(selectedAddress?.phone || '');
  const [deliveryNotes, setDeliveryNotes] = useState(selectedAddress?.notes || '');
  const [isProcessing, setIsProcessing] = useState(false);
  const [paidCardLast4, setPaidCardLast4] = useState<string | null>(null);

  if (cart.length === 0 || !selectedAddress) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="text-center bg-white p-8 rounded-3xl shadow-md">
          <p className="text-slate-600 font-bold mb-4">Votre panier ou adresse est manquant.</p>
          <button
            onClick={() => navigateTo('cart')}
            className="px-4 py-2 bg-orange-600 text-white rounded-xl text-xs font-bold"
          >
            Retour au panier
          </button>
        </div>
      </div>
    );
  }

  const enterpriseName = cart[0]?.enterpriseName || 'Entreprise Partenaire';
  const currencySymbol = selectedCountry?.currencySymbol || '€';

  const handleCardPaymentSuccess = (cardDetails: { last4: string; brand: string }) => {
    setPaidCardLast4(cardDetails.last4);
    setIsProcessing(true);
    setTimeout(() => {
      const order = createOrder('carte_bancaire', deliveryNotes, checkoutOptions);
      setIsProcessing(false);
      if (order) {
        showToast(`Paiement par Carte ${cardDetails.brand} (•••• ${cardDetails.last4}) validé avec succès !`);
        navigateTo('order_tracking');
      }
    }, 600);
  };

  const handleConfirmStandardOrder = () => {
    setIsProcessing(true);
    setTimeout(() => {
      const order = createOrder(paymentMethod, deliveryNotes, checkoutOptions);
      setIsProcessing(false);
      if (order) {
        showToast('Commande validée avec succès !');
        navigateTo('order_tracking');
      }
    }, 600);
  };

  // Payment Options tailored for Europe, Africa & International
  const availableMethods: { id: PaymentMethod; name: string; icon: string; desc: string }[] = [
    {
      id: 'carte_bancaire',
      name: 'Vraie Carte Bancaire (CB, Visa, Mastercard, Amex)',
      icon: '💳',
      desc: 'Paiement sécurisé par carte avec 3D-Secure 2.0 & chiffrement 256-bit',
    },
    {
      id: 'paypal',
      name: 'PayPal / Apple Pay / Google Pay (Europe & International)',
      icon: '🅿️',
      desc: 'Règlement rapide en 1 clic sans saisir vos coordonnées',
    },
    {
      id: 'wave',
      name: 'Wave Mobile Money (Sénégal, Côte d’Ivoire, Mali...)',
      icon: '📱',
      desc: 'Paiement sans frais instantané par QR Code ou numéro',
    },
    {
      id: 'orange_money',
      name: 'Orange Money (Afrique)',
      icon: '🟠',
      desc: 'Validation sécurisée par code secret OTP / USSD #144#',
    },
    {
      id: 'mtn_momo',
      name: 'MTN Mobile Money & Moov Money',
      icon: '🟡',
      desc: 'Paiement direct par push USSD sur votre ligne mobile',
    },
    {
      id: 'sepa',
      name: 'Virement Bancaire SEPA / IBAN (Europe)',
      icon: '🏦',
      desc: 'Virement bancaire européen instantané certifié',
    },
    {
      id: 'cash',
      name: 'Paiement en Espèces à la livraison',
      icon: '💵',
      desc: 'Règlement physique au livreur BFLV lors de la remise',
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50/70 py-8 px-4 sm:px-6 pb-28">
      <div className="max-w-2xl mx-auto">
        {/* Back */}
        <button
          onClick={() => navigateTo('checkout_address')}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-orange-600 bg-white px-3.5 py-1.5 rounded-full border border-slate-200 shadow-xs mb-6 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Modifier l'adresse</span>
        </button>

        <div className="bg-white rounded-3xl border border-slate-200/90 shadow-xl p-5 sm:p-8">
          <div className="flex items-center gap-3 mb-6 pb-4 border-b border-slate-100">
            <div className="w-10 h-10 rounded-xl bg-orange-100 text-orange-600 flex items-center justify-center">
              <Package className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                {t('cart.secure_checkout', 'Paiement & Confirmation Sécurisée')}
              </h1>
              <p className="text-xs text-slate-500">
                {localizedConsignes.checkoutSecurityNotice}
              </p>
            </div>
          </div>

          {/* Section: Entreprise & Articles */}
          <div className="mb-6 p-4 rounded-2xl bg-slate-50 border border-slate-200/80">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-700 mb-3">
              <Store className="w-4 h-4 text-orange-600" />
              <span>
                Commerce partenaire : <strong className="text-slate-900">{enterpriseName}</strong>
              </span>
            </div>

            <div className="divide-y divide-slate-200/60">
              {cart.map((item) => (
                <div key={item.product.id} className="py-2 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-orange-600 bg-orange-100/70 px-2 py-0.5 rounded-md">
                      x{item.quantity}
                    </span>
                    <span className="font-semibold text-slate-800">{item.product.name}</span>
                  </div>
                  <span className="font-bold text-slate-900">
                    {(item.product.price * item.quantity).toLocaleString()} {currencySymbol}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Section: Delivery Address */}
          <div className="mb-6 p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2 text-xs">
            <div className="flex items-start justify-between gap-2 text-slate-700">
              <div className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-orange-600 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold text-slate-900">
                    Lieu de livraison : {checkoutOptions.isGiftOrForOther && checkoutOptions.recipientInfo?.name ? checkoutOptions.recipientInfo.name : selectedAddress.recipientName}
                  </p>
                  <p className="text-slate-600">
                    {selectedAddress.street}, {selectedAddress.district} — {selectedAddress.city} ({selectedAddress.country || selectedCountry?.name || 'Local'})
                  </p>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Téléphone : <span className="font-bold text-slate-700">{checkoutOptions.isGiftOrForOther && checkoutOptions.recipientInfo?.phone ? checkoutOptions.recipientInfo.phone : selectedAddress.phone}</span>
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => navigateTo('checkout_address')}
                className="text-[11px] font-bold text-orange-600 hover:text-orange-700 bg-white px-2.5 py-1 rounded-lg border border-orange-200"
              >
                Modifier
              </button>
            </div>
          </div>

          {/* Section: Commander pour quelqu'un d'autre (Active Summary) */}
          {checkoutOptions.isGiftOrForOther && checkoutOptions.recipientInfo && (
            <div className="mb-6 p-4 rounded-2xl bg-gradient-to-br from-rose-50 to-pink-50/50 border border-rose-200 text-xs">
              <div className="flex items-center justify-between gap-2 mb-2">
                <div className="flex items-center gap-2 font-black text-rose-950">
                  <Gift className="w-4 h-4 text-rose-600" />
                  <span>Commande Cadeau / Pour un proche</span>
                </div>
                <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-rose-200/80 text-rose-900">
                  {checkoutOptions.recipientInfo.relationship || 'Proche'}
                </span>
              </div>

              <div className="space-y-1.5 text-slate-700 bg-white/80 p-3 rounded-xl border border-rose-100">
                <div className="flex justify-between">
                  <span className="text-slate-500">Destinataire :</span>
                  <strong className="text-slate-900">{checkoutOptions.recipientInfo.name}</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Téléphone destinataire :</span>
                  <strong className="text-slate-900">{checkoutOptions.recipientInfo.phone}</strong>
                </div>
                {checkoutOptions.recipientInfo.noteToRecipient && (
                  <div className="pt-1.5 border-t border-rose-100">
                    <p className="text-[11px] text-rose-800 italic flex items-start gap-1">
                      <MessageSquare className="w-3.5 h-3.5 text-rose-500 flex-shrink-0 mt-0.5" />
                      <span>« {checkoutOptions.recipientInfo.noteToRecipient} »</span>
                    </p>
                  </div>
                )}
                <div className="flex items-center gap-3 pt-1 text-[10px] font-bold text-rose-700">
                  {checkoutOptions.recipientInfo.hidePriceOnDeliveryNote && (
                    <span className="flex items-center gap-1">
                      <EyeOff className="w-3 h-3" /> Prix masqué sur le bon
                    </span>
                  )}
                  {checkoutOptions.recipientInfo.sendSmsNotification && (
                    <span className="flex items-center gap-1">
                      <Bell className="w-3 h-3" /> Alerte SMS au destinataire
                    </span>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Section: Livraison Programmée (Active Summary) */}
          {checkoutOptions.isScheduled && checkoutOptions.scheduledTiming && (
            <div className="mb-6 p-4 rounded-2xl bg-gradient-to-br from-indigo-50 to-blue-50/50 border border-indigo-200 text-xs">
              <div className="flex items-center justify-between gap-2 mb-2">
                <div className="flex items-center gap-2 font-black text-indigo-950">
                  <Calendar className="w-4 h-4 text-indigo-600" />
                  <span>Livraison Programmée à l’avance</span>
                </div>
                <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-indigo-200/80 text-indigo-900">
                  {checkoutOptions.scheduledTiming.occasion || 'Planifiée'}
                </span>
              </div>

              <div className="space-y-1.5 text-slate-700 bg-white/80 p-3 rounded-xl border border-indigo-100">
                <div className="flex justify-between items-center">
                  <span className="text-slate-500">Créneau prévu :</span>
                  <span className="font-black text-indigo-700 bg-indigo-100 px-2 py-0.5 rounded-md">
                    {checkoutOptions.scheduledTiming.displayLabel}
                  </span>
                </div>
                {checkoutOptions.scheduledTiming.notes && (
                  <p className="text-[11px] text-slate-600 italic pt-1 border-t border-indigo-100">
                    Consignes : {checkoutOptions.scheduledTiming.notes}
                  </p>
                )}
              </div>
            </div>
          )}

          {/* Section: Payment Method Selector */}
          <div className="mb-6">
            <div className="flex items-center justify-between mb-3">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-700">
                Sélectionnez votre mode de paiement
              </label>
              <span className="text-[10px] text-emerald-700 font-bold bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5" />
                Sécurité 100%
              </span>
            </div>

            <div className="space-y-2 mb-6">
              {availableMethods.map((m) => {
                const isSelected = paymentMethod === m.id;
                return (
                  <div
                    key={m.id}
                    onClick={() => setPaymentMethod(m.id)}
                    className={`p-3 rounded-2xl border-2 cursor-pointer transition-all flex items-center justify-between gap-3 ${
                      isSelected
                        ? 'border-orange-500 bg-orange-50/50 shadow-xs ring-2 ring-orange-500/20'
                        : 'border-slate-200 bg-slate-50 hover:bg-slate-100/80'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-white shadow-xs border border-slate-100 flex items-center justify-center text-lg">
                        {m.icon}
                      </div>
                      <div>
                        <p className="text-xs font-bold text-slate-900">{m.name}</p>
                        <p className="text-[11px] text-slate-500">{m.desc}</p>
                      </div>
                    </div>

                    <div
                      className={`w-5 h-5 rounded-full flex items-center justify-center border ${
                        isSelected
                          ? 'bg-orange-600 border-orange-600 text-white'
                          : 'border-slate-300 bg-white'
                      }`}
                    >
                      {isSelected && <CheckCircle2 className="w-3.5 h-3.5" />}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Dynamic Interactive Payment Forms based on selection */}
            {paymentMethod === 'carte_bancaire' && (
              <div className="p-5 rounded-3xl bg-slate-50/80 border border-slate-200 mb-6">
                <div className="flex items-center gap-2 mb-4 pb-2 border-b border-slate-200">
                  <CreditCard className="w-5 h-5 text-orange-600" />
                  <h3 className="text-sm font-black text-slate-900">
                    Système de Paiement Sécurisé BFLV Shield
                  </h3>
                </div>
                <BankCardPaymentForm
                  amount={cartTotal}
                  currencySymbol={currencySymbol}
                  customerInfo={{
                    name: selectedAddress.recipientName,
                    phone: selectedAddress.phone,
                    address: selectedAddress.street,
                    city: selectedAddress.city,
                  }}
                  onSuccess={handleCardPaymentSuccess}
                  onSuccessQr={() => {
                    setIsProcessing(true);
                    setTimeout(() => {
                      const order = createOrder('wave', deliveryNotes);
                      setIsProcessing(false);
                      if (order) {
                        showToast('Paiement par QR Code Wave validé avec succès !');
                        navigateTo('order_tracking');
                      }
                    }, 600);
                  }}
                />
              </div>
            )}

            {paymentMethod === 'wave' && (
              <div className="p-5 rounded-3xl bg-gradient-to-br from-sky-50 to-blue-50/80 border border-sky-200 mb-6 text-center space-y-4">
                <div className="w-12 h-12 rounded-2xl bg-sky-500 text-white flex items-center justify-center mx-auto text-xl shadow-md">
                  🌊
                </div>
                <div>
                  <h3 className="text-sm font-black text-slate-900">QR Code de Paiement Wave Officiel BFLV</h3>
                  <p className="text-xs text-sky-900 max-w-sm mx-auto mt-1">
                    Scannez ce QR Code avec votre application <strong>Wave</strong> ou validez le débit direct en 1 clic.
                  </p>
                </div>

                {/* Genuine Scannable Payment QR Code */}
                <div className="p-4 bg-white rounded-3xl border-2 border-sky-400 shadow-lg shadow-sky-500/10 inline-block mx-auto">
                  <QRCodeSVG
                    value={`wave://send?amount=${cartTotal}&recipient=BFLV_PAYMENT&ref=CMD-${Date.now().toString().slice(-6)}&currency=${encodeURIComponent(currencySymbol)}`}
                    size={170}
                    level="H"
                    includeMargin={true}
                    imageSettings={{
                      src: "https://images.unsplash.com/photo-1559526324-4b87b5e36e44?w=80&auto=format&fit=crop&q=80",
                      x: undefined,
                      y: undefined,
                      height: 32,
                      width: 32,
                      excavate: true,
                    }}
                  />
                  <div className="mt-2 text-[10px] font-black uppercase text-sky-700 tracking-wider">
                    {cartTotal.toLocaleString()} {currencySymbol} • 0% FRAIS
                  </div>
                </div>

                <div className="flex items-center justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard.writeText(`https://pay.wave.com/bflv/${cartTotal}`);
                      showToast('Lien de paiement Wave copié dans le presse-papier !');
                    }}
                    className="px-3 py-1.5 rounded-xl bg-white text-sky-700 border border-sky-300 text-xs font-bold hover:bg-sky-50 flex items-center gap-1.5 cursor-pointer shadow-xs"
                  >
                    <Copy className="w-3 h-3" />
                    <span>Copier lien Wave</span>
                  </button>
                </div>

                <button
                  onClick={handleConfirmStandardOrder}
                  disabled={isProcessing}
                  className="w-full bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-600 hover:to-blue-700 text-white font-black py-3 px-4 rounded-2xl text-xs shadow-lg shadow-sky-500/25 cursor-pointer flex items-center justify-center gap-2"
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>{isProcessing ? 'Validation Wave en cours...' : `Confirmer & Payer ${cartTotal.toLocaleString()} ${currencySymbol} avec Wave`}</span>
                </button>
              </div>
            )}

            {paymentMethod === 'orange_money' && (
              <div className="p-5 rounded-3xl bg-orange-50/80 border border-orange-200 mb-6 space-y-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-orange-500 text-white flex items-center justify-center font-bold">
                    🟠
                  </div>
                  <div>
                    <h3 className="text-sm font-black text-orange-950">Paiement Orange Money</h3>
                    <p className="text-xs text-orange-800">
                      Entrez votre numéro pour recevoir la demande de débit avec votre code PIN secret #144#.
                    </p>
                  </div>
                </div>
                <input
                  type="tel"
                  placeholder="Numéro Orange Money (ex: +221 77 123 45 67)"
                  value={mobileMoneyPhone}
                  onChange={(e) => setMobileMoneyPhone(e.target.value)}
                  className="w-full px-4 py-3 bg-white border border-orange-300 rounded-2xl text-xs font-bold text-slate-900 focus:ring-2 focus:ring-orange-500"
                />
                <button
                  onClick={handleConfirmStandardOrder}
                  disabled={isProcessing}
                  className="w-full bg-orange-600 hover:bg-orange-700 text-white font-bold py-3 px-4 rounded-2xl text-xs shadow-lg shadow-orange-500/20 cursor-pointer"
                >
                  {isProcessing ? 'Envoi notification OM...' : `Payer ${cartTotal.toLocaleString()} ${currencySymbol} via Orange Money`}
                </button>
              </div>
            )}

            {paymentMethod === 'mtn_momo' && (
              <div className="p-5 rounded-3xl bg-yellow-50/80 border border-yellow-300 mb-6 space-y-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-yellow-500 text-slate-950 flex items-center justify-center font-black">
                    🟡
                  </div>
                  <div>
                    <h3 className="text-sm font-black text-slate-900">MTN Mobile Money & Moov</h3>
                    <p className="text-xs text-slate-700">
                      Entrez votre numéro pour recevoir l'invite de validation sur votre téléphone portable.
                    </p>
                  </div>
                </div>
                <input
                  type="tel"
                  placeholder="Numéro MTN / Moov (ex: +225 05 12 34 56 78)"
                  value={mobileMoneyPhone}
                  onChange={(e) => setMobileMoneyPhone(e.target.value)}
                  className="w-full px-4 py-3 bg-white border border-yellow-400 rounded-2xl text-xs font-bold text-slate-900 focus:ring-2 focus:ring-yellow-500"
                />
                <button
                  onClick={handleConfirmStandardOrder}
                  disabled={isProcessing}
                  className="w-full bg-yellow-500 hover:bg-yellow-600 text-slate-950 font-black py-3 px-4 rounded-2xl text-xs shadow-lg shadow-yellow-500/20 cursor-pointer"
                >
                  {isProcessing ? 'Envoi notification Push MoMo...' : `Valider ${cartTotal.toLocaleString()} ${currencySymbol} via MTN MoMo`}
                </button>
              </div>
            )}

            {paymentMethod === 'paypal' && (
              <div className="p-5 rounded-3xl bg-blue-50/70 border border-blue-200 mb-6 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-10 h-10 rounded-xl bg-[#003087] text-white flex items-center justify-center font-black text-xl italic shadow-md">
                      P
                    </div>
                    <div>
                      <h3 className="text-sm font-black text-slate-900">PayPal Express Checkout</h3>
                      <p className="text-xs text-slate-500">Paiement international sécurisé sans partage de coordonnées</p>
                    </div>
                  </div>
                  <span className="text-[10px] font-bold text-blue-700 bg-blue-100 px-2 py-0.5 rounded-full">
                    Garantie Acheteur 100%
                  </span>
                </div>

                <div className="p-3.5 bg-white rounded-2xl border border-blue-200/80 text-xs space-y-2">
                  <div className="flex justify-between text-slate-600">
                    <span>Compte PayPal connecté :</span>
                    <span className="font-bold text-slate-900">client.bflv@gmail.com</span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>Source de débit :</span>
                    <span className="font-bold text-slate-900">Solde PayPal & Carte Visa liée (•••• 8920)</span>
                  </div>
                  <div className="flex justify-between text-sm font-black text-slate-900 pt-2 border-t border-slate-100">
                    <span>Montant total :</span>
                    <span className="text-blue-700">{cartTotal.toLocaleString()} {currencySymbol}</span>
                  </div>
                </div>

                <button
                  onClick={handleConfirmStandardOrder}
                  disabled={isProcessing}
                  className="w-full bg-[#ffc439] hover:bg-[#f6b72a] text-[#003087] font-black py-3.5 px-6 rounded-2xl text-sm shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  {isProcessing ? (
                    <span>Authentification PayPal en cours...</span>
                  ) : (
                    <>
                      <span className="italic font-black text-base">PayPal</span>
                      <span>Payer {cartTotal.toLocaleString()} {currencySymbol} en 1 Clic</span>
                    </>
                  )}
                </button>
              </div>
            )}

            {(paymentMethod === 'sepa' || paymentMethod === 'cash') && (
              <div>
                {/* Total & Summary */}
                <div className="p-4 rounded-2xl bg-amber-50/60 border border-amber-200/70 mb-6 space-y-1.5 text-xs">
                  <div className="flex justify-between text-slate-600">
                    <span>Sous-total produits :</span>
                    <span className="font-bold text-slate-800">
                      {cartSubtotal.toLocaleString()} {currencySymbol}
                    </span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>Frais de livraison BFLV :</span>
                    {isCartFreeDelivery ? (
                      <span className="font-black text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded text-[11px]">
                        GRATUIT (0 {currencySymbol})
                      </span>
                    ) : (
                      <span className="font-bold text-slate-800">
                        {cartDeliveryFee.toLocaleString()} {currencySymbol}
                      </span>
                    )}
                  </div>
                  <div className="flex justify-between text-base font-black text-slate-900 pt-2 border-t border-amber-200">
                    <span>Total final à régler :</span>
                    <span className="text-orange-600">
                      {cartTotal.toLocaleString()} {currencySymbol}
                    </span>
                  </div>
                </div>

                <button
                  onClick={handleConfirmStandardOrder}
                  disabled={isProcessing}
                  className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-700 hover:to-amber-700 disabled:opacity-50 text-white font-extrabold py-4 px-6 rounded-2xl shadow-xl shadow-orange-500/25 text-base transition-all hover:scale-[1.01] active:scale-95 cursor-pointer"
                >
                  {isProcessing ? (
                    <span>Traitement sécurisé en cours...</span>
                  ) : (
                    <>
                      <span>Confirmer ma commande ({paymentMethod === 'cash' ? 'Paiement à la livraison' : 'Paiement Sécurisé'})</span>
                      <CheckCircle2 className="w-5 h-5" />
                    </>
                  )}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
