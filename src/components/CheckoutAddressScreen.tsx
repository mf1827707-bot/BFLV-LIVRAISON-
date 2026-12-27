import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { SavedAddress } from '../types';
import {
  MapPin,
  ArrowLeft,
  ArrowRight,
  Plus,
  Check,
  User,
  Phone,
  Building,
  Info,
  Navigation,
  Sparkles,
} from 'lucide-react';
import { GiftRecipientSelector } from './GiftRecipientSelector';
import { ScheduledDeliveryPicker } from './ScheduledDeliveryPicker';

export const CheckoutAddressScreen: React.FC = () => {
  const {
    currentUser,
    selectedAddress,
    setSelectedAddress,
    addSavedAddress,
    checkoutOptions,
    updateCheckoutOptions,
    navigateTo,
    showToast,
  } = useApp();

  const [isAddingNew, setIsAddingNew] = useState(false);
  const [formData, setFormData] = useState({
    label: 'Maison',
    recipientName: currentUser?.name || '',
    phone: currentUser?.phone || '',
    city: currentUser?.city || 'Dakar',
    district: currentUser?.district || '',
    street: currentUser?.address || '',
    notes: 'Près de la mosquée, portail bleu, 2ème étage',
  });

  const handleAddNewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.recipientName || !formData.phone || !formData.street) {
      showToast('Veuillez remplir tous les champs obligatoires.');
      return;
    }

    addSavedAddress(formData);
    setIsAddingNew(false);
  };

  const handleContinue = () => {
    if (!selectedAddress) {
      showToast('Veuillez sélectionner ou ajouter une adresse de livraison.');
      return;
    }
    navigateTo('checkout_confirm');
  };

  return (
    <div className="min-h-screen bg-slate-50/70 py-8 px-4 sm:px-6 pb-28">
      <div className="max-w-2xl mx-auto">
        {/* Back Link */}
        <button
          onClick={() => navigateTo('cart')}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-orange-600 bg-white px-3.5 py-1.5 rounded-full border border-slate-200 shadow-xs mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Retour au panier</span>
        </button>

        <div className="bg-white rounded-3xl border border-slate-200/90 shadow-xl p-5 sm:p-8">
          <div className="flex items-center gap-3 mb-6 pb-4 border-b border-slate-100">
            <div className="w-10 h-10 rounded-xl bg-orange-100 text-orange-600 flex items-center justify-center">
              <MapPin className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                Adresse de livraison 📍
              </h1>
              <p className="text-xs text-slate-500">
                Où souhaitez-vous recevoir votre commande ?
              </p>
            </div>
          </div>

          {/* Saved Addresses List */}
          <div className="space-y-3 mb-6">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">
              Mes adresses enregistrées
            </label>

            {currentUser?.savedAddresses && currentUser.savedAddresses.length > 0 ? (
              currentUser.savedAddresses.map((addr) => {
                const isSelected = selectedAddress?.id === addr.id;
                return (
                  <div
                    key={addr.id}
                    onClick={() => setSelectedAddress(addr)}
                    className={`p-4 rounded-2xl border-2 cursor-pointer transition-all flex items-start justify-between gap-3 ${
                      isSelected
                        ? 'border-orange-500 bg-orange-50/50 shadow-xs'
                        : 'border-slate-200 bg-slate-50 hover:bg-slate-100/70'
                    }`}
                  >
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-xs font-black px-2 py-0.5 rounded-md bg-white border border-slate-200 text-slate-800">
                          {addr.label}
                        </span>
                        <span className="text-xs font-bold text-slate-900">
                          {addr.recipientName}
                        </span>
                        <span className="text-xs text-slate-500">({addr.phone})</span>
                      </div>
                      <p className="text-xs text-slate-700 font-medium">
                        {addr.street}, {addr.district} — {addr.city}
                      </p>
                      {addr.notes && (
                        <p className="text-[11px] text-orange-700 mt-1 italic flex items-center gap-1">
                          <Info className="w-3 h-3 text-orange-500" />
                          <span>« {addr.notes} »</span>
                        </p>
                      )}
                    </div>

                    <div
                      className={`w-6 h-6 rounded-full flex items-center justify-center border ${
                        isSelected
                          ? 'bg-orange-600 border-orange-600 text-white'
                          : 'border-slate-300 bg-white'
                      }`}
                    >
                      {isSelected && <Check className="w-3.5 h-3.5" />}
                    </div>
                  </div>
                );
              })
            ) : (
              <p className="text-xs text-slate-400">
                Aucune adresse enregistrée. Ajoutez-en une ci-dessous.
              </p>
            )}

            {!isAddingNew && (
              <button
                type="button"
                onClick={() => setIsAddingNew(true)}
                className="w-full py-3 px-4 border-2 border-dashed border-slate-300 hover:border-orange-400 hover:bg-orange-50/40 rounded-2xl text-xs font-bold text-slate-700 hover:text-orange-600 transition-all flex items-center justify-center gap-2"
              >
                <Plus className="w-4 h-4" />
                <span>Ajouter une nouvelle adresse</span>
              </button>
            )}
          </div>

          {/* New Address Form */}
          {isAddingNew && (
            <form onSubmit={handleAddNewSubmit} className="mb-6 p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-xs font-bold uppercase text-slate-700">
                  Nouvelle adresse
                </h3>
                <button
                  type="button"
                  onClick={() => setIsAddingNew(false)}
                  className="text-xs text-slate-400 hover:text-slate-600"
                >
                  Annuler
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                    Libellé (ex : Maison, Bureau)
                  </label>
                  <input
                    type="text"
                    value={formData.label}
                    onChange={(e) => setFormData({ ...formData, label: e.target.value })}
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs"
                    required
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                    Nom du destinataire
                  </label>
                  <input
                    type="text"
                    value={formData.recipientName}
                    onChange={(e) => setFormData({ ...formData, recipientName: e.target.value })}
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                    Numéro de téléphone
                  </label>
                  <input
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs"
                    required
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                    Ville
                  </label>
                  <input
                    type="text"
                    value={formData.city}
                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                    Quartier
                  </label>
                  <input
                    type="text"
                    placeholder="Ex : Mermoz / Ouakam"
                    value={formData.district}
                    onChange={(e) => setFormData({ ...formData, district: e.target.value })}
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs"
                    required
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                    Adresse / Rue
                  </label>
                  <input
                    type="text"
                    placeholder="Villa, Immeuble, Rue..."
                    value={formData.street}
                    onChange={(e) => setFormData({ ...formData, street: e.target.value })}
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs"
                    required
                  />
                </div>
              </div>

              {/* Delivery instructions note requested in prompt */}
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">
                  Indication supplémentaire pour le livreur
                </label>
                <textarea
                  rows={2}
                  placeholder="Ex : « Près de la grande mosquée, porte bleue, deuxième étage à droite... »"
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold rounded-xl"
              >
                Enregistrer cette adresse
              </button>
            </form>
          )}

          {/* Options BFLV : Commander pour quelqu'un d'autre & Livraison programmée */}
          <div className="space-y-4 mb-6">
            <GiftRecipientSelector
              isGiftOrForOther={Boolean(checkoutOptions.isGiftOrForOther)}
              onToggleGift={(enabled) =>
                updateCheckoutOptions({
                  isGiftOrForOther: enabled,
                  recipientInfo: enabled
                    ? checkoutOptions.recipientInfo || {
                        name: '',
                        phone: '',
                        relationship: 'Mère / Parents',
                        noteToRecipient: '',
                        hidePriceOnDeliveryNote: true,
                        sendSmsNotification: true,
                      }
                    : undefined,
                })
              }
              recipientInfo={checkoutOptions.recipientInfo}
              onChangeRecipientInfo={(info) =>
                updateCheckoutOptions({
                  isGiftOrForOther: true,
                  recipientInfo: info,
                })
              }
            />

            <ScheduledDeliveryPicker
              isScheduled={Boolean(checkoutOptions.isScheduled)}
              onToggleScheduled={(enabled) =>
                updateCheckoutOptions({
                  isScheduled: enabled,
                  scheduledTiming: enabled
                    ? checkoutOptions.scheduledTiming || {
                        type: 'in_2_hours',
                        scheduledDate: new Date().toISOString().split('T')[0],
                        scheduledTimeSlot: '16:00',
                        displayLabel: 'Aujourd’hui dans 2 heures',
                        occasion: 'Standard 📦',
                      }
                    : undefined,
                })
              }
              scheduledTiming={checkoutOptions.scheduledTiming}
              onChangeScheduledTiming={(timing) =>
                updateCheckoutOptions({
                  isScheduled: true,
                  scheduledTiming: timing,
                })
              }
            />
          </div>

          {/* Continue CTA */}
          <div className="pt-4 border-t border-slate-100">
            <button
              onClick={handleContinue}
              className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-700 hover:to-amber-700 text-white font-extrabold py-3.5 px-6 rounded-2xl shadow-lg shadow-orange-500/25 text-sm transition-all hover:scale-[1.01] active:scale-95"
            >
              <span>Continuer vers la confirmation</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
