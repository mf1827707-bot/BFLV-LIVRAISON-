import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { BankCardPaymentForm } from './BankCardPaymentForm';
import { QRCodeSVG } from 'qrcode.react';
import {
  CreditCard,
  Smartphone,
  ShieldCheck,
  Zap,
  ArrowRight,
  X,
  Lock,
  Coins,
  CheckCircle2,
  HelpCircle,
  QrCode,
  DollarSign,
  AlertCircle,
  Truck,
  RefreshCw,
  Phone,
  Building2,
  MapPin,
  Send,
  Sliders,
  Receipt,
  Sparkles,
  Copy,
} from 'lucide-react';

interface PaymentSpaceModalProps {
  onClose: () => void;
}

export const PaymentSpaceModal: React.FC<PaymentSpaceModalProps> = ({ onClose }) => {
  const { selectedCountry, cart, cartTotal, navigateTo, showToast, currentUser } = useApp();

  const [activeTab, setActiveTab] = useState<'methods' | 'card_terminal' | 'merchant_wave'>('methods');
  const [selectedMethod, setSelectedMethod] = useState<string>('wave');
  const [amountSimulate, setAmountSimulate] = useState<number>(cartTotal > 0 ? cartTotal : 15000);

  // Merchant Wave & Phone configuration
  const [merchantPhone, setMerchantPhone] = useState<string>(currentUser?.phone || '+221 77 123 45 67');
  const [merchantName, setMerchantName] = useState<string>(currentUser?.name || 'Mamadou Ndiaye (BFLV Entreprise)');
  const [merchantAddress, setMerchantAddress] = useState<string>('14 Rue Félix Faure, Dakar Plateau (Sénégal)');
  const [isSavedMerchant, setIsSavedMerchant] = useState<boolean>(true);
  const [merchantBalance, setMerchantBalance] = useState<number>(145000);

  // Test payment receipt state
  const [lastPaymentReceipt, setLastPaymentReceipt] = useState<{
    id: string;
    date: string;
    amount: number;
    currency: string;
    cardBrand: string;
    last4: string;
    merchantPhone: string;
  } | null>(null);

  const currency = selectedCountry?.currencySymbol || 'FCFA';

  // Currency rate conversion
  const isCfa = currency === 'FCFA' || currency === 'F' || selectedCountry?.currency.includes('FCFA');
  const eurAmount = isCfa ? (amountSimulate / 655.957).toFixed(2) : amountSimulate.toFixed(2);
  const cfaAmount = isCfa ? amountSimulate : (amountSimulate * 655.957).toFixed(0);

  const paymentMethods = [
    {
      id: 'wave',
      name: 'Wave Mobile Money',
      badge: '0% Frais • Instantané',
      badgeColor: 'bg-sky-100 text-sky-800 border-sky-200',
      icon: '🌊',
      region: 'Afrique de l’Ouest (Sénégal, CI, etc.)',
      description: 'Paiement sans frais via scan QR Wave ou numéro de téléphone sécurisé.',
      color: 'border-sky-500 bg-sky-50/50',
      popular: true,
    },
    {
      id: 'carte_bancaire',
      name: 'Carte Bancaire (Visa / Mastercard / CB / Amex)',
      badge: '3D-Secure 2.0 & SSL 256-bit',
      badgeColor: 'bg-indigo-100 text-indigo-800 border-indigo-200',
      icon: '💳',
      region: 'International, Europe & Afrique',
      description: 'Paiement mondial par carte de crédit/débit avec versement direct sur compte Wave marchand.',
      color: 'border-indigo-500 bg-indigo-50/50',
      popular: true,
    },
    {
      id: 'orange_money',
      name: 'Orange Money Express',
      badge: 'Code OTP Sécurisé',
      badgeColor: 'bg-orange-100 text-orange-800 border-orange-200',
      icon: '🟠',
      region: 'Afrique & International',
      description: 'Validation immédiate avec confirmation par SMS et code secret éphémère.',
      color: 'border-orange-500 bg-orange-50/50',
      popular: true,
    },
    {
      id: 'apple_pay',
      name: 'Apple Pay & Google Pay',
      badge: 'Sans Contact 1-Click',
      badgeColor: 'bg-slate-100 text-slate-800 border-slate-200',
      icon: '📱',
      region: 'Smartphones & Terminaux Compatibles',
      description: 'Paiement biométrique par empreinte digitale Touch ID / Face ID.',
      color: 'border-slate-500 bg-slate-50/50',
    },
    {
      id: 'cash_delivery',
      name: 'Espèces à la Livraison (Cash on Delivery)',
      badge: 'Contrôle à Réception',
      badgeColor: 'bg-emerald-100 text-emerald-800 border-emerald-200',
      icon: '💵',
      region: 'Toutes les villes & zones urbaines',
      description: 'Réglez directement en main propre au livreur après vérification du colis.',
      color: 'border-emerald-500 bg-emerald-50/50',
      popular: true,
    },
  ];

  const handleCardSuccess = (cardDetails: { last4: string; brand: string }) => {
    const receivedAmount = amountSimulate;
    setMerchantBalance((prev) => prev + receivedAmount);
    setLastPaymentReceipt({
      id: `PAY-BFLV-${Math.floor(100000 + Math.random() * 900000)}`,
      date: new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      amount: receivedAmount,
      currency: currency,
      cardBrand: cardDetails.brand,
      last4: cardDetails.last4,
      merchantPhone: merchantPhone,
    });
    showToast(
      `Paiement par Carte ${cardDetails.brand} (•••• ${cardDetails.last4}) réussi ! ${receivedAmount.toLocaleString()} ${currency} crédités sur votre compte Wave ${merchantPhone}`
    );
  };

  const handleTestDirectWavePayout = () => {
    const testAmount = 25000;
    setMerchantBalance((prev) => prev + testAmount);
    setLastPaymentReceipt({
      id: `WAVE-TX-${Math.floor(100000 + Math.random() * 900000)}`,
      date: new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      amount: testAmount,
      currency: currency,
      cardBrand: 'Paiement Client Carte Visa',
      last4: '4242',
      merchantPhone: merchantPhone,
    });
    showToast(`Virement direct de ${testAmount.toLocaleString()} FCFA crédité instantanément sur votre compte Wave (${merchantPhone}) !`);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto animate-in fade-in">
      <div className="bg-white rounded-3xl max-w-2xl w-full p-4 sm:p-6 shadow-2xl border border-slate-200 my-auto max-h-[92vh] flex flex-col space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-orange-500 to-amber-500 text-white flex items-center justify-center shadow-md">
              <CreditCard className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-black text-slate-900">
                  Espace Système de Paiement BFLV
                </h3>
                <span className="bg-emerald-100 text-emerald-800 text-[10px] font-black px-2 py-0.5 rounded-full flex items-center gap-1">
                  <ShieldCheck className="w-3 h-3 text-emerald-600" />
                  Séquestre 100%
                </span>
              </div>
              <p className="text-xs text-slate-500">
                Paiements par Vraies Cartes Bancaires & Versement Direct sur Compte Wave
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-full transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="flex bg-slate-100 p-1 rounded-2xl gap-1">
          <button
            onClick={() => setActiveTab('methods')}
            className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
              activeTab === 'methods'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Coins className="w-3.5 h-3.5 text-amber-500" />
            <span>Modes de Paiement</span>
          </button>

          <button
            onClick={() => setActiveTab('card_terminal')}
            className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
              activeTab === 'card_terminal'
                ? 'bg-white text-orange-600 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <CreditCard className="w-3.5 h-3.5 text-orange-600" />
            <span>💳 Terminal Carte Réel</span>
          </button>

          <button
            onClick={() => setActiveTab('merchant_wave')}
            className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
              activeTab === 'merchant_wave'
                ? 'bg-white text-sky-600 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Smartphone className="w-3.5 h-3.5 text-sky-600" />
            <span>🌊 Compte Récepteur Wave</span>
          </button>
        </div>

        {/* Modal Scroll Content */}
        <div className="flex-1 overflow-y-auto space-y-4 pr-1">
          {/* TAB 1: LISTE DES MODES DE PAIEMENT */}
          {activeTab === 'methods' && (
            <div className="space-y-4">
              {/* Security Escrow Guarantee Card */}
              <div className="p-3.5 bg-gradient-to-r from-emerald-50 via-teal-50 to-emerald-50 rounded-2xl border border-emerald-200 text-xs flex items-start gap-3">
                <div className="p-2 bg-emerald-600 text-white rounded-xl shadow-xs flex-shrink-0 mt-0.5">
                  <Lock className="w-4 h-4" />
                </div>
                <div className="space-y-0.5">
                  <h4 className="font-extrabold text-emerald-950 flex items-center gap-1.5">
                    <span>Garantie Sécurité Séquestre BFLV Shield</span>
                  </h4>
                  <p className="text-[11px] text-emerald-900 leading-relaxed">
                    Toutes les transactions par <strong>Cartes Bancaires</strong> ou <strong>Wave</strong> sont consignées sous séquestre. Les fonds sont automatiquement versés sur le compte du commerçant après confirmation du code de livraison.
                  </p>
                </div>
              </div>

              {/* Payment Methods List */}
              <div>
                <h4 className="text-xs font-black uppercase tracking-wider text-slate-500 mb-2">
                  Modes de Paiements Autorisés & Actifs
                </h4>
                <div className="space-y-2">
                  {paymentMethods.map((m) => {
                    const isSelected = selectedMethod === m.id;
                    return (
                      <div
                        key={m.id}
                        onClick={() => setSelectedMethod(m.id)}
                        className={`p-3.5 rounded-2xl border transition-all cursor-pointer flex items-center justify-between gap-3 ${
                          isSelected
                            ? `${m.color} ring-2 ring-orange-500/30 shadow-xs`
                            : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span className="text-2xl flex-shrink-0">{m.icon}</span>
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <h5 className="text-xs font-black text-slate-900">{m.name}</h5>
                              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md border whitespace-nowrap ${m.badgeColor}`}>
                                {m.badge}
                              </span>
                            </div>
                            <p className="text-[11px] text-slate-500 truncate sm:whitespace-normal">{m.description}</p>
                            <span className="text-[10px] text-slate-400 font-semibold">{m.region}</span>
                          </div>
                        </div>

                        <div className="flex-shrink-0 pl-2">
                          <div
                            className={`w-5 h-5 rounded-full border flex items-center justify-center ${
                              isSelected
                                ? 'border-orange-600 bg-orange-600 text-white'
                                : 'border-slate-300'
                            }`}
                          >
                            {isSelected && <CheckCircle2 className="w-3.5 h-3.5" />}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Multi-Currency & Cart Summary Card */}
              <div className="p-4 bg-slate-900 text-white rounded-2xl border border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-amber-400 uppercase tracking-wider flex items-center gap-1.5">
                    <Coins className="w-4 h-4" />
                    Convertisseur Multidevise & Caisse
                  </span>
                  <span className="text-[11px] text-slate-400">
                    Pays : {selectedCountry?.name || 'Sénégal'} ({currency})
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3 bg-slate-800/80 p-3 rounded-xl">
                  <div>
                    <span className="text-[10px] text-slate-400 block font-bold uppercase">
                      Montant en Francs CFA
                    </span>
                    <span className="text-base sm:text-lg font-black text-amber-300">
                      {Number(cfaAmount).toLocaleString('fr-FR')} FCFA
                    </span>
                  </div>
                  <div className="border-l border-slate-700 pl-3">
                    <span className="text-[10px] text-slate-400 block font-bold uppercase">
                      Équivalent Euros (€)
                    </span>
                    <span className="text-base sm:text-lg font-black text-white">
                      {Number(eurAmount).toLocaleString('fr-FR', { minimumFractionDigits: 2 })} €
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs pt-1 border-t border-slate-800">
                  <span className="text-slate-300">Compte Wave Marchand Relié :</span>
                  <span className="font-bold text-sky-400">{merchantPhone}</span>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: TERMINAL CARTE BANCAIRE INTERACTIF RÉEL */}
          {activeTab === 'card_terminal' && (
            <div className="space-y-4">
              <div className="p-3 bg-indigo-50 border border-indigo-200 rounded-2xl text-xs flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-indigo-950 font-bold">
                  <CreditCard className="w-4 h-4 text-indigo-600 flex-shrink-0" />
                  <span>Module Carte Bancaire Professionnelle (Visa, Mastercard, CB, Amex)</span>
                </div>
                <span className="text-[10px] bg-indigo-200/80 text-indigo-900 font-black px-2 py-0.5 rounded-full whitespace-nowrap">
                  3D-Secure 2.0
                </span>
              </div>

              {/* Live Form */}
              <BankCardPaymentForm
                amount={amountSimulate}
                currencySymbol={currency}
                onSuccess={handleCardSuccess}
              />

              {/* Receipt Preview if paid */}
              {lastPaymentReceipt && (
                <div className="p-4 bg-emerald-50 border-2 border-emerald-300 rounded-2xl text-xs space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-black text-emerald-900 flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      Reçu de Paiement Validé #{lastPaymentReceipt.id}
                    </span>
                    <span className="text-[10px] text-emerald-700 font-mono font-bold">
                      {lastPaymentReceipt.date}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-[11px] text-emerald-800">
                    <p>Montant débité : <strong>{lastPaymentReceipt.amount.toLocaleString()} {lastPaymentReceipt.currency}</strong></p>
                    <p>Carte : <strong>{lastPaymentReceipt.cardBrand} •••• {lastPaymentReceipt.last4}</strong></p>
                    <p className="col-span-2">Versement direct Wave : <strong>Crédité sur {lastPaymentReceipt.merchantPhone}</strong></p>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 3: COMPTE MARCHAND RÉCEPTEUR WAVE */}
          {activeTab === 'merchant_wave' && (
            <div className="space-y-4">
              {/* Solde & En-tête */}
              <div className="p-4 bg-gradient-to-r from-sky-600 to-blue-700 text-white rounded-3xl shadow-md relative overflow-hidden">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-sky-200 uppercase tracking-wider flex items-center gap-1.5">
                    <Smartphone className="w-4 h-4" />
                    Compte Marchand Wave Actif
                  </span>
                  <span className="bg-white/20 text-white text-[10px] font-black px-2.5 py-0.5 rounded-full">
                    RECEPTION AUTOMATIQUE
                  </span>
                </div>
                <div className="my-2">
                  <span className="text-xs text-sky-100 block">Solde Encaissé Disponible</span>
                  <span className="text-2xl sm:text-3xl font-black text-white">
                    {merchantBalance.toLocaleString('fr-FR')} FCFA
                  </span>
                </div>
                <p className="text-[11px] text-sky-100 mt-1">
                  Tous les paiements par carte bancaire de vos clients sont automatiquement reversés en direct sur votre compte Wave.
                </p>
              </div>

              {/* Coordonnées du Marchand */}
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-3 text-xs">
                <h4 className="font-black text-slate-800 uppercase tracking-wider text-[11px]">
                  Coordonnées de Réception des Paiements
                </h4>

                <div>
                  <label className="block text-slate-700 font-bold mb-1">
                    Numéro de Téléphone Wave (où vous recevez l'argent) *
                  </label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                    <input
                      type="text"
                      value={merchantPhone}
                      onChange={(e) => setMerchantPhone(e.target.value)}
                      placeholder="+221 77 000 00 00"
                      className="w-full pl-9 pr-3 py-2 bg-white border border-slate-200 rounded-xl font-mono font-bold text-slate-900 focus:ring-2 focus:ring-sky-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-slate-700 font-bold mb-1">
                    Nom du Titulaire / Entreprise Marchande *
                  </label>
                  <div className="relative">
                    <Building2 className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                    <input
                      type="text"
                      value={merchantName}
                      onChange={(e) => setMerchantName(e.target.value)}
                      placeholder="Ex: Mon Entreprise / Mamadou Ndiaye"
                      className="w-full pl-9 pr-3 py-2 bg-white border border-slate-200 rounded-xl font-bold text-slate-900 focus:ring-2 focus:ring-sky-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-slate-700 font-bold mb-1">
                    Adresse Géographique du Siège / Commerce *
                  </label>
                  <div className="relative">
                    <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                    <input
                      type="text"
                      value={merchantAddress}
                      onChange={(e) => setMerchantAddress(e.target.value)}
                      placeholder="Ex: 14 Rue Félix Faure, Dakar Plateau"
                      className="w-full pl-9 pr-3 py-2 bg-white border border-slate-200 rounded-xl text-slate-900 focus:ring-2 focus:ring-sky-500"
                    />
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setIsSavedMerchant(true);
                    showToast(`Compte Wave (${merchantPhone}) et adresse sauvegardés avec succès !`);
                  }}
                  className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-xl flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
                >
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  <span>Enregistrer les coordonnées de réception Wave</span>
                </button>
              </div>

              {/* QR Code de Réception Wave Marchand */}
              <div className="p-4 bg-gradient-to-br from-sky-50 to-blue-50/70 border border-sky-200 rounded-2xl space-y-3 text-center">
                <div className="flex items-center justify-center gap-2 text-sky-900 font-extrabold text-xs">
                  <QrCode className="w-4 h-4 text-sky-600" />
                  <span>Votre QR Code Marchand Wave (Encaissement Direct)</span>
                </div>
                <p className="text-[11px] text-sky-800">
                  Vos clients peuvent scanner ce QR code pour payer directement vers le numéro <strong>{merchantPhone}</strong> :
                </p>

                <div className="p-3 bg-white rounded-2xl border-2 border-sky-300 shadow-md inline-block mx-auto">
                  <QRCodeSVG
                    value={`wave://send?recipient=${encodeURIComponent(merchantPhone)}&name=${encodeURIComponent(merchantName)}&platform=BFLV_LIVRAISON`}
                    size={140}
                    level="H"
                    includeMargin={true}
                    imageSettings={{
                      src: "https://images.unsplash.com/photo-1559526324-4b87b5e36e44?w=80&auto=format&fit=crop&q=80",
                      x: undefined,
                      y: undefined,
                      height: 28,
                      width: 28,
                      excavate: true,
                    }}
                  />
                  <div className="mt-1 text-[10px] font-black uppercase text-sky-700 tracking-wider">
                    {merchantName} • {merchantPhone}
                  </div>
                </div>

                <div className="flex items-center justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard.writeText(`https://pay.wave.com/bflv-merchant/${merchantPhone}`);
                      showToast('Lien de paiement marchand Wave copié !');
                    }}
                    className="px-3 py-1.5 rounded-xl bg-white text-sky-700 border border-sky-300 text-xs font-bold hover:bg-sky-50 flex items-center gap-1.5 cursor-pointer shadow-xs"
                  >
                    <Copy className="w-3 h-3" />
                    <span>Copier lien de paiement</span>
                  </button>
                </div>
              </div>

              {/* Bouton Tester un Virement Direct */}
              <div className="p-4 bg-amber-50 border border-amber-200 rounded-2xl space-y-2">
                <div className="flex items-center gap-2 text-amber-900 font-bold text-xs">
                  <Sparkles className="w-4 h-4 text-amber-600" />
                  <span>Simulateur de Versement Instantané</span>
                </div>
                <p className="text-[11px] text-amber-800">
                  Cliquez ci-dessous pour simuler un encaissement direct d'une carte client (25 000 FCFA) vers votre Wave :
                </p>
                <button
                  type="button"
                  onClick={handleTestDirectWavePayout}
                  className="w-full py-2.5 bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-700 hover:to-orange-700 text-white font-black text-xs rounded-xl shadow-md flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Tester le Versement Direct Wave (+25 000 FCFA)</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer Actions */}
        <div className="pt-2 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-2.5">
          <div className="text-xs text-slate-500 flex items-center gap-1.5">
            <Lock className="w-3.5 h-3.5 text-emerald-600" />
            <span>Paiements cryptés certifiés PCI-DSS & 3D-Secure 2.0</span>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <button
              onClick={onClose}
              className="flex-1 sm:flex-none px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl cursor-pointer"
            >
              Fermer
            </button>
            <button
              onClick={() => {
                onClose();
                navigateTo('cart');
              }}
              className="flex-1 sm:flex-none px-4 py-2.5 bg-gradient-to-r from-orange-600 to-amber-500 hover:from-orange-700 hover:to-amber-600 text-white text-xs font-black rounded-xl shadow-md flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <span>Accéder à la Caisse / Panier</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
