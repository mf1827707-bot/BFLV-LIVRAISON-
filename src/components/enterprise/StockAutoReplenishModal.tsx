import React, { useState } from 'react';
import { Enterprise, Product } from '../../types';
import { useApp } from '../../context/AppContext';
import {
  X,
  Layers,
  Sparkles,
  Truck,
  AlertTriangle,
  ArrowRight,
  Plus,
  Minus,
  CheckCircle2,
  Building2,
  DollarSign,
  Clock,
  ShieldCheck,
  Zap,
} from 'lucide-react';

interface StockAutoReplenishModalProps {
  isOpen: boolean;
  onClose: () => void;
  enterprise: Enterprise;
  products: Product[];
}

export const StockAutoReplenishModal: React.FC<StockAutoReplenishModalProps> = ({
  isOpen,
  onClose,
  enterprise,
  products,
}) => {
  const { selectedCountry, enterprises, showToast } = useApp();
  const currencySymbol = selectedCountry?.currencySymbol || 'FCFA';

  // Identify low stock products
  const lowStockItems = products.filter((p) => (p.stock || 0) <= 5);

  // Selected supplier from other enterprises or wholesale hubs
  const wholesaleSuppliers = enterprises.filter((e) => e.id !== enterprise.id && (e.isOfficial || e.rating >= 4.7));
  const defaultSupplier = wholesaleSuppliers[0] || enterprise;

  const [selectedSupplierId, setSelectedSupplierId] = useState(defaultSupplier.id);
  const [replenishQuantities, setReplenishQuantities] = useState<Record<string, number>>(() => {
    const initial: Record<string, number> = {};
    lowStockItems.forEach((p) => {
      initial[p.id] = 20; // Default reorder batch
    });
    return initial;
  });

  if (!isOpen) return null;

  const currentSupplier = enterprises.find((e) => e.id === selectedSupplierId) || defaultSupplier;

  const handleUpdateQty = (productId: string, delta: number) => {
    setReplenishQuantities((prev) => ({
      ...prev,
      [productId]: Math.max(5, (prev[productId] || 20) + delta),
    }));
  };

  // Wholesale calculation: 65% of retail price
  const totalWholesaleAmount = lowStockItems.reduce((sum, p) => {
    const qty = replenishQuantities[p.id] || 20;
    const wholesaleUnitPrice = Math.round(p.price * 0.65);
    return sum + wholesaleUnitPrice * qty;
  }, 0);

  const handleTriggerB2BOrder = () => {
    showToast(
      `📦 Bon de réapprovisionnement B2B généré avec succès ! Commande envoyée à "${currentSupplier.name}" (Arrivée estimée : 2h30).`
    );
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-950/80 backdrop-blur-xs overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-2xl w-full shadow-2xl overflow-hidden border border-slate-200 my-4 flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white p-5 flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-amber-500/20 border border-amber-400/30 flex items-center justify-center text-amber-400">
              <Layers className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] uppercase font-black px-2 py-0.5 rounded-full bg-amber-500/30 text-amber-300 border border-amber-400/30">
                  Stock Intelligent B2B
                </span>
                <span className="text-xs text-amber-200">
                  {lowStockItems.length} article(s) à réapprovisionner
                </span>
              </div>
              <h2 className="text-base sm:text-lg font-black text-white">
                Réapprovisionnement Automatique B2B
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-slate-300 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Supplier Selector */}
        <div className="bg-indigo-50 p-4 border-b border-indigo-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <span className="text-[10px] font-black uppercase text-indigo-900 block">
              Fournisseur Grossiste Agréé BFLV :
            </span>
            <div className="flex items-center gap-2 mt-1">
              <Building2 className="w-4 h-4 text-indigo-600" />
              <select
                value={selectedSupplierId}
                onChange={(e) => setSelectedSupplierId(e.target.value)}
                className="bg-white border border-indigo-200 rounded-xl px-3 py-1.5 text-xs font-bold text-slate-800 shadow-xs focus:ring-2 focus:ring-indigo-500"
              >
                {wholesaleSuppliers.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} ({s.address || 'Plateau'} - Tarif Grossiste Certifié)
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="text-right sm:text-right">
            <span className="text-[10px] font-bold text-indigo-700 block">Délai d'acheminement ETA :</span>
            <span className="text-xs font-black text-indigo-950 flex items-center gap-1 sm:justify-end">
              <Clock className="w-3.5 h-3.5 text-indigo-600" />
              <span>~2h30 (Corridor Express)</span>
            </span>
          </div>
        </div>

        {/* Content List */}
        <div className="p-6 overflow-y-auto space-y-4 flex-1">
          {lowStockItems.length === 0 ? (
            <div className="text-center py-8 bg-slate-50 rounded-2xl border border-slate-200">
              <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto mb-2" />
              <h4 className="text-sm font-bold text-slate-800">Tous vos stocks sont à un niveau optimal !</h4>
              <p className="text-xs text-slate-500 mt-1">
                Aucun produit ne se trouve sous le seuil critique de 5 unités.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {lowStockItems.map((prod) => {
                const qty = replenishQuantities[prod.id] || 20;
                const wholesalePrice = Math.round(prod.price * 0.65);
                const subtotal = wholesalePrice * qty;

                return (
                  <div
                    key={prod.id}
                    className="p-4 rounded-2xl border border-slate-200 bg-white hover:border-indigo-300 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs"
                  >
                    <div className="flex items-center gap-3">
                      {prod.image ? (
                        <img
                          src={prod.image}
                          alt={prod.name}
                          className="w-12 h-12 rounded-xl object-cover border border-slate-200"
                        />
                      ) : (
                        <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center font-bold text-base border border-amber-200">
                          📦
                        </div>
                      )}
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-rose-100 text-rose-800 border border-rose-200">
                            Stock restant : {prod.stock || 0}
                          </span>
                        </div>
                        <h4 className="text-sm font-black text-slate-900 mt-0.5">{prod.name}</h4>
                        <div className="text-xs text-slate-500 mt-0.5 space-x-2">
                          <span>Prix public : {prod.price.toLocaleString()} {currencySymbol}</span>
                          <span>•</span>
                          <span className="font-bold text-emerald-700">
                            Tarif B2B Grossiste (-35%) : {wholesalePrice.toLocaleString()} {currencySymbol}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Quantity controls */}
                    <div className="flex items-center justify-between sm:justify-end gap-4 border-t sm:border-t-0 pt-2 sm:pt-0">
                      <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl border border-slate-200">
                        <button
                          type="button"
                          onClick={() => handleUpdateQty(prod.id, -5)}
                          className="w-7 h-7 rounded-lg bg-white hover:bg-slate-200 text-slate-700 font-black flex items-center justify-center cursor-pointer shadow-2xs"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="w-10 text-center font-mono font-black text-xs text-slate-900">
                          +{qty}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleUpdateQty(prod.id, 5)}
                          className="w-7 h-7 rounded-lg bg-white hover:bg-slate-200 text-slate-700 font-black flex items-center justify-center cursor-pointer shadow-2xs"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="text-right">
                        <span className="text-[10px] text-slate-400 block font-bold">Total ligne B2B</span>
                        <span className="font-mono font-black text-xs text-slate-900">
                          {subtotal.toLocaleString()} {currencySymbol}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer with totals and action */}
        <div className="bg-slate-50 p-5 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4 flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-emerald-100 text-emerald-800">
              <DollarSign className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] font-bold text-slate-500 uppercase block">
                Total Commande Approvisionnement
              </span>
              <div className="text-lg font-black text-slate-900 font-mono">
                {totalWholesaleAmount.toLocaleString()} {currencySymbol}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <button
              type="button"
              onClick={onClose}
              className="w-1/2 sm:w-auto px-4 py-2.5 rounded-2xl bg-white border border-slate-200 text-slate-700 text-xs font-bold hover:bg-slate-100 cursor-pointer"
            >
              Annuler
            </button>
            <button
              type="button"
              onClick={handleTriggerB2BOrder}
              disabled={lowStockItems.length === 0}
              className="w-1/2 sm:w-auto px-5 py-2.5 rounded-2xl bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 disabled:opacity-50 text-white text-xs font-black shadow-md flex items-center justify-center gap-2 cursor-pointer active:scale-95 transition-all"
            >
              <Zap className="w-4 h-4 text-amber-300" />
              <span>Valider & Commander par IA</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
