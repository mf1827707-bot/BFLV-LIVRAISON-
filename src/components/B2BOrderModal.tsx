import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { useI18n } from '../i18n/I18nContext';
import { Enterprise, Product } from '../types';
import { TransportMode, DeliveryScope } from '../types/etaTypes';
import {
  determineDeliveryScope,
  calculateHaversineKm,
  TRANSPORT_AVERAGE_SPEEDS_KMH,
  getCountryFlag,
  INTERURBAN_DISTANCES_KM,
  INTERNATIONAL_REFERENCE_DISTANCES_KM,
} from '../utils/bflvEtaEngine';
import {
  Building2,
  Package,
  Truck,
  Plane,
  Ship,
  Train,
  Clock,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  X,
  Plus,
  Minus,
  Sparkles,
  FileText,
  DollarSign,
} from 'lucide-react';

interface B2BOrderModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentEnterprise?: Enterprise;
  buyerEnterprise?: Enterprise;
}

export const B2BOrderModal: React.FC<B2BOrderModalProps> = ({
  isOpen,
  onClose,
  currentEnterprise: propEnterprise,
  buyerEnterprise,
}) => {
  const currentEnterprise = (buyerEnterprise || propEnterprise) as Enterprise;
  const { enterprises, products, showToast, selectedCountry } = useApp();
  const { t } = useI18n();

  // Target Supplier Enterprise
  const otherEnterprises = enterprises.filter((e) => e.id !== currentEnterprise.id);
  const [selectedSupplierId, setSelectedSupplierId] = useState<string>(
    otherEnterprises[0]?.id || ''
  );

  const supplier = enterprises.find((e) => e.id === selectedSupplierId) || otherEnterprises[0];
  const supplierProducts = products.filter((p) => p.enterpriseId === supplier?.id && p.isAvailable);

  // Selected quantities for B2B wholesale order
  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const [selectedMode, setSelectedMode] = useState<TransportMode>('camion');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen || !supplier) return null;

  const originCity = supplier.city || 'Dakar';
  const originCountry = supplier.country || 'Sénégal';
  const destCity = currentEnterprise.city || 'Thiès';
  const destCountry = currentEnterprise.country || 'Sénégal';

  const scope: DeliveryScope = determineDeliveryScope(originCity, originCountry, destCity, destCountry, true);

  // Calculate Distance & ETA
  let distanceKm = 85;
  let etaText = '24-48h';
  if (scope === 'city_to_city') {
    const key = `${originCity}_${destCity}`;
    distanceKm = INTERURBAN_DISTANCES_KM[key] || 95;
    etaText = 'Aujourd’hui (~3h de trajet)';
  } else if (scope === 'country_to_country' || scope === 'city_to_country' || scope === 'country_to_city') {
    const key = `${originCountry}_${destCountry}`;
    const intl = INTERNATIONAL_REFERENCE_DISTANCES_KM[key] || { km: 3800, daysMin: 2, daysMax: 4 };
    distanceKm = intl.km;
    etaText = `${intl.daysMin} à ${intl.daysMax} jours`;
  }

  const handleQuantityChange = (productId: string, delta: number) => {
    setQuantities((prev) => {
      const curr = prev[productId] || 0;
      const next = Math.max(0, curr + delta);
      return { ...prev, [productId]: next };
    });
  };

  const selectedItems = supplierProducts
    .filter((p) => (quantities[p.id] || 0) > 0)
    .map((p) => ({
      product: p,
      quantity: quantities[p.id],
      total: p.price * quantities[p.id],
    }));

  const subtotal = selectedItems.reduce((acc, item) => acc + item.total, 0);
  const wholesaleDiscount = subtotal > 50000 ? Math.round(subtotal * 0.1) : 0;
  const shippingCost = selectedMode === 'avion' ? 15000 : selectedMode === 'camion' ? 5000 : 3000;
  const grandTotal = Math.max(0, subtotal - wholesaleDiscount + shippingCost);

  const currency = supplier.currency || selectedCountry?.currencySymbol || 'FCFA';

  const handleConfirmB2BOrder = () => {
    if (selectedItems.length === 0) {
      showToast('Veuillez sélectionner au moins 1 produit fournisseur.');
      return;
    }

    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      showToast(`Commande B2B Inter-Entreprises transmise avec succès à ${supplier.name} !`);
      onClose();
    }, 900);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
      <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-slate-200">
        {/* Header */}
        <div className="sticky top-0 bg-white/95 backdrop-blur-md px-6 py-4 border-b border-slate-100 flex items-center justify-between z-10">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-800">
                  B2B Inter-Entreprises
                </span>
                <span className="text-xs font-bold text-slate-500">
                  Commande Fournisseur & Gros
                </span>
              </div>
              <h2 className="text-base font-black text-slate-900">
                Approvisionnement & Fret BFLV
              </h2>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-full cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Supplier Selection */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-2">
              1. Choisir l'entreprise fournisseur partenaire :
            </label>
            <select
              value={selectedSupplierId}
              onChange={(e) => {
                setSelectedSupplierId(e.target.value);
                setQuantities({});
              }}
              className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 text-xs font-bold text-slate-800 focus:ring-2 focus:ring-indigo-500"
            >
              {otherEnterprises.map((ent) => (
                <option key={ent.id} value={ent.id}>
                  {ent.name} • {ent.city} ({ent.country || 'Sénégal'}) — {ent.categoryLabel}
                </option>
              ))}
            </select>
          </div>

          {/* Route & Dynamic ETA Banner */}
          <div className="p-4 rounded-2xl bg-gradient-to-br from-indigo-50 via-slate-50 to-white border border-indigo-100 text-xs">
            <div className="flex items-center justify-between gap-2 mb-3">
              <span className="text-[10px] font-black uppercase text-indigo-700 tracking-wider">
                Corridor Logistique BFLV
              </span>
              <span className="text-[11px] font-bold text-slate-500">
                {distanceKm} km réels
              </span>
            </div>

            <div className="flex items-center justify-between gap-2 py-2 px-3 rounded-xl bg-white border border-indigo-50">
              <div className="text-left">
                <span className="text-[10px] text-slate-400 font-bold block">Expéditeur</span>
                <span className="font-extrabold text-slate-800">
                  {getCountryFlag(originCountry)} {originCity}
                </span>
              </div>
              <div className="flex flex-col items-center px-2">
                <ArrowRight className="w-4 h-4 text-indigo-600" />
                <span className="text-[9px] font-black text-indigo-700">Fret BFLV</span>
              </div>
              <div className="text-right">
                <span className="text-[10px] text-slate-400 font-bold block">Destinataire (Vous)</span>
                <span className="font-extrabold text-slate-800">
                  {getCountryFlag(destCountry)} {destCity}
                </span>
              </div>
            </div>

            <div className="mt-3 flex items-center justify-between pt-2 border-t border-indigo-50/60">
              <div className="flex items-center gap-1.5 text-indigo-950 font-bold">
                <Clock className="w-4 h-4 text-indigo-600" />
                <span>ETA Estimée : <strong className="text-indigo-600">{etaText}</strong></span>
              </div>
              <span className="text-[10px] text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                Garantie Fret BFLV
              </span>
            </div>
          </div>

          {/* Transport Mode Selection */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-2">
              2. Moyen de transport logistique adapté :
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {[
                { id: 'camionnette', label: 'Camionnette', icon: Truck, desc: 'Urbain / Express' },
                { id: 'camion', label: 'Camion Lourd', icon: Truck, desc: 'Interurbain / Gros volume' },
                { id: 'avion', label: 'Fret Aérien', icon: Plane, desc: 'International Express' },
                { id: 'train', label: 'Fret Ferroviaire', icon: Train, desc: 'Éco-Responsable' },
              ].map((m) => {
                const Icon = m.icon;
                const isSelected = selectedMode === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setSelectedMode(m.id as TransportMode)}
                    className={`p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                      isSelected
                        ? 'border-indigo-600 bg-indigo-50/70 text-indigo-950 shadow-xs ring-1 ring-indigo-500'
                        : 'border-slate-200 hover:border-slate-300 bg-white text-slate-700'
                    }`}
                  >
                    <Icon className={`w-5 h-5 mb-1.5 ${isSelected ? 'text-indigo-600' : 'text-slate-500'}`} />
                    <p className="text-xs font-black">{m.label}</p>
                    <p className="text-[10px] text-slate-400">{m.desc}</p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Supplier Catalog for wholesale purchase */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-2">
              3. Produits & Marchandises disponibles chez {supplier.name} :
            </label>

            {supplierProducts.length === 0 ? (
              <p className="text-xs text-slate-400 italic p-4 text-center border border-dashed rounded-2xl">
                Aucun produit actuellement au catalogue de ce fournisseur.
              </p>
            ) : (
              <div className="space-y-2.5 max-h-60 overflow-y-auto pr-1">
                {supplierProducts.map((p) => {
                  const qty = quantities[p.id] || 0;
                  return (
                    <div
                      key={p.id}
                      className="p-3 rounded-2xl bg-white border border-slate-200 flex items-center justify-between gap-3 shadow-2xs hover:border-slate-300"
                    >
                      <img
                        src={p.image}
                        alt={p.name}
                        className="w-12 h-12 rounded-xl object-cover border border-slate-100 flex-shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <h4 className="text-xs font-black text-slate-900 truncate">{p.name}</h4>
                        <p className="text-[11px] font-bold text-indigo-600">
                          {p.price.toLocaleString()} {currency} / unité
                        </p>
                        <span className="text-[10px] text-slate-400">Stock dispo : {p.stock}</span>
                      </div>

                      {/* Quantity Controller */}
                      <div className="flex items-center gap-1.5 bg-slate-50 p-1 rounded-xl border border-slate-200">
                        <button
                          type="button"
                          onClick={() => handleQuantityChange(p.id, -1)}
                          disabled={qty === 0}
                          className="w-7 h-7 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-slate-600 disabled:opacity-30 cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="w-8 text-center text-xs font-black text-slate-900">
                          {qty}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleQuantityChange(p.id, 1)}
                          className="w-7 h-7 rounded-lg bg-indigo-600 text-white flex items-center justify-center cursor-pointer hover:bg-indigo-700"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Order Summary & Pricing */}
          {selectedItems.length > 0 && (
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs space-y-2">
              <div className="flex justify-between text-slate-600">
                <span>Sous-total articles B2B ({selectedItems.reduce((a, b) => a + b.quantity, 0)} pièces) :</span>
                <span className="font-bold text-slate-900">{subtotal.toLocaleString()} {currency}</span>
              </div>
              {wholesaleDiscount > 0 && (
                <div className="flex justify-between text-emerald-600 font-bold">
                  <span>Remise B2B Volume (10%) :</span>
                  <span>-{wholesaleDiscount.toLocaleString()} {currency}</span>
                </div>
              )}
              <div className="flex justify-between text-slate-600">
                <span>Frais logistique Fret ({selectedMode}) :</span>
                <span className="font-bold text-slate-900">{shippingCost.toLocaleString()} {currency}</span>
              </div>
              <div className="pt-2 border-t border-slate-200 flex justify-between text-sm font-black text-slate-900">
                <span>Total Facture Proforma :</span>
                <span className="text-indigo-600">{grandTotal.toLocaleString()} {currency}</span>
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="sticky bottom-0 bg-white px-6 py-4 border-t border-slate-100 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50 cursor-pointer"
          >
            Annuler
          </button>
          <button
            type="button"
            onClick={handleConfirmB2BOrder}
            disabled={selectedItems.length === 0 || isSubmitting}
            className="px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-xs font-bold shadow-md flex items-center gap-2 cursor-pointer"
          >
            {isSubmitting ? (
              <span>Transmission B2B...</span>
            ) : (
              <>
                <FileText className="w-4 h-4" />
                <span>Valider la commande B2B</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
