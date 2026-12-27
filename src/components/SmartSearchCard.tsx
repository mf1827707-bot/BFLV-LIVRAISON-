import React, { useState } from 'react';
import { SmartSearchResult } from '../utils/smartSearchAndEta';
import { Product } from '../types';
import { useApp } from '../context/AppContext';
import {
  Store,
  MapPin,
  Clock,
  Bike,
  Star,
  CheckCircle,
  ArrowRight,
  Sparkles,
  Info,
  ShieldCheck,
  Tag,
  Zap,
  ShoppingBag,
  ExternalLink,
} from 'lucide-react';

interface SmartSearchCardProps {
  result: SmartSearchResult;
  currencySymbol: string;
  onSelectEnterprise: (enterpriseId: string) => void;
  onDirectOrder?: (product: Product) => void;
  onAddToCart?: (product: Product) => void;
}

export const SmartSearchCard: React.FC<SmartSearchCardProps> = ({
  result,
  currencySymbol,
  onSelectEnterprise,
  onDirectOrder,
  onAddToCart,
}) => {
  const { enterprise, matchedProduct, distanceFormatted, estimatedDeliveryMin, etaBreakdown, deliveryFee, isFreeDelivery, matchReason, matchType } = result;
  const { startConversation, navigateTo, currentUser, showToast } = useApp();
  const [showEtaDetails, setShowEtaDetails] = useState(false);

  return (
    <div
      id={`smart-search-card-${enterprise.id}`}
      className="bg-white rounded-3xl border-2 border-slate-200/90 shadow-sm hover:border-orange-500 hover:shadow-xl transition-all overflow-hidden flex flex-col justify-between group"
    >
      <div>
        {/* Top Header with Image & Badges */}
        <div className="relative h-44 w-full bg-slate-100 overflow-hidden">
          <img
            src={matchedProduct?.image || enterprise.coverImage}
            alt={matchedProduct?.name || enterprise.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />

          {/* Category Chip */}
          <div className="absolute top-3 left-3 bg-slate-900/90 backdrop-blur-xs text-white px-2.5 py-1 rounded-xl text-[10px] font-black uppercase tracking-wider shadow-xs flex items-center gap-1">
            <Store className="w-3 h-3 text-orange-400" />
            <span>{enterprise.categoryLabel}</span>
          </div>

          {/* Dynamic Distance Badge */}
          <div className="absolute top-3 right-3 bg-emerald-600 text-white px-2.5 py-1 rounded-xl text-[11px] font-black shadow-md flex items-center gap-1 border border-white/20">
            <MapPin className="w-3 h-3 text-white animate-bounce" />
            <span>{distanceFormatted}</span>
          </div>

          {/* Open / Closed Availability */}
          <div className="absolute bottom-3 left-3">
            {enterprise.isOpen ? (
              <span className="bg-emerald-500/95 backdrop-blur-xs text-white px-2.5 py-0.5 rounded-lg text-[10px] font-extrabold flex items-center gap-1 shadow-xs">
                <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                Ouvert maintenant
              </span>
            ) : (
              <span className="bg-rose-500/95 backdrop-blur-xs text-white px-2.5 py-0.5 rounded-lg text-[10px] font-extrabold shadow-xs">
                Fermé actuellement
              </span>
            )}
          </div>

          {/* Smart Match Reason Tag */}
          <div className="absolute bottom-3 right-3 bg-orange-600/90 backdrop-blur-xs text-white px-2.5 py-0.5 rounded-lg text-[10px] font-black shadow-xs flex items-center gap-1">
            <Sparkles className="w-3 h-3 text-amber-300" />
            <span className="truncate max-w-[150px]">{matchReason}</span>
          </div>
        </div>

        {/* Content Body */}
        <div className="p-4 space-y-3">
          {/* Enterprise Name & Rating */}
          <div className="flex items-start justify-between gap-2 border-b border-slate-100 pb-2">
            <div>
              <div className="flex items-center gap-1.5">
                <h3
                  onClick={() => onSelectEnterprise(enterprise.id)}
                  className="font-black text-slate-900 text-sm hover:text-orange-600 cursor-pointer transition-colors line-clamp-1"
                >
                  {enterprise.name}
                </h3>
                {enterprise.isVerified && (
                  <CheckCircle className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0" />
                )}
              </div>
              <p className="text-[11px] text-slate-500 flex items-center gap-1 mt-0.5">
                <MapPin className="w-3 h-3 text-slate-400" />
                <span>{enterprise.district}, {enterprise.city}</span>
              </p>
            </div>

            <div className="flex items-center gap-1 bg-amber-50 px-2 py-1 rounded-xl border border-amber-200/60 flex-shrink-0">
              <Star className="w-3 h-3 text-amber-500 fill-amber-400" />
              <span className="text-xs font-black text-amber-900">{enterprise.rating}</span>
            </div>
          </div>

          {/* Matched Product Highlight if available */}
          {matchedProduct && (
            <div className="bg-orange-50/70 rounded-2xl p-2.5 border border-orange-200/80 space-y-1.5">
              <div className="flex items-center justify-between text-[11px]">
                <span className="font-extrabold text-orange-900 flex items-center gap-1">
                  <Tag className="w-3 h-3 text-orange-600" />
                  Produit trouvé :
                </span>
                <span className="font-black text-xs text-orange-700 bg-white px-2 py-0.5 rounded-lg border border-orange-200">
                  {matchedProduct.price.toLocaleString('fr-FR')} {currencySymbol}
                </span>
              </div>
              <p className="text-xs font-black text-slate-900 line-clamp-1">
                {matchedProduct.name}
              </p>
              {matchedProduct.description && (
                <p className="text-[11px] text-slate-600 line-clamp-1">
                  {matchedProduct.description}
                </p>
              )}
              {matchedProduct.stock > 0 ? (
                <span className="inline-block text-[10px] font-bold text-emerald-700 bg-emerald-100/70 px-2 py-0.5 rounded-md">
                  ✓ En stock ({matchedProduct.stock} unités)
                </span>
              ) : (
                <span className="inline-block text-[10px] font-bold text-red-700 bg-red-100 px-2 py-0.5 rounded-md">
                  Rupture temporaire
                </span>
              )}
            </div>
          )}

          {/* Delivery & Smart ETA Grid */}
          <div className="grid grid-cols-2 gap-2 pt-1">
            {/* Dynamic ETA with info trigger */}
            <div className="bg-slate-50 rounded-2xl p-2 border border-slate-200/80 text-left">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                  <Clock className="w-3 h-3 text-orange-600" />
                  Livraison estimée
                </span>
                <button
                  type="button"
                  onClick={() => setShowEtaDetails(!showEtaDetails)}
                  className="text-slate-400 hover:text-orange-600 transition-colors"
                  title="Voir le calcul d'estimation intelligent"
                >
                  <Info className="w-3 h-3" />
                </button>
              </div>
              <p className="text-xs font-black text-slate-900 mt-0.5 flex items-center gap-1">
                <span>{estimatedDeliveryMin}</span>
                <span className="text-[9px] font-bold text-emerald-600 bg-emerald-50 px-1 rounded">
                  IA Live
                </span>
              </p>
            </div>

            {/* Delivery Fee */}
            <div className="bg-slate-50 rounded-2xl p-2 border border-slate-200/80 text-left">
              <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                <Bike className="w-3 h-3 text-blue-600" />
                Frais de livraison
              </span>
              <p className="text-xs font-black text-slate-900 mt-0.5">
                {isFreeDelivery ? (
                  <span className="text-emerald-700 font-extrabold">Gratuit (0 {currencySymbol})</span>
                ) : (
                  <span>{deliveryFee.toLocaleString('fr-FR')} {currencySymbol}</span>
                )}
              </p>
            </div>
          </div>

          {/* Expandable ETA Breakdown Tooltip */}
          {showEtaDetails && (
            <div className="p-2.5 rounded-2xl bg-slate-900 text-white text-[10px] space-y-1.5 animate-fadeIn">
              <div className="flex items-center justify-between font-black text-amber-300 text-[11px] pb-1 border-b border-slate-700">
                <span className="flex items-center gap-1">
                  <Zap className="w-3 h-3 text-amber-400" />
                  Calcul Estimation Intelligente BFLV
                </span>
                <span className="text-emerald-400">{etaBreakdown.trafficLabel}</span>
              </div>
              <p className="text-slate-300 leading-relaxed">
                • Préparation boutique : <strong>{etaBreakdown.prepTimeMin} min</strong><br />
                • Récupération coursier : <strong>{etaBreakdown.driverPickupMin} min</strong><br />
                • Trajet ({distanceFormatted}) : <strong>{etaBreakdown.roadTravelMin} min</strong><br />
                • Ajustement trafic : <strong>+{etaBreakdown.trafficDelayMin} min</strong>
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Action Footer Buttons */}
      <div className="p-4 pt-0 space-y-2">
        <div className="grid grid-cols-2 gap-2">
          {matchedProduct && onAddToCart && (
            <button
              id={`btn-add-cart-${matchedProduct.id}`}
              type="button"
              onClick={() => onAddToCart(matchedProduct)}
              className="w-full py-2.5 px-3 rounded-2xl bg-orange-100 hover:bg-orange-200 text-orange-800 text-xs font-extrabold flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-xs"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>Ajouter</span>
            </button>
          )}

          {matchedProduct && (
            <button
              type="button"
              onClick={() => {
                const convId = startConversation(currentUser?.id || 'usr_client_sample', enterprise.id, matchedProduct);
                navigateTo('bflv_discussion');
                showToast(`💬 Discussion lancée avec ${enterprise.name}`);
              }}
              className="w-full py-2.5 px-3 rounded-2xl bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-black flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-xs"
              title="Discuter et négocier le prix avec le vendeur"
            >
              <span>💬 Discuter</span>
            </button>
          )}

          {matchedProduct && onDirectOrder && (
            <button
              id={`btn-direct-order-${matchedProduct.id}`}
              type="button"
              onClick={() => onDirectOrder(matchedProduct)}
              className="col-span-2 w-full py-2.5 px-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-xs"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-amber-300" />
              <span>Commander immédiatement</span>
            </button>
          )}

          {(!matchedProduct || (!onAddToCart && !onDirectOrder)) && (
            <button
              type="button"
              onClick={() => onSelectEnterprise(enterprise.id)}
              className="col-span-2 w-full py-2.5 px-4 rounded-2xl bg-orange-600 hover:bg-orange-700 text-white text-xs font-black flex items-center justify-center gap-2 transition-all cursor-pointer shadow-md shadow-orange-500/20"
            >
              <span>Visiter la Boutique</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {matchedProduct && (
          <button
            type="button"
            onClick={() => onSelectEnterprise(enterprise.id)}
            className="w-full py-1.5 text-[11px] font-bold text-slate-500 hover:text-orange-600 flex items-center justify-center gap-1 transition-colors cursor-pointer"
          >
            <span>Voir toute la boutique ({enterprise.name})</span>
            <ExternalLink className="w-3 h-3" />
          </button>
        )}
      </div>
    </div>
  );
};
