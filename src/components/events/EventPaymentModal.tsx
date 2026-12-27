import React, { useState } from 'react';
import {
  Crown,
  ShieldCheck,
  CheckCircle2,
  Sparkles,
  Store,
  CreditCard,
  Phone,
  Smartphone,
  Lock,
  ArrowRight,
  X,
  Truck,
  Check,
  Building2,
} from 'lucide-react';
import { EventOrderItem } from '../../types/eventTypes';

interface EventPaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  cartItems: EventOrderItem[];
  currencySymbol: string;
  onPaymentSuccess: (type: 'premium_pass' | 'shop_purchase', details: any) => void;
  showToast: (msg: string) => void;
}

export const EventPaymentModal: React.FC<EventPaymentModalProps> = ({
  isOpen,
  onClose,
  cartItems,
  currencySymbol,
  onPaymentSuccess,
  showToast,
}) => {
  const [activeBoard, setActiveBoard] = useState<'premium' | 'shops'>('premium');

  // Board 1: Premium Pass state
  const [isPremiumPaid, setIsPremiumPaid] = useState(false);
  const [premiumPhone, setPremiumPhone] = useState('');
  const [premiumMethod, setPremiumMethod] = useState<'wave' | 'orange' | 'card'>('wave');

  // Board 2: Shop Purchases state
  const [selectedShopId, setSelectedShopId] = useState<string>('');
  const [shopPaymentMethod, setShopPaymentMethod] = useState<'wave' | 'orange' | 'paypal'>('wave');
  const [payerPhoneOrEmail, setPayerPhoneOrEmail] = useState('');
  const [paidShops, setPaidShops] = useState<Record<string, boolean>>({});

  if (!isOpen) return null;

  // Group cart items by enterpriseId
  const shopsMap = cartItems.reduce((acc, item) => {
    if (!acc[item.enterpriseId]) {
      acc[item.enterpriseId] = {
        enterpriseId: item.enterpriseId,
        enterpriseName: item.enterpriseName,
        items: [],
        subtotal: 0,
        depositTotal: 0,
      };
    }
    acc[item.enterpriseId].items.push(item);
    acc[item.enterpriseId].subtotal += item.price * item.quantity;
    if (item.rentalDeposit) {
      acc[item.enterpriseId].depositTotal += item.rentalDeposit * item.quantity;
    }
    return acc;
  }, {} as Record<string, { enterpriseId: string; enterpriseName: string; items: EventOrderItem[]; subtotal: number; depositTotal: number }>);

  const shopsList = Object.values(shopsMap);

  const handlePayPremium = (e: React.FormEvent) => {
    e.preventDefault();
    if (!premiumPhone.trim() && premiumMethod !== 'card') {
      showToast('Veuillez renseigner votre numéro de téléphone de paiement.');
      return;
    }
    setIsPremiumPaid(true);
    showToast('Paiement du Pass Premium BFLV (10 500 FCFA) réussi ! Livraisons gratuites activées.');
    onPaymentSuccess('premium_pass', { amount: 10500, method: premiumMethod });
  };

  const handlePayShop = (shopId: string, shopName: string, amount: number) => {
    if (!payerPhoneOrEmail.trim()) {
      showToast('Veuillez entrer votre compte Wave, Orange Money ou Email PayPal.');
      return;
    }
    setPaidShops((prev) => ({ ...prev, [shopId]: true }));
    showToast(`Paiement de ${amount.toLocaleString()} ${currencySymbol} vers ${shopName} effectué avec succès !`);
    onPaymentSuccess('shop_purchase', { shopId, shopName, amount, method: shopPaymentMethod });
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-3xl w-full overflow-hidden shadow-2xl border border-slate-200 animate-in fade-in zoom-in-95 duration-200 my-8">
        
        {/* Header */}
        <div className="bg-gradient-to-r from-slate-900 via-orange-950 to-slate-900 text-white p-6 relative">
          <button
            type="button"
            onClick={onClose}
            className="absolute right-5 top-5 w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
          
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-orange-600 flex items-center justify-center shadow-lg shadow-orange-600/40">
              <Crown className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="text-lg font-black tracking-wide">Paiements Sécurisés BFLV Événementiel</h2>
              <p className="text-xs text-orange-200 mt-0.5">
                Espace Pro & Boutiques Partenaires • Double Tableau de Règlement
              </p>
            </div>
          </div>

          {/* Navigation between the two payment boards */}
          <div className="grid grid-cols-2 gap-2 mt-6">
            <button
              type="button"
              onClick={() => setActiveBoard('premium')}
              className={`py-3 px-4 rounded-xl text-xs font-black transition-all cursor-pointer flex items-center justify-center gap-2 ${
                activeBoard === 'premium'
                  ? 'bg-orange-600 text-white shadow-md'
                  : 'bg-white/10 text-slate-300 hover:bg-white/20'
              }`}
            >
              <Crown className="w-4 h-4 text-amber-300" />
              <span>Tableau 1 : Pass Premium (10 500 FCFA)</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveBoard('shops')}
              className={`py-3 px-4 rounded-xl text-xs font-black transition-all cursor-pointer flex items-center justify-center gap-2 ${
                activeBoard === 'shops'
                  ? 'bg-orange-600 text-white shadow-md'
                  : 'bg-white/10 text-slate-300 hover:bg-white/20'
              }`}
            >
              <Store className="w-4 h-4 text-orange-300" />
              <span>Tableau 2 : Boutiques Événementiel ({shopsList.length})</span>
            </button>
          </div>
        </div>

        {/* Content Body */}
        <div className="p-6 max-h-[70vh] overflow-y-auto space-y-6">

          {/* BOARD 1: BFLV PREMIUM PASS */}
          {activeBoard === 'premium' && (
            <div className="space-y-5 animate-in fade-in duration-150">
              <div className="p-5 rounded-2xl bg-gradient-to-br from-amber-500/10 via-orange-500/5 to-amber-500/10 border border-amber-200/60 relative overflow-hidden">
                <div className="absolute right-3 -bottom-4 opacity-10">
                  <Crown className="w-32 h-32 text-amber-600" />
                </div>

                <div className="flex items-start justify-between gap-4">
                  <div>
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500 text-white text-[10px] font-black uppercase tracking-wider mb-2">
                      <Sparkles className="w-3 h-3" /> Espace Premium Officiel
                    </span>
                    <h3 className="text-base font-black text-slate-900">
                      Payer Pass Premium BFLV Événementiel
                    </h3>
                    <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                      En activant le Pass Premium, vous débloquez l'accès prioritaire à tous les services VIP et bénéficiez de la <strong>livraison 100% gratuite</strong> sur l'ensemble de vos commandes dans les Boutiques Éventuelles BFLV.
                    </p>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <div className="text-2xl font-black font-mono text-orange-600">10 500</div>
                    <div className="text-[10px] font-bold text-slate-500 uppercase">{currencySymbol}</div>
                  </div>
                </div>

                {isPremiumPaid ? (
                  <div className="mt-5 p-4 rounded-xl bg-emerald-500/15 border border-emerald-300 flex items-center justify-between text-emerald-900 text-xs font-bold">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                      <span>Pass Premium actif ! Vos livraisons en boutiques événementielles sont gratuites.</span>
                    </div>
                    <span className="px-2.5 py-1 bg-emerald-600 text-white rounded-lg text-[10px]">Validé ✅</span>
                  </div>
                ) : (
                  <form onSubmit={handlePayPremium} className="mt-5 pt-5 border-t border-amber-200/60 space-y-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        Choisissez votre moyen de paiement mobile ou carte :
                      </label>
                      <div className="grid grid-cols-3 gap-2">
                        <button
                          type="button"
                          onClick={() => setPremiumMethod('wave')}
                          className={`p-3 rounded-xl border text-xs font-bold flex flex-col items-center gap-1 transition-all cursor-pointer ${
                            premiumMethod === 'wave' ? 'bg-sky-500 text-white border-sky-600 shadow-sm' : 'bg-white text-slate-700 border-slate-200'
                          }`}
                        >
                          <Smartphone className="w-4 h-4" />
                          <span>Wave</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setPremiumMethod('orange')}
                          className={`p-3 rounded-xl border text-xs font-bold flex flex-col items-center gap-1 transition-all cursor-pointer ${
                            premiumMethod === 'orange' ? 'bg-orange-500 text-white border-orange-600 shadow-sm' : 'bg-white text-slate-700 border-slate-200'
                          }`}
                        >
                          <Phone className="w-4 h-4" />
                          <span>Orange Money</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setPremiumMethod('card')}
                          className={`p-3 rounded-xl border text-xs font-bold flex flex-col items-center gap-1 transition-all cursor-pointer ${
                            premiumMethod === 'card' ? 'bg-slate-900 text-white border-slate-900 shadow-sm' : 'bg-white text-slate-700 border-slate-200'
                          }`}
                        >
                          <CreditCard className="w-4 h-4" />
                          <span>Carte Visa</span>
                        </button>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Numéro de téléphone / Compte de prélèvement *
                      </label>
                      <div className="relative">
                        <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          required
                          placeholder="Ex: +221 77 000 00 00"
                          value={premiumPhone}
                          onChange={(e) => setPremiumPhone(e.target.value)}
                          className="w-full pl-9 pr-3 py-2.5 bg-white border border-slate-200 rounded-xl text-xs font-mono font-bold focus:ring-2 focus:ring-orange-500"
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      className="w-full py-3.5 rounded-xl bg-orange-600 hover:bg-orange-500 text-white text-xs font-black shadow-lg shadow-orange-600/30 transition-all cursor-pointer flex items-center justify-center gap-2"
                    >
                      <Lock className="w-3.5 h-3.5" />
                      <span>Payer 10 500 FCFA & Activer le Pass Premium BFLV</span>
                    </button>
                  </form>
                )}
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-600 space-y-2">
                <div className="font-bold text-slate-900 flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  <span>Garantie officielle BFLV Événementiel</span>
                </div>
                <p>
                  Ce paiement est sécurisé et valide l'accès professionnel à vie pour l'organisation de vos cérémonies, mariages et conférences sur toute la plateforme BFLV.
                </p>
              </div>
            </div>
          )}

          {/* BOARD 2: EVENT SHOPS PURCHASES */}
          {activeBoard === 'shops' && (
            <div className="space-y-4 animate-in fade-in duration-150">
              <div className="p-4 rounded-2xl bg-orange-50 border border-orange-200 text-xs text-slate-700 flex items-center justify-between">
                <div>
                  <span className="font-black text-orange-950 block mb-0.5">Règlement Direct aux Boutiques Éventuelles</span>
                  <p className="text-slate-600">
                    Les achats de chaque boutique sont réunis et additionnés. Le client paie directement le montant total à l'entreprise partenaire (Traiteur, Décorateur, Loueur).
                  </p>
                </div>
              </div>

              {shopsList.length === 0 ? (
                <div className="text-center py-10 rounded-2xl bg-slate-50 border border-dashed border-slate-200 text-xs text-slate-500">
                  <p className="font-bold">Aucune boutique événementielle dans votre panier actuel.</p>
                  <p className="mt-1">Ajoutez des produits depuis le catalogue pour procéder au règlement par boutique.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {shopsList.map((shop) => {
                    const totalShopAmount = shop.subtotal + shop.depositTotal;
                    const isPaid = paidShops[shop.enterpriseId];

                    return (
                      <div
                        key={shop.enterpriseId}
                        className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-4"
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100">
                          <div>
                            <div className="flex items-center gap-2">
                              <Building2 className="w-4 h-4 text-orange-600" />
                              <h4 className="font-black text-slate-900 text-sm">{shop.enterpriseName}</h4>
                            </div>
                            <div className="text-[11px] text-slate-500 mt-0.5">
                              {shop.items.length} article(s) • Sous-total : {shop.subtotal.toLocaleString()} {currencySymbol}
                              {shop.depositTotal > 0 && ` + Caution : ${shop.depositTotal.toLocaleString()} ${currencySymbol}`}
                            </div>
                          </div>

                          <div className="text-right">
                            <div className="text-base font-black font-mono text-orange-600">
                              {totalShopAmount.toLocaleString()} {currencySymbol}
                            </div>
                            {isPaid ? (
                              <span className="inline-block mt-0.5 px-2.5 py-0.5 bg-emerald-100 text-emerald-800 rounded-md text-[10px] font-black">
                                Payé ✅
                              </span>
                            ) : (
                              <span className="inline-block mt-0.5 px-2.5 py-0.5 bg-amber-100 text-amber-800 rounded-md text-[10px] font-black">
                                En attente de règlement
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Items list preview */}
                        <div className="space-y-2">
                          {shop.items.map((it) => (
                            <div key={it.productId} className="flex items-center justify-between text-xs bg-slate-50 p-2 rounded-xl">
                              <div className="flex items-center gap-2">
                                <img src={it.image} alt={it.name} className="w-8 h-8 rounded-lg object-cover" />
                                <div>
                                  <span className="font-bold text-slate-800">{it.name}</span>
                                  <span className="text-[10px] text-slate-500 block">Quantité : {it.quantity}</span>
                                </div>
                              </div>
                              <span className="font-mono font-bold text-slate-900">
                                {(it.price * it.quantity).toLocaleString()} {currencySymbol}
                              </span>
                            </div>
                          ))}
                        </div>

                        {/* Payment form for this specific shop */}
                        {!isPaid ? (
                          <div className="pt-3 border-t border-slate-100 space-y-3">
                            <div className="grid grid-cols-3 gap-2">
                              <button
                                type="button"
                                onClick={() => setShopPaymentMethod('wave')}
                                className={`py-2 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                                  shopPaymentMethod === 'wave' ? 'bg-sky-500 text-white border-sky-600 shadow-sm' : 'bg-slate-50 text-slate-700 border-slate-200'
                                }`}
                              >
                                <Smartphone className="w-3.5 h-3.5" />
                                <span>Wave</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => setShopPaymentMethod('orange')}
                                className={`py-2 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                                  shopPaymentMethod === 'orange' ? 'bg-orange-500 text-white border-orange-600 shadow-sm' : 'bg-slate-50 text-slate-700 border-slate-200'
                                }`}
                              >
                                <Phone className="w-3.5 h-3.5" />
                                <span>Orange Money</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => setShopPaymentMethod('paypal')}
                                className={`py-2 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                                  shopPaymentMethod === 'paypal' ? 'bg-blue-600 text-white border-blue-700 shadow-sm' : 'bg-slate-50 text-slate-700 border-slate-200'
                                }`}
                              >
                                <CreditCard className="w-3.5 h-3.5" />
                                <span>PayPal</span>
                              </button>
                            </div>

                            <div className="flex gap-2">
                              <input
                                type="text"
                                placeholder={shopPaymentMethod === 'paypal' ? 'Email PayPal (ex: user@paypal.com)' : 'Numéro Wave / Orange Money (+221 ...)'}
                                value={payerPhoneOrEmail}
                                onChange={(e) => setPayerPhoneOrEmail(e.target.value)}
                                className="flex-1 px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold"
                              />
                              <button
                                type="button"
                                onClick={() => handlePayShop(shop.enterpriseId, shop.enterpriseName, totalShopAmount)}
                                className="px-5 py-2 rounded-xl bg-orange-600 hover:bg-orange-500 text-white text-xs font-black shadow-md shadow-orange-600/30 transition-all cursor-pointer flex items-center gap-1.5 flex-shrink-0"
                              >
                                <Lock className="w-3.5 h-3.5" />
                                <span>Payer la Boutique</span>
                              </button>
                            </div>
                          </div>
                        ) : (
                          <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-200 text-emerald-900 text-xs font-bold flex items-center justify-between">
                            <span>Règlement versé directement à l'entreprise {shop.enterpriseName}</span>
                            <span className="text-emerald-700 font-mono font-black">{totalShopAmount.toLocaleString()} {currencySymbol}</span>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500">
          <div className="flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>Sécurité & Cryptage SSL BFLV</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-slate-800 cursor-pointer"
          >
            Fermer
          </button>
        </div>

      </div>
    </div>
  );
};
