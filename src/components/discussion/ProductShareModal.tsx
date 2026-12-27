import React, { useState } from 'react';
import { Product } from '../../types';
import { useApp } from '../../context/AppContext';
import { Sparkles, Package, X, Check, Search } from 'lucide-react';

interface ProductShareModalProps {
  isOpen: boolean;
  onClose: () => void;
  conversationId: string;
}

export const ProductShareModal: React.FC<ProductShareModalProps> = ({
  isOpen,
  onClose,
  conversationId,
}) => {
  const { products, sendMessage, selectedCountry, showToast } = useApp();
  const currencySymbol = selectedCountry?.currencySymbol || 'FCFA';

  const [searchFilter, setSearchFilter] = useState('');

  if (!isOpen) return null;

  const validProducts = products.filter(
    (p) => !p.isEmptyCage && p.name && p.price > 0 && p.isAvailable
  );

  const filteredProducts = validProducts.filter(
    (p) =>
      p.name.toLowerCase().includes(searchFilter.toLowerCase()) ||
      p.category.toLowerCase().includes(searchFilter.toLowerCase())
  );

  const handleShareProduct = (product: Product) => {
    sendMessage(conversationId, `Regardez cet article : ${product.name}`, 'product_share', {
      productShare: {
        productId: product.id,
        name: product.name,
        price: product.price,
        image: product.image,
        category: product.category,
        isAvailable: product.isAvailable,
      },
    });

    showToast(`📦 Article "${product.name}" partagé dans la discussion !`);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-white rounded-3xl max-w-lg w-full shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[85vh] animate-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="bg-gradient-to-r from-orange-600 to-amber-500 text-white p-5 flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-white/20 backdrop-blur-md flex items-center justify-center text-amber-200">
              <Package className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] font-black uppercase tracking-wider text-amber-100">
                BFLV DISCUSSION • PARTAGE CATALOGUE
              </span>
              <h3 className="text-base font-black">Partager un article</h3>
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

        {/* Search */}
        <div className="p-4 border-b border-slate-100 flex-shrink-0">
          <div className="relative flex items-center">
            <Search className="w-4 h-4 text-slate-400 absolute left-3" />
            <input
              type="text"
              value={searchFilter}
              onChange={(e) => setSearchFilter(e.target.value)}
              placeholder="Rechercher un produit à partager..."
              className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:bg-white focus:ring-2 focus:ring-orange-500 focus:outline-hidden"
            />
          </div>
        </div>

        {/* Products List */}
        <div className="p-4 overflow-y-auto space-y-3 flex-1">
          {filteredProducts.length === 0 ? (
            <div className="text-center py-8 text-slate-400 text-xs font-bold">
              Aucun produit trouvé.
            </div>
          ) : (
            filteredProducts.map((p) => (
              <div
                key={p.id}
                onClick={() => handleShareProduct(p)}
                className="flex items-center justify-between p-3 rounded-2xl bg-slate-50 hover:bg-orange-50 border border-slate-200 hover:border-orange-300 transition-all cursor-pointer group"
              >
                <div className="flex items-center gap-3">
                  <img
                    src={p.image}
                    alt={p.name}
                    className="w-12 h-12 rounded-xl object-cover border border-slate-200 flex-shrink-0"
                  />
                  <div>
                    <h4 className="font-extrabold text-xs text-slate-900 group-hover:text-orange-600 line-clamp-1">
                      {p.name}
                    </h4>
                    <p className="text-[11px] text-slate-500 font-medium">
                      {p.price.toLocaleString()} {currencySymbol} • {p.category}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  className="px-3 py-1.5 bg-orange-600 hover:bg-orange-700 text-white rounded-xl text-xs font-black shadow-xs flex items-center gap-1"
                >
                  <span>Partager</span>
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
