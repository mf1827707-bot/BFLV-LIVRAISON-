import React, { useState } from 'react';
import { Product } from '../../types';
import { useApp } from '../../context/AppContext';
import { Sparkles, DollarSign, X, Check, ShoppingBag } from 'lucide-react';

interface PriceOfferModalProps {
  isOpen: boolean;
  onClose: () => void;
  product: Product;
  conversationId: string;
}

export const PriceOfferModal: React.FC<PriceOfferModalProps> = ({
  isOpen,
  onClose,
  product,
  conversationId,
}) => {
  const { sendPriceOffer, selectedCountry, showToast } = useApp();
  const currencySymbol = selectedCountry?.currencySymbol || 'FCFA';

  const [proposedPrice, setProposedPrice] = useState<number>(Math.round(product.price * 0.9));
  const [quantity, setQuantity] = useState<number>(1);
  const [message, setMessage] = useState<string>('Bonjour, je souhaite négocier ce tarif pour cette commande.');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!proposedPrice || proposedPrice <= 0) {
      showToast('Veuillez saisir un prix proposé valide.');
      return;
    }

    sendPriceOffer(
      conversationId,
      product.id,
      product.name,
      product.image,
      product.price,
      Number(proposedPrice),
      Number(quantity)
    );

    showToast(`💡 Proposition de ${Number(proposedPrice).toLocaleString()} ${currencySymbol} envoyée au vendeur !`);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-white rounded-3xl max-w-md w-full shadow-2xl border border-slate-200 overflow-hidden animate-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="bg-gradient-to-r from-orange-600 to-amber-500 text-white p-5 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-white/20 backdrop-blur-md flex items-center justify-center text-amber-200">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] font-black uppercase tracking-wider text-amber-100">
                BFLV DISCUSSION • NÉGOCIATION DE PRIX
              </span>
              <h3 className="text-base font-black">Proposer un prix</h3>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 text-white/80 hover:text-white rounded-full hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {/* Product preview */}
          <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-2xl border border-slate-200">
            <img
              src={product.image}
              alt={product.name}
              className="w-14 h-14 rounded-xl object-cover border border-slate-300"
            />
            <div className="flex-1 min-w-0">
              <h4 className="font-extrabold text-xs text-slate-900 truncate">{product.name}</h4>
              <div className="text-[11px] text-slate-500 mt-0.5">
                Prix initial : <strong className="text-slate-900">{product.price.toLocaleString()} {currencySymbol}</strong>
              </div>
            </div>
          </div>

          {/* Proposed Price Input */}
          <div>
            <label className="block text-xs font-black text-slate-700 uppercase mb-1 flex items-center gap-1">
              <DollarSign className="w-3.5 h-3.5 text-orange-600" />
              <span>Votre prix proposé ({currencySymbol}) *</span>
            </label>
            <input
              type="number"
              min="100"
              step="50"
              value={proposedPrice}
              onChange={(e) => setProposedPrice(Number(e.target.value))}
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm font-black text-orange-600 focus:bg-white focus:ring-2 focus:ring-orange-500 focus:outline-hidden"
              required
            />
          </div>

          {/* Quantity */}
          <div>
            <label className="block text-xs font-black text-slate-700 uppercase mb-1">
              Quantité souhaitée *
            </label>
            <input
              type="number"
              min="1"
              max="1000"
              value={quantity}
              onChange={(e) => setQuantity(Number(e.target.value))}
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs font-bold text-slate-900 focus:bg-white focus:ring-2 focus:ring-orange-500 focus:outline-hidden"
              required
            />
          </div>

          {/* Message */}
          <div>
            <label className="block text-xs font-black text-slate-700 uppercase mb-1">
              Message au vendeur (optionnel)
            </label>
            <textarea
              rows={2}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full p-3 bg-slate-50 border border-slate-300 rounded-xl text-xs text-slate-900 focus:bg-white focus:ring-2 focus:ring-orange-500 focus:outline-hidden"
            />
          </div>

          {/* Actions */}
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer"
            >
              Annuler
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-gradient-to-r from-orange-600 to-amber-500 hover:from-orange-700 hover:to-amber-600 text-white text-xs font-black shadow-md cursor-pointer flex items-center gap-1.5"
            >
              <Check className="w-4 h-4" />
              <span>Envoyer la proposition</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
