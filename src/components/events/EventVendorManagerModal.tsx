import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { EventProduct, EventProductCategory, EventProductSubcategory, EventPricingType } from '../../types/eventTypes';
import {
  X,
  Plus,
  Store,
  DollarSign,
  Package,
  Calendar,
  CheckCircle2,
  Trash2,
  AlertCircle,
  Sparkles,
  Users,
  Clock,
  Layers,
  ShieldCheck,
  FileText,
} from 'lucide-react';

interface EventVendorManagerModalProps {
  isOpen: boolean;
  onClose: () => void;
  enterpriseId?: string;
  enterpriseName?: string;
}

export const EventVendorManagerModal: React.FC<EventVendorManagerModalProps> = ({
  isOpen,
  onClose,
  enterpriseId = 'ent_fatou',
  enterpriseName = 'Traiteur Fatou Gourmet & Réceptions',
}) => {
  const {
    eventProducts,
    addEventProduct,
    deleteEventProduct,
    eventQuotations,
    updateEventQuotationStatus,
    selectedCountry,
    enterprises,
    currentUser,
    showToast,
  } = useApp();

  const [activeTab, setActiveTab] = useState<'catalog' | 'add_product' | 'quotations'>('catalog');

  const eventEnterprises = enterprises.filter((e) => e.isEventVendor || e.id === enterpriseId || e.id === currentUser?.enterpriseId);
  const [selectedEntId, setSelectedEntId] = useState<string>(
    currentUser?.enterpriseId || enterpriseId || (eventEnterprises[0]?.id ?? 'ent_fatou')
  );

  const currentEnt = enterprises.find((e) => e.id === selectedEntId) || eventEnterprises[0] || {
    id: enterpriseId || 'ent_fatou',
    name: enterpriseName || 'Traiteur Fatou Gourmet & Réceptions',
    city: 'Dakar',
    phone: '+221 77 000 00 00',
  };

  const activeEnterpriseId = currentEnt.id;
  const activeEnterpriseName = currentEnt.name;

  // Form states for adding an event product
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<EventProductCategory>('nourriture');
  const [subcategory, setSubcategory] = useState<EventProductSubcategory>('repas_prepare');
  const [pricingType, setPricingType] = useState<EventPricingType>('achat');
  const [price, setPrice] = useState<number>(25000);
  const [rentalDeposit, setRentalDeposit] = useState<number>(15000);
  const [rentalDurationHours, setRentalDurationHours] = useState<number>(24);
  const [guestCapacity, setGuestCapacity] = useState<number>(50);
  const [minOrderQty, setMinOrderQty] = useState<number>(1);
  const [availableStock, setAvailableStock] = useState<number>(10);
  const [leadTimeHours, setLeadTimeHours] = useState<number>(48);
  const [dimensions, setDimensions] = useState<string>('');
  const [isHalal, setIsHalal] = useState<boolean>(true);
  const [imageUrl, setImageUrl] = useState<string>('https://images.unsplash.com/photo-1555244162-803834f70033?w=600&auto=format&fit=crop&q=80');

  if (!isOpen) return null;

  const currencySymbol = selectedCountry?.currencySymbol || 'FCFA';

  // Vendor's own products
  const vendorProducts = eventProducts.filter(
    (p) => p.enterpriseId === activeEnterpriseId || p.enterpriseName.toLowerCase().includes(activeEnterpriseName.toLowerCase())
  );

  // Quotes relevant to this vendor
  const vendorQuotations = eventQuotations.filter((q) =>
    q.items.some((item) => item.enterpriseId === activeEnterpriseId || item.enterpriseName.toLowerCase().includes(activeEnterpriseName.toLowerCase()))
  );

  const handleCreateProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      showToast('Veuillez renseigner un titre de prestation.');
      return;
    }

    addEventProduct({
      name: name.trim(),
      description: description.trim() || 'Prestation événementielle officielle partenaire BFLV.',
      category,
      subcategory,
      pricingType,
      price: Number(price),
      rentalDeposit: pricingType === 'location' ? Number(rentalDeposit) : undefined,
      rentalDurationHours: pricingType === 'location' ? Number(rentalDurationHours) : undefined,
      guestCapacityEstimate: guestCapacity ? Number(guestCapacity) : undefined,
      minOrderQuantity: Number(minOrderQty) || 1,
      availableStock: Number(availableStock) || 10,
      image: imageUrl.trim(),
      enterpriseId: activeEnterpriseId,
      enterpriseName: activeEnterpriseName,
      enterpriseCity: currentEnt.city || selectedCountry?.capital || 'Dakar',
      enterprisePhone: currentEnt.phone || '+221 77 000 00 00',
      isAvailable: true,
      leadTimeHours: Number(leadTimeHours) || 24,
      isHalalCertified: isHalal,
      dimensionsOrSpecs: dimensions.trim() || undefined,
    });

    showToast(`Produit événementiel "${name}" publié pour ${activeEnterpriseName} !`);
    setName('');
    setDescription('');
    setActiveTab('catalog');
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/80 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4 overflow-y-auto animate-in fade-in">
      <div className="bg-white rounded-3xl max-w-3xl w-full p-4 sm:p-7 shadow-2xl border border-slate-200 relative my-auto max-h-[92vh] overflow-y-auto">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-200 pb-4 mb-5 gap-3">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-orange-600 flex items-center justify-center text-white text-2xl shadow-md">
              👑
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full bg-orange-100 text-orange-900">
                  Espace Fournisseur BFLV Événementiel
                </span>
              </div>
              <h2 className="text-lg sm:text-xl font-black text-slate-900 mt-0.5">
                Gestion des Prestations, Buffets & Mobilier
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {eventEnterprises.length > 1 && (
              <select
                value={selectedEntId}
                onChange={(e) => setSelectedEntId(e.target.value)}
                className="px-3 py-1.5 rounded-xl border border-slate-300 text-xs font-bold text-slate-800 bg-slate-50 focus:ring-2 focus:ring-orange-500"
              >
                {eventEnterprises.map((e) => (
                  <option key={e.id} value={e.id}>
                    {e.name}
                  </option>
                ))}
              </select>
            )}

            <button
              onClick={onClose}
              type="button"
              className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-full transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center gap-2 mb-6 border-b border-slate-100 pb-3">
          <button
            type="button"
            onClick={() => setActiveTab('catalog')}
            className={`px-4 py-2 rounded-xl text-xs font-black transition-all cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'catalog'
                ? 'bg-orange-600 text-white shadow-xs'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            <Package className="w-4 h-4" />
            <span>Mes Prestations ({vendorProducts.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('add_product')}
            className={`px-4 py-2 rounded-xl text-xs font-black transition-all cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'add_product'
                ? 'bg-orange-600 text-white shadow-xs'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            <Plus className="w-4 h-4" />
            <span>Ajouter une Prestation / Location</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('quotations')}
            className={`px-4 py-2 rounded-xl text-xs font-black transition-all cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'quotations'
                ? 'bg-orange-600 text-white shadow-xs'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            <FileText className="w-4 h-4" />
            <span>Demandes & Devis ({vendorQuotations.length})</span>
          </button>
        </div>

        {/* Tab 1: Catalog */}
        {activeTab === 'catalog' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>Articles et offres disponibles sur le portail BFLV Événementiel</span>
              <button
                type="button"
                onClick={() => setActiveTab('add_product')}
                className="text-orange-600 font-bold hover:underline flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                Ajouter une offre
              </button>
            </div>

            {vendorProducts.length === 0 ? (
              <div className="text-center py-12 px-4 rounded-3xl bg-slate-50 border border-dashed border-slate-200">
                <Store className="w-10 h-10 text-slate-400 mx-auto mb-2" />
                <h4 className="text-sm font-bold text-slate-800">Aucun produit événementiel publié</h4>
                <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1 mb-4">
                  Publiez vos plats traiteur, gâteaux, décors ou mobilier à la location pour recevoir des commandes de mariages et cérémonies.
                </p>
                <button
                  type="button"
                  onClick={() => setActiveTab('add_product')}
                  className="px-4 py-2 bg-orange-600 text-white text-xs font-black rounded-xl hover:bg-orange-700 cursor-pointer"
                >
                  Publier ma première prestation
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {vendorProducts.map((prod) => (
                  <div
                    key={prod.id}
                    className="p-3.5 rounded-2xl bg-white border border-slate-200 hover:border-orange-300 transition-all flex items-start gap-3 relative shadow-2xs"
                  >
                    <img
                      src={prod.image}
                      alt={prod.name}
                      className="w-16 h-16 rounded-xl object-cover border border-slate-100 flex-shrink-0"
                    />
                    <div className="flex-1 min-w-0 pr-6">
                      <div className="flex items-center gap-1.5">
                        <span
                          className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-md ${
                            prod.pricingType === 'location'
                              ? 'bg-blue-100 text-blue-800'
                              : 'bg-emerald-100 text-emerald-800'
                          }`}
                        >
                          {prod.pricingType === 'location' ? 'Location' : 'Achat'}
                        </span>
                        <span className="text-[10px] text-slate-400 uppercase font-bold truncate">
                          {prod.category}
                        </span>
                      </div>
                      <h4 className="text-xs font-bold text-slate-900 mt-1 truncate" title={prod.name}>
                        {prod.name}
                      </h4>
                      <div className="text-xs font-mono font-black text-orange-600 mt-0.5">
                        {prod.price.toLocaleString()} {currencySymbol}
                        {prod.pricingType === 'location' ? ' / 24h' : ''}
                      </div>
                      <div className="text-[10px] text-slate-500 mt-0.5">
                        Stock dispo : <strong>{prod.availableStock}</strong> • Délai : {prod.leadTimeHours}h
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        if (window.confirm(`Supprimer "${prod.name}" de l'espace BFLV Événementiel ?`)) {
                          deleteEventProduct(prod.id);
                          showToast(`Prestation "${prod.name}" retirée.`);
                        }
                      }}
                      className="absolute top-2.5 right-2.5 p-1 text-slate-300 hover:text-red-600 rounded-lg hover:bg-red-50 transition-colors cursor-pointer"
                      title="Supprimer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab 2: Add Product / Rental Item */}
        {activeTab === 'add_product' && (
          <form onSubmit={handleCreateProduct} className="space-y-4 text-xs">
            <div className="p-3.5 rounded-2xl bg-orange-50/70 border border-orange-200 text-orange-950 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-orange-600 flex-shrink-0" />
              <span>
                Vos prestations seront visibles instantanément par les organisateurs d'événements (mariages, baptêmes, conférences) de votre région.
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Nom de la prestation ou de l'article *</label>
                <input
                  type="text"
                  required
                  placeholder="Ex: Marmite Thiéboudienne royale 50 pers, Lot 50 Chaises Chiavari..."
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-orange-500"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Grand Pilier Événementiel</label>
                <select
                  value={category}
                  onChange={(e) => {
                    const cat = e.target.value as EventProductCategory;
                    setCategory(cat);
                    if (cat === 'fournitures') setPricingType('location');
                  }}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-bold"
                >
                  <option value="nourriture">🍲 Nourriture & Traiteur de fête</option>
                  <option value="decoration">💐 Décoration & Scénographie</option>
                  <option value="fournitures">🪑 Fournitures & Matériel de Réception</option>
                </select>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Type de Transaction</label>
                <select
                  value={pricingType}
                  onChange={(e) => setPricingType(e.target.value as EventPricingType)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-bold"
                >
                  <option value="achat">Vente Définitive (Consommable / Nourriture / Déco)</option>
                  <option value="location">Location Temporaire (Mobilier / Vaisselle / Décor)</option>
                </select>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  {pricingType === 'location' ? 'Tarif journalier de location (24h) *' : 'Prix de vente *'} ({currencySymbol})
                </label>
                <input
                  type="number"
                  required
                  min={100}
                  value={price}
                  onChange={(e) => setPrice(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-mono font-bold"
                />
              </div>

              {pricingType === 'location' && (
                <>
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">Caution de garantie remboursable ({currencySymbol})</label>
                    <input
                      type="number"
                      min={0}
                      value={rentalDeposit}
                      onChange={(e) => setRentalDeposit(Number(e.target.value))}
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-mono font-bold"
                    />
                    <span className="text-[10px] text-slate-400">Remboursée au client dès restitution conforme</span>
                  </div>

                  <div>
                    <label className="font-bold text-slate-700 block mb-1">Durée standard de location (heures)</label>
                    <input
                      type="number"
                      min={12}
                      value={rentalDurationHours}
                      onChange={(e) => setRentalDurationHours(Number(e.target.value))}
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl"
                    />
                  </div>
                </>
              )}

              <div>
                <label className="font-bold text-slate-700 block mb-1">Capacité estimée (Nombre d'invités)</label>
                <input
                  type="number"
                  min={1}
                  placeholder="Ex: 50"
                  value={guestCapacity}
                  onChange={(e) => setGuestCapacity(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Délai de préparation / réservation min (heures)</label>
                <input
                  type="number"
                  min={1}
                  placeholder="Ex: 24 ou 48"
                  value={leadTimeHours}
                  onChange={(e) => setLeadTimeHours(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Stock / Quantité disponible</label>
                <input
                  type="number"
                  min={1}
                  value={availableStock}
                  onChange={(e) => setAvailableStock(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">URL de l'image (Photo réelle du produit)</label>
                <input
                  type="url"
                  required
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl"
                />
              </div>
            </div>

            <div>
              <label className="font-bold text-slate-700 block mb-1">Description détaillée & Ingrédients / Caractéristiques</label>
              <textarea
                rows={3}
                placeholder="Précisez la composition du buffet, les dimensions du mobilier ou les détails de la scénographie..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-orange-500"
              />
            </div>

            <div className="flex items-center gap-2 pt-2">
              <input
                type="checkbox"
                id="isHalalCheck"
                checked={isHalal}
                onChange={(e) => setIsHalal(e.target.checked)}
                className="w-4 h-4 text-orange-600 rounded-sm"
              />
              <label htmlFor="isHalalCheck" className="font-bold text-slate-700 cursor-pointer">
                Certification Halal garantie (pour les viandes et repas traiteur)
              </label>
            </div>

            <div className="pt-4 border-t border-slate-100 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setActiveTab('catalog')}
                className="px-4 py-2.5 rounded-xl border border-slate-200 font-bold text-slate-600 hover:bg-slate-50 cursor-pointer"
              >
                Annuler
              </button>
              <button
                type="submit"
                className="px-6 py-2.5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-black shadow-md cursor-pointer"
              >
                Publier la prestation
              </button>
            </div>
          </form>
        )}

        {/* Tab 3: Incoming Quotations */}
        {activeTab === 'quotations' && (
          <div className="space-y-3">
            <div className="text-xs text-slate-500">
              Demandes de devis et réservations contenant vos produits événementiels :
            </div>

            {vendorQuotations.length === 0 ? (
              <div className="text-center py-10 bg-slate-50 rounded-2xl border border-dashed border-slate-200 text-xs text-slate-500">
                Aucune demande de devis en attente pour le moment.
              </div>
            ) : (
              vendorQuotations.map((q) => (
                <div key={q.id} className="p-4 rounded-2xl bg-white border border-slate-200 text-xs space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-mono font-black text-orange-600">#{q.quoteNumber}</span>
                    <span
                      className={`px-2 py-0.5 rounded-md font-bold uppercase text-[10px] ${
                        q.status === 'valide_pret_paiement'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {q.status}
                    </span>
                  </div>
                  <div className="font-bold text-slate-900">{q.eventTitle}</div>
                  <div className="text-slate-500">
                    Client : <strong>{q.clientName}</strong> ({q.clientPhone}) • Date : {q.eventDate} à {q.eventTime}
                  </div>
                  <div className="p-2 bg-slate-50 rounded-xl text-slate-700">
                    Vos articles demandés :
                    <ul className="list-disc list-inside mt-1 font-semibold">
                      {q.items
                        .filter((it) => it.enterpriseId === enterpriseId || it.enterpriseName.toLowerCase().includes(enterpriseName.toLowerCase()))
                        .map((it, i) => (
                          <li key={i}>
                            {it.name} (x{it.quantity}) — {(it.price * it.quantity).toLocaleString()} {currencySymbol}
                          </li>
                        ))}
                    </ul>
                  </div>

                  {q.status === 'en_verification_bflv' && (
                    <div className="flex justify-end gap-2 pt-2">
                      <button
                        type="button"
                        onClick={() => {
                          updateEventQuotationStatus(q.id, 'valide_pret_paiement', `Disponibilité confirmée par ${enterpriseName}`);
                          showToast(`Devis #${q.quoteNumber} confirmé disponible par votre établissement !`);
                        }}
                        className="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold cursor-pointer"
                      >
                        ✓ Confirmer la disponibilité
                      </button>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
};
