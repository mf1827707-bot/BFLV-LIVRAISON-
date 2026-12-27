import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Globe,
  Truck,
  Building2,
  Package,
  Plus,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  Clock,
  MapPin,
  Barcode,
  Navigation,
  Sparkles,
  Layers,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { B2BLogisticsShipment } from '../types';

export const LogisticsNetworkScreen: React.FC = () => {
  const {
    logisticsHubs,
    b2bShipments,
    createB2BShipment,
    advanceB2BShipmentStatus,
    selectedCountry,
    showToast,
  } = useApp();

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [selectedHub, setSelectedHub] = useState<string>(logisticsHubs[0]?.id || '');
  const [newShipmentData, setNewShipmentData] = useState({
    senderEnterpriseName: 'Grossiste Agro Dakar & Co',
    recipientName: 'Supermarché Express Plateau',
    recipientAddress: '14 Avenue Roume, Dakar',
    originHubId: 'hub_dakar_central',
    destinationHubId: 'hub_abidjan_lagune',
    weightKg: 25.0,
    parcelsCount: 4,
    shippingCost: 35000,
    estimatedDeliveryDate: '2026-08-26',
    notes: 'Produits conditionnés sous température contrôlée',
  });

  const handleCreateShipment = (e: React.FormEvent) => {
    e.preventDefault();
    const orig = logisticsHubs.find((h) => h.id === newShipmentData.originHubId)?.city || 'Dakar';
    const dest = logisticsHubs.find((h) => h.id === newShipmentData.destinationHubId)?.city || 'Abidjan';

    createB2BShipment({
      senderEnterpriseName: newShipmentData.senderEnterpriseName,
      recipientName: newShipmentData.recipientName,
      recipientAddress: newShipmentData.recipientAddress,
      originHub: orig,
      destinationHub: dest,
      status: 'enregistree',
      weightKg: Number(newShipmentData.weightKg),
      parcelsCount: Number(newShipmentData.parcelsCount),
      shippingCost: Number(newShipmentData.shippingCost),
      currency: selectedCountry.currencySymbol,
      estimatedDeliveryDate: newShipmentData.estimatedDeliveryDate,
      notes: newShipmentData.notes,
    });

    setIsCreateModalOpen(false);
  };

  const statusLabels: Record<B2BLogisticsShipment['status'], { label: string; color: string }> = {
    enregistree: { label: 'Colis Enregistré au Hub', color: 'bg-slate-100 text-slate-700' },
    en_transit_hub: { label: 'En Transit Inter-Hubs', color: 'bg-blue-100 text-blue-700' },
    arrivee_hub_dest: { label: 'Arrivé au Hub Destination', color: 'bg-amber-100 text-amber-700' },
    distribution_locale: { label: 'En Distribution Locale', color: 'bg-purple-100 text-purple-700' },
    livree: { label: 'Livraison B2B Conforme', color: 'bg-emerald-100 text-emerald-700' },
  };

  return (
    <div id="bflv-logistics-network-screen" className="max-w-5xl mx-auto px-4 sm:px-6 py-6 space-y-6 pb-24">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-500/10 text-blue-600 flex items-center justify-center font-bold">
            <Globe className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-2xl font-black tracking-tight text-slate-900 dark:text-white">
              BFLV Logistics Network (B2B Hubs)
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Réseau inter-entreprises, transport de fret urbain et hubs logistiques régionaux
            </p>
          </div>
        </div>

        <button
          id="btn-create-b2b-shipment"
          onClick={() => setIsCreateModalOpen(true)}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm shadow-md shadow-blue-600/25 transition active:scale-95"
        >
          <Plus className="w-4 h-4" />
          Nouvelle Expédition B2B
        </button>
      </div>

      {/* Regional Hubs Grid */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-bold text-slate-900 dark:text-white text-base">
            Hubs Logistiques Connectés ({logisticsHubs.length} centres actifs)
          </h2>
          <span className="text-xs text-emerald-600 dark:text-emerald-400 font-bold flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5" /> Réseau 100% Opérationnel
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {logisticsHubs.map((hub) => (
            <div
              key={hub.id}
              onClick={() => setSelectedHub(hub.id)}
              className={`p-4 rounded-2xl border transition cursor-pointer ${
                selectedHub === hub.id
                  ? 'border-blue-600 bg-blue-50/50 dark:bg-blue-950/30 shadow-sm'
                  : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300'
              }`}
            >
              <div className="flex items-start justify-between">
                <div className="w-8 h-8 rounded-lg bg-blue-100 dark:bg-blue-950 text-blue-600 flex items-center justify-center font-bold">
                  <Building2 className="w-4 h-4" />
                </div>
                <span className="px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 text-[10px] font-black uppercase">
                  {hub.status}
                </span>
              </div>

              <div className="mt-3">
                <div className="font-bold text-sm text-slate-900 dark:text-white">{hub.name}</div>
                <div className="text-xs text-slate-500 dark:text-slate-400">{hub.city}, {hub.country}</div>
              </div>

              <div className="mt-3 pt-2 border-t border-slate-100 dark:border-slate-800 flex justify-between text-[11px] text-slate-500">
                <span>Capacité : {hub.capacityParcelsPerDay.toLocaleString()} colis/j</span>
                <span className="font-bold text-blue-600">{hub.activeFleetCount} camions</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* B2B Shipments Ledger */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-bold text-slate-900 dark:text-white text-base">
              Expéditions B2B & Suivi des Cargaisons
            </h2>
            <p className="text-xs text-slate-400">
              Traçabilité certifiée de bout en bout pour commerçants, grossistes et distributeurs
            </p>
          </div>
        </div>

        {b2bShipments.length === 0 ? (
          <div className="py-12 text-center text-slate-400 space-y-2">
            <Package className="w-10 h-10 mx-auto stroke-1" />
            <p className="text-sm">Aucune expédition B2B en cours</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {b2bShipments.map((ship) => (
              <div key={ship.id} className="py-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-xs text-blue-600 dark:text-blue-400">
                      {ship.trackingNumber}
                    </span>
                    <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${statusLabels[ship.status]?.color || 'bg-slate-100'}`}>
                      {statusLabels[ship.status]?.label || ship.status}
                    </span>
                  </div>

                  <div className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <span>{ship.senderEnterpriseName}</span>
                    <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
                    <span>{ship.recipientName}</span>
                  </div>

                  <div className="text-xs text-slate-500 dark:text-slate-400 flex flex-wrap items-center gap-2">
                    <span>Hub : <strong>{ship.originHub} → {ship.destinationHub}</strong></span>
                    <span>•</span>
                    <span>Poids : {ship.weightKg} kg ({ship.parcelsCount} colis)</span>
                    <span>•</span>
                    <span>Date est. : {ship.estimatedDeliveryDate}</span>
                  </div>
                </div>

                <div className="flex items-center gap-3 self-end md:self-center">
                  <div className="text-right">
                    <div className="font-black text-sm text-slate-900 dark:text-white">
                      {ship.shippingCost.toLocaleString()} {ship.currency}
                    </div>
                    <div className="text-[10px] text-slate-400">Tarif B2B Fret</div>
                  </div>

                  {ship.status !== 'livree' && (
                    <button
                      onClick={() => advanceB2BShipmentStatus(ship.id)}
                      className="px-3 py-1.5 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-bold shadow-sm transition active:scale-95"
                    >
                      Avancer Statut
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Create B2B Shipment Modal */}
      <AnimatePresence>
        {isCreateModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm overflow-y-auto">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white dark:bg-slate-900 rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 dark:border-slate-800 space-y-4 my-auto"
            >
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
                <h3 className="font-bold text-slate-900 dark:text-white text-base">
                  Créer une Expédition B2B Réseau
                </h3>
                <button
                  onClick={() => setIsCreateModalOpen(false)}
                  className="text-slate-400 hover:text-slate-600 p-1"
                >
                  ✕
                </button>
              </div>

              <form onSubmit={handleCreateShipment} className="space-y-3 text-xs">
                <div>
                  <label className="font-semibold text-slate-600 dark:text-slate-300 block mb-1">
                    Entreprise Expéditrice
                  </label>
                  <input
                    type="text"
                    required
                    value={newShipmentData.senderEnterpriseName}
                    onChange={(e) => setNewShipmentData({ ...newShipmentData, senderEnterpriseName: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 font-semibold"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="font-semibold text-slate-600 dark:text-slate-300 block mb-1">
                      Destinataire / Magasin
                    </label>
                    <input
                      type="text"
                      required
                      value={newShipmentData.recipientName}
                      onChange={(e) => setNewShipmentData({ ...newShipmentData, recipientName: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 font-semibold"
                    />
                  </div>

                  <div>
                    <label className="font-semibold text-slate-600 dark:text-slate-300 block mb-1">
                      Adresse de livraison
                    </label>
                    <input
                      type="text"
                      required
                      value={newShipmentData.recipientAddress}
                      onChange={(e) => setNewShipmentData({ ...newShipmentData, recipientAddress: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 font-semibold"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="font-semibold text-slate-600 dark:text-slate-300 block mb-1">
                      Hub de Départ
                    </label>
                    <select
                      value={newShipmentData.originHubId}
                      onChange={(e) => setNewShipmentData({ ...newShipmentData, originHubId: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 font-semibold"
                    >
                      {logisticsHubs.map((h) => (
                        <option key={h.id} value={h.id}>
                          {h.name} ({h.city})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="font-semibold text-slate-600 dark:text-slate-300 block mb-1">
                      Hub de Destination
                    </label>
                    <select
                      value={newShipmentData.destinationHubId}
                      onChange={(e) => setNewShipmentData({ ...newShipmentData, destinationHubId: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 font-semibold"
                    >
                      {logisticsHubs.map((h) => (
                        <option key={h.id} value={h.id}>
                          {h.name} ({h.city})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="font-semibold text-slate-600 dark:text-slate-300 block mb-1">
                      Poids (kg)
                    </label>
                    <input
                      type="number"
                      required
                      value={newShipmentData.weightKg}
                      onChange={(e) => setNewShipmentData({ ...newShipmentData, weightKg: Number(e.target.value) })}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 font-semibold"
                    />
                  </div>

                  <div>
                    <label className="font-semibold text-slate-600 dark:text-slate-300 block mb-1">
                      Nb Colis
                    </label>
                    <input
                      type="number"
                      required
                      value={newShipmentData.parcelsCount}
                      onChange={(e) => setNewShipmentData({ ...newShipmentData, parcelsCount: Number(e.target.value) })}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 font-semibold"
                    />
                  </div>

                  <div>
                    <label className="font-semibold text-slate-600 dark:text-slate-300 block mb-1">
                      Frais B2B ({selectedCountry.currencySymbol})
                    </label>
                    <input
                      type="number"
                      required
                      value={newShipmentData.shippingCost}
                      onChange={(e) => setNewShipmentData({ ...newShipmentData, shippingCost: Number(e.target.value) })}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 font-semibold"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-md transition active:scale-98 mt-2"
                >
                  Enregistrer l'Expédition dans le Réseau
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
export default LogisticsNetworkScreen;
