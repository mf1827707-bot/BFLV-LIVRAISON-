import React from 'react';
import { Gift, Heart, UserCheck, EyeOff, Bell, Sparkles, Phone, User, MessageSquare } from 'lucide-react';
import { OrderRecipientInfo } from '../types';

interface GiftRecipientSelectorProps {
  isGiftOrForOther: boolean;
  onToggleGift: (enabled: boolean) => void;
  recipientInfo?: OrderRecipientInfo;
  onChangeRecipientInfo: (info: OrderRecipientInfo) => void;
}

const RELATION_PRESETS = [
  { id: 'Mère / Parents', label: 'Mère / Parents 👩‍👧', example: 'Gâteau ou repas pour Maman' },
  { id: 'Ami(e)', label: 'Ami(e) 🤝', example: 'Surprise ou dépannage' },
  { id: 'Conjoint(e)', label: 'Conjoint(e) ❤️', example: 'Cadeau romantique' },
  { id: 'Famille / Frère / Sœur', label: 'Famille 🏡', example: 'Envoi familial' },
  { id: 'Collègue / Pro', label: 'Collègue / Pro 💼', example: 'Commande bureau' },
  { id: 'Autre', label: 'Autre proche 🎁', example: 'Cadeau personnalisé' },
];

export const GiftRecipientSelector: React.FC<GiftRecipientSelectorProps> = ({
  isGiftOrForOther,
  onToggleGift,
  recipientInfo,
  onChangeRecipientInfo,
}) => {
  const currentInfo: OrderRecipientInfo = recipientInfo || {
    name: '',
    phone: '',
    relationship: 'Mère / Parents',
    noteToRecipient: '',
    hidePriceOnDeliveryNote: true,
    sendSmsNotification: true,
  };

  const updateField = <K extends keyof OrderRecipientInfo>(
    field: K,
    value: OrderRecipientInfo[K]
  ) => {
    onChangeRecipientInfo({
      ...currentInfo,
      [field]: value,
    });
  };

  return (
    <div className="rounded-3xl border border-rose-200/90 bg-gradient-to-br from-rose-50/70 via-white to-pink-50/40 p-4 sm:p-5 shadow-sm transition-all">
      {/* Header Toggle */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-rose-500 to-pink-500 text-white flex items-center justify-center shadow-md shadow-rose-500/20 flex-shrink-0">
            <Gift className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-black text-slate-900">
                Commander pour quelqu'un d'autre / Offrir un Cadeau
              </h3>
              <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-rose-100 text-rose-700 border border-rose-200">
                BFLV Surprise
              </span>
            </div>
            <p className="text-xs text-slate-600">
              Envoyez un produit à un proche (ex: gâteau pour maman à Thiès, repas, cadeau surprise) tout en suivant la livraison sur votre compte.
            </p>
          </div>
        </div>

        {/* Toggle Switch */}
        <label className="relative inline-flex items-center cursor-pointer flex-shrink-0">
          <input
            type="checkbox"
            checked={isGiftOrForOther}
            onChange={(e) => {
              const checked = e.target.checked;
              onToggleGift(checked);
              if (checked && !recipientInfo) {
                onChangeRecipientInfo(currentInfo);
              }
            }}
            className="sr-only peer"
          />
          <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-rose-500"></div>
        </label>
      </div>

      {/* Expanded Form */}
      {isGiftOrForOther && (
        <div className="mt-4 pt-4 border-t border-rose-200/80 space-y-4">
          {/* Info pill */}
          <div className="flex items-start gap-2 p-3 bg-white/90 rounded-2xl border border-rose-100 text-xs text-rose-900 shadow-xs">
            <Sparkles className="w-4 h-4 text-rose-500 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-bold">Vous réglez et suivez la course — Le destinataire reçoit son colis</p>
              <p className="text-[11px] text-slate-600">
                Le livreur BFLV contactera le destinataire avec discrétion et professionnalisme.
              </p>
            </div>
          </div>

          {/* Relationship Pills */}
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-700 mb-1.5">
              Lien avec le destinataire
            </label>
            <div className="flex flex-wrap gap-1.5">
              {RELATION_PRESETS.map((preset) => {
                const isSelected = currentInfo.relationship === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => updateField('relationship', preset.id)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-rose-500 text-white shadow-xs'
                        : 'bg-white text-slate-700 border border-slate-200 hover:border-rose-300'
                    }`}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Recipient Details Inputs */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-bold text-slate-700 mb-1">
                Nom complet du destinataire <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Ex : Fatou Kiné Sow (Maman)"
                  value={currentInfo.name}
                  onChange={(e) => updateField('name', e.target.value)}
                  className="w-full pl-9 pr-3 py-2.5 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-900 focus:ring-2 focus:ring-rose-400 focus:border-rose-400"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-700 mb-1">
                Numéro de téléphone du destinataire <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="tel"
                  placeholder="Ex : +221 77 123 45 67"
                  value={currentInfo.phone}
                  onChange={(e) => updateField('phone', e.target.value)}
                  className="w-full pl-9 pr-3 py-2.5 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-900 focus:ring-2 focus:ring-rose-400 focus:border-rose-400"
                />
              </div>
            </div>
          </div>

          {/* Personal Note on Package */}
          <div>
            <label className="block text-[11px] font-bold text-slate-700 mb-1">
              Mot doux ou message personnalisé sur le colis (Optionnel)
            </label>
            <div className="relative">
              <MessageSquare className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <textarea
                rows={2}
                placeholder="Ex : « Joyeux anniversaire Maman chérie ! De la part d'Amadou ❤️ Que Dieu te bénisse »"
                value={currentInfo.noteToRecipient || ''}
                onChange={(e) => updateField('noteToRecipient', e.target.value)}
                className="w-full pl-9 pr-3 py-2.5 bg-white border border-slate-200 rounded-xl text-xs font-medium text-slate-900 focus:ring-2 focus:ring-rose-400 focus:border-rose-400"
              />
            </div>
          </div>

          {/* Options: Mask Price & SMS Alert */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
            <label className="flex items-center gap-2.5 p-2.5 rounded-xl bg-white border border-slate-200 text-xs text-slate-800 cursor-pointer hover:bg-rose-50/50">
              <input
                type="checkbox"
                checked={currentInfo.hidePriceOnDeliveryNote}
                onChange={(e) => updateField('hidePriceOnDeliveryNote', e.target.checked)}
                className="w-4 h-4 text-rose-500 rounded border-slate-300 focus:ring-rose-400"
              />
              <div className="flex items-center gap-1.5">
                <EyeOff className="w-4 h-4 text-slate-500" />
                <span className="font-bold text-[11px]">Masquer le prix sur le bordereau</span>
              </div>
            </label>

            <label className="flex items-center gap-2.5 p-2.5 rounded-xl bg-white border border-slate-200 text-xs text-slate-800 cursor-pointer hover:bg-rose-50/50">
              <input
                type="checkbox"
                checked={currentInfo.sendSmsNotification}
                onChange={(e) => updateField('sendSmsNotification', e.target.checked)}
                className="w-4 h-4 text-rose-500 rounded border-slate-300 focus:ring-rose-400"
              />
              <div className="flex items-center gap-1.5">
                <Bell className="w-4 h-4 text-slate-500" />
                <span className="font-bold text-[11px]">Alerter le destinataire par SMS</span>
              </div>
            </label>
          </div>
        </div>
      )}
    </div>
  );
};
