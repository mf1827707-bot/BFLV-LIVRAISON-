import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  ShoppingCart,
  Trash2,
  Plus,
  Minus,
  ArrowLeft,
  ArrowRight,
  ShieldCheck,
  Tag,
  Store,
  Sparkles,
  Percent,
  QrCode,
  CheckCircle2,
  X,
  Truck,
  Gift,
} from 'lucide-react';

export const CartScreen: React.FC = () => {
  const {
    cart,
    updateCartQuantity,
    removeFromCart,
    clearCart,
    cartSubtotal,
    cartDeliveryFee,
    originalCartDeliveryFee,
    isCartFreeDelivery,
    freeDeliveryRemainingAmount,
    freeDeliveryProgressPercent,
    cartDiscount,
    cartTotal,
    appliedPromoCode,
    promoDiscountPercent,
    applyPromoCode,
    removePromoCode,
    selectedCountry,
    getEffectiveFreeDeliveryThreshold,
    isEnterpriseFreeDeliveryEnabled,
    deliverySettings,
    navigateTo,
  } = useApp();

  const [inputCode, setInputCode] = useState('');
  const currencySymbol = selectedCountry?.currencySymbol || 'FCFA';

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputCode.trim()) return;
    const res = applyPromoCode(inputCode.trim());
    if (res.success) {
      setInputCode('');
    }
  };

  if (cart.length === 0) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-3xl p-8 sm:p-10 text-center border border-slate-200 shadow-xl">
          <div className="w-16 h-16 rounded-3xl bg-orange-50 text-orange-600 flex items-center justify-center mx-auto mb-4">
            <ShoppingCart className="w-8 h-8" />
          </div>
          <h2 className="text-xl font-black text-slate-900 tracking-tight mb-2">
            Votre panier est vide
          </h2>
          <p className="text-xs text-slate-500 mb-6 leading-relaxed">
            Parcourez nos commerces et quincailleries partenaires pour ajouter des articles à livrer.
          </p>
          <div className="space-y-3">
            <button
              onClick={() => navigateTo('home')}
              className="w-full bg-orange-600 hover:bg-orange-700 text-white font-extrabold py-3 px-6 rounded-2xl text-xs transition-all cursor-pointer"
            >
              Découvrir les commerces
            </button>

            <button
              onClick={() => navigateTo('sponsor_hub')}
              className="w-full bg-slate-100 hover:bg-slate-200 text-slate-800 font-extrabold py-3 px-6 rounded-2xl text-xs transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <QrCode className="w-4 h-4 text-orange-600" />
              <span>Espace Sponsor & QR Code -10%</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  const enterpriseName = cart[0]?.enterpriseName || 'Entreprise Partenaire';
  const effectiveThreshold = getEffectiveFreeDeliveryThreshold(cart[0]?.enterpriseId);

  return (
    <div className="min-h-screen bg-slate-50/70 py-8 px-4 sm:px-6 pb-28">
      <div className="max-w-3xl mx-auto">
        {/* Header & Back */}
        <div className="flex items-center justify-between mb-6">
          <button
            onClick={() => navigateTo('home')}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-orange-600 bg-white px-3.5 py-1.5 rounded-full border border-slate-200 shadow-xs cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Continuer mes achats</span>
          </button>

          <button
            onClick={clearCart}
            className="text-xs font-semibold text-red-500 hover:text-red-700 flex items-center gap-1 cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Vider le panier</span>
          </button>
        </div>

        {/* FREE DELIVERY THRESHOLD & PROGRESS BANNER */}
        <div className="mb-6 overflow-hidden rounded-3xl border shadow-lg transition-all duration-300">
          {!isEnterpriseFreeDeliveryEnabled(cart[0]?.enterpriseId) ? (
            <div className="bg-slate-900 text-white p-5 border-slate-800 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-white/10 flex items-center justify-center text-white">
                  <Truck className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-[10px] font-black uppercase tracking-wider bg-white/10 px-2 py-0.5 rounded-full text-slate-300">
                    Livraison Directe
                  </span>
                  <h3 className="text-sm font-black text-white mt-0.5">
                    Expédition par {enterpriseName}
                  </h3>
                  <p className="text-xs text-slate-400">
                    Tarif de livraison : {originalCartDeliveryFee.toLocaleString()} {currencySymbol}
                  </p>
                </div>
              </div>
              <span className="text-xs font-black font-mono bg-white text-slate-900 px-3 py-1 rounded-xl">
                +{originalCartDeliveryFee.toLocaleString()} {currencySymbol}
              </span>
            </div>
          ) : isCartFreeDelivery ? (
            <div className="bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700 text-white p-5 border-emerald-500/30">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-2xl bg-white/20 backdrop-blur-xs flex items-center justify-center flex-shrink-0 text-xl shadow-inner">
                    🎉
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-black uppercase tracking-wider bg-white/20 px-2 py-0.5 rounded-full">
                        Privilège BFLV Débloqué
                      </span>
                      {deliverySettings.freeDeliveryPromoActive && (
                        <span className="text-[10px] font-bold bg-amber-400 text-slate-950 px-2 py-0.5 rounded-full">
                          🔥 Offre Promo
                        </span>
                      )}
                    </div>
                    <h3 className="text-sm sm:text-base font-black tracking-tight mt-0.5">
                      Félicitations ! Vous bénéficiez de la livraison gratuite.
                    </h3>
                    <p className="text-xs text-emerald-100 mt-0.5">
                      Frais de livraison offerts (0 {currencySymbol} au lieu de {originalCartDeliveryFee.toLocaleString()} {currencySymbol})
                    </p>
                  </div>
                </div>

                <div className="hidden sm:flex flex-col items-end">
                  <span className="text-xs font-black bg-white text-emerald-800 px-3 py-1 rounded-xl shadow-xs">
                    0 {currencySymbol}
                  </span>
                  <span className="text-[10px] text-emerald-200 mt-0.5">100% Économisé</span>
                </div>
              </div>

              {/* Completed Progress Bar */}
              <div className="mt-4 pt-3 border-t border-white/15">
                <div className="w-full bg-white/20 rounded-full h-2 overflow-hidden">
                  <div
                    className="bg-white h-2 rounded-full transition-all duration-500"
                    style={{ width: '100%' }}
                  />
                </div>
                <div className="flex justify-between items-center text-[11px] text-emerald-100 mt-1.5 font-medium">
                  <span>Panier actuel : {cartSubtotal.toLocaleString()} {currencySymbol}</span>
                  <span className="font-bold text-white">Seuil atteint ({effectiveThreshold.toLocaleString()} {currencySymbol}) ✓</span>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-gradient-to-r from-orange-500 via-amber-500 to-orange-600 text-white p-5 border-orange-400/30">
              <div className="flex items-center justify-between gap-3 mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-white/20 backdrop-blur-xs flex items-center justify-center flex-shrink-0 text-white">
                    <Truck className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-[10px] font-black uppercase tracking-wider bg-white/20 px-2 py-0.5 rounded-full">
                        Livraison Gratuite BFLV
                      </span>
                      <span className="text-[10px] font-mono bg-orange-700/40 px-1.5 py-0.5 rounded">
                        Objectif : {effectiveThreshold.toLocaleString()} {currencySymbol}
                      </span>
                    </div>
                    <h3 className="text-sm sm:text-base font-black tracking-tight mt-0.5">
                      Plus que <span className="underline decoration-amber-200 decoration-2 font-black text-amber-100">{freeDeliveryRemainingAmount.toLocaleString()} {currencySymbol}</span> pour bénéficier de la livraison gratuite 🎁
                    </h3>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => navigateTo('home')}
                  className="hidden sm:inline-flex items-center gap-1 bg-white text-orange-800 hover:bg-orange-50 px-3 py-1.5 rounded-xl text-xs font-black transition-all shadow-xs cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Ajouter des articles</span>
                </button>
              </div>

              {/* Interactive Progress Bar */}
              <div className="space-y-1.5">
                <div className="w-full bg-black/20 rounded-full h-2.5 overflow-hidden p-0.5">
                  <div
                    className="bg-white rounded-full h-full transition-all duration-500 shadow-sm"
                    style={{ width: `${Math.max(5, freeDeliveryProgressPercent)}%` }}
                  />
                </div>
                <div className="flex justify-between items-center text-[11px] text-orange-100 font-semibold">
                  <span>{cartSubtotal.toLocaleString()} {currencySymbol} ({freeDeliveryProgressPercent}%)</span>
                  <span>{freeDeliveryRemainingAmount.toLocaleString()} {currencySymbol} restants</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Sponsor Banner in Cart */}
        <div className="mb-6 p-4 rounded-3xl bg-gradient-to-r from-purple-900 to-slate-900 text-white flex flex-wrap items-center justify-between gap-3 shadow-lg">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-purple-500/30 border border-purple-400/30 flex items-center justify-center font-black text-xs text-purple-300">
              -10%
            </div>
            <div>
              <span className="text-xs font-black block">Offre Influenceur / Partenaire BFLV</span>
              <span className="text-[11px] text-slate-300">
                Utilisez un code créateur (ex: <code className="font-mono font-bold text-amber-300 bg-white/10 px-1 py-0.5 rounded">MOUSSA10</code>) pour cumuler vos réductions !
              </span>
            </div>
          </div>
          <button
            onClick={() => navigateTo('sponsor_hub')}
            className="px-3.5 py-1.5 bg-purple-600 hover:bg-purple-500 text-white rounded-xl text-xs font-black flex items-center gap-1.5 transition-all shadow-xs cursor-pointer"
          >
            <QrCode className="w-3.5 h-3.5 text-purple-200" />
            <span>Voir les QR Codes</span>
          </button>
        </div>

        <div className="bg-white rounded-3xl border border-slate-200/90 shadow-xl p-5 sm:p-8 mb-6">
          {/* Title */}
          <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-orange-100 text-orange-600 flex items-center justify-center">
                <ShoppingCart className="w-5 h-5" />
              </div>
              <div>
                <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                  Votre panier
                </h1>
                <p className="text-xs text-slate-500 flex items-center gap-1">
                  <Store className="w-3.5 h-3.5 text-orange-500" />
                  <span>Commande chez : <strong>{enterpriseName}</strong></span>
                </p>
              </div>
            </div>
            <span className="text-xs font-bold text-orange-600 bg-orange-50 px-2.5 py-1 rounded-full">
              {cart.reduce((sum, i) => sum + i.quantity, 0)} articles
            </span>
          </div>

          {/* Cart Items List */}
          <div className="divide-y divide-slate-100">
            {cart.map(({ product, quantity }) => (
              <div key={product.id} className="py-4 flex items-center gap-3 sm:gap-4">
                <img
                  src={product.image}
                  alt={product.name}
                  className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl object-cover bg-slate-100 flex-shrink-0"
                />

                <div className="flex-1 min-w-0">
                  <h3 className="font-bold text-sm text-slate-900 truncate">
                    {product.name}
                  </h3>
                  <p className="text-xs text-slate-400">
                    Prix unitaire : {product.price.toLocaleString()} {currencySymbol}
                  </p>

                  <div className="flex items-center justify-between mt-2">
                    {/* Quantity Selector */}
                    <div className="flex items-center border border-slate-200 rounded-xl bg-slate-50 p-0.5">
                      <button
                        onClick={() => updateCartQuantity(product.id, quantity - 1)}
                        className="p-1 text-slate-600 hover:text-orange-600 rounded-md cursor-pointer"
                        title="Diminuer"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="px-2.5 text-xs font-black text-slate-900 min-w-6 text-center">
                        {quantity}
                      </span>
                      <button
                        onClick={() => updateCartQuantity(product.id, quantity + 1)}
                        className="p-1 text-slate-600 hover:text-orange-600 rounded-md cursor-pointer"
                        title="Augmenter"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    {/* Total item price */}
                    <div className="text-right">
                      <span className="text-sm font-black text-slate-900">
                        {(product.price * quantity).toLocaleString()} {currencySymbol}
                      </span>
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => removeFromCart(product.id)}
                  className="p-2 text-slate-400 hover:text-red-500 rounded-full transition-colors cursor-pointer"
                  title="Supprimer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>

          {/* Promo Code Form */}
          <div className="mt-6 pt-4 border-t border-slate-100">
            {appliedPromoCode ? (
              <div className="flex items-center justify-between p-3.5 bg-emerald-50 border border-emerald-200 rounded-2xl">
                <div className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                  <div>
                    <span className="text-xs font-black text-emerald-900 block font-mono">
                      CODE {appliedPromoCode} ACTIF (-{promoDiscountPercent}%)
                    </span>
                    <span className="text-[11px] text-emerald-700">
                      Vous économisez {cartDiscount.toLocaleString()} {currencySymbol} sur cette commande !
                    </span>
                  </div>
                </div>
                <button
                  onClick={removePromoCode}
                  className="p-1.5 hover:bg-emerald-200 text-emerald-800 rounded-lg transition-all cursor-pointer"
                  title="Retirer le code"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <form onSubmit={handleApplyPromo} className="flex gap-2">
                <div className="relative flex-1">
                  <Tag className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                  <input
                    type="text"
                    placeholder="Code Promo ou Influenceur (ex: MOUSSA10)"
                    value={inputCode}
                    onChange={(e) => setInputCode(e.target.value.toUpperCase())}
                    className="w-full pl-10 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 uppercase font-mono font-bold focus:ring-2 focus:ring-orange-500 focus:outline-hidden"
                  />
                </div>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-black rounded-xl transition-all cursor-pointer shadow-sm"
                >
                  Valider
                </button>
              </form>
            )}
          </div>

          {/* Totals Breakdown */}
          <div className="mt-6 pt-4 border-t border-slate-100 space-y-2.5 text-xs">
            <div className="flex items-center justify-between text-slate-600">
              <span>Sous-total articles :</span>
              <span className="font-bold text-slate-800">
                {cartSubtotal.toLocaleString()} {currencySymbol}
              </span>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-slate-600 flex items-center gap-1.5">
                <Truck className="w-3.5 h-3.5 text-slate-400" />
                <span>Frais de livraison express BFLV :</span>
              </span>

              <div>
                {isCartFreeDelivery ? (
                  <div className="flex items-center gap-2">
                    <span className="line-through text-slate-400 font-mono text-[11px]">
                      {originalCartDeliveryFee.toLocaleString()} {currencySymbol}
                    </span>
                    <span className="font-black text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-md border border-emerald-200">
                      GRATUITE (0 {currencySymbol})
                    </span>
                  </div>
                ) : (
                  <span className="font-bold text-slate-800">
                    {cartDeliveryFee.toLocaleString()} {currencySymbol}
                  </span>
                )}
              </div>
            </div>

            {cartDiscount > 0 && (
              <div className="flex items-center justify-between text-emerald-600 font-bold bg-emerald-50/70 p-2 rounded-xl border border-emerald-100">
                <span className="flex items-center gap-1">
                  <Percent className="w-3.5 h-3.5" />
                  <span>Réduction Sponsor ({appliedPromoCode}) :</span>
                </span>
                <span className="font-black">- {cartDiscount.toLocaleString()} {currencySymbol}</span>
              </div>
            )}

            <div className="flex items-center justify-between text-base sm:text-lg font-black text-slate-900 pt-3 border-t border-slate-200">
              <span>Total à payer :</span>
              <div className="text-right">
                <span className="text-orange-600 font-black">
                  {cartTotal.toLocaleString()} {currencySymbol}
                </span>
                {isCartFreeDelivery && (
                  <span className="block text-[10px] font-bold text-emerald-600">
                    Livraison offerte incluse ✨
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Checkout CTA */}
          <div className="mt-8">
            <button
              onClick={() => navigateTo('checkout_address')}
              className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-700 hover:to-amber-700 text-white font-extrabold py-3.5 px-6 rounded-2xl shadow-lg shadow-orange-500/25 text-sm transition-all hover:scale-[1.01] active:scale-95 cursor-pointer"
            >
              <span>🟠 Passer la commande</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="mt-4 flex items-center justify-center gap-2 text-[11px] text-slate-400 font-medium">
            <ShieldCheck className="w-4 h-4 text-emerald-500" />
            <span>Paiement sécurisé et vérifié par BFLV Delivery</span>
          </div>
        </div>
      </div>
    </div>
  );
};

