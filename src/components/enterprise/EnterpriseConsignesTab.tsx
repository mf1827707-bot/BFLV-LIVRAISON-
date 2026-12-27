import React, { useState } from 'react';
import { Product, Enterprise, EnterpriseInstructions } from '../../types';
import { useI18n } from '../../i18n/I18nContext';
import { getLocalizedInstructions } from '../../i18n/translations/instructionsTranslator';
import { useApp } from '../../context/AppContext';
import {
  ShieldAlert,
  ThermometerSnowflake,
  PackageCheck,
  Truck,
  KeyRound,
  FileCheck,
  Save,
  CheckCircle2,
  Sparkles,
  Info,
  Layers,
  Globe,
} from 'lucide-react';

interface EnterpriseConsignesTabProps {
  enterprise: Enterprise;
  products: Product[];
  instructions: EnterpriseInstructions;
  onUpdateInstructions: (newInstructions: EnterpriseInstructions) => void;
  onUpdateProductSafety: (productId: string, safetyNotes: string, sellerNotes: string) => void;
}

export const EnterpriseConsignesTab: React.FC<EnterpriseConsignesTabProps> = ({
  enterprise,
  products,
  instructions,
  onUpdateInstructions,
  onUpdateProductSafety,
}) => {
  const { language, currentLanguage, t } = useI18n();
  const localizedConsignes = getLocalizedInstructions(language);
  const { currentUser, showToast } = useApp();

  const isOwnerOrAdmin =
    currentUser?.role === 'admin' ||
    (currentUser?.role === 'entreprise' &&
      (currentUser.enterpriseId === enterprise.id || enterprise.ownerId === currentUser.id));

  const [formData, setFormData] = useState<EnterpriseInstructions>(instructions);
  const [saved, setSaved] = useState(false);
  const [activeProductEditId, setActiveProductEditId] = useState<string | null>(null);
  const [productSafetyDraft, setProductSafetyDraft] = useState('');
  const [productSellerDraft, setProductSellerDraft] = useState('');

  const handleSaveGeneral = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isOwnerOrAdmin) {
      showToast('❌ Accès refusé : Seul le vendeur inscrit propriétaire de cette boutique (« ' + enterprise.name + ' ») peut modifier ses consignes de vente. Les clients ne peuvent pas modifier les consignes des vendeurs.');
      return;
    }
    onUpdateInstructions(formData);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  const handleStartProductEdit = (p: Product) => {
    if (!isOwnerOrAdmin) {
      showToast('❌ Accès refusé : Seul le vendeur propriétaire de cette boutique peut modifier les consignes de ses produits.');
      return;
    }
    setActiveProductEditId(p.id);
    setProductSafetyDraft(p.safetyInstructions || '');
    setProductSellerDraft(p.sellerNotes || '');
  };

  const handleSaveProductSafety = (productId: string) => {
    if (!isOwnerOrAdmin) {
      showToast('❌ Accès refusé : Seul le vendeur propriétaire peut modifier ces consignes.');
      return;
    }
    onUpdateProductSafety(productId, productSafetyDraft, productSellerDraft);
    setActiveProductEditId(null);
  };

  return (
    <div className="space-y-6">
      {/* Security & Ownership Check Notice */}
      {!isOwnerOrAdmin && (
        <div className="bg-amber-50 border-2 border-amber-300 p-4 rounded-2xl flex items-center gap-3 text-xs sm:text-sm text-amber-900 shadow-sm">
          <ShieldAlert className="w-5 h-5 text-amber-600 flex-shrink-0" />
          <div>
            <strong>🔒 Mode Lecture Seule & Restriction BFLV :</strong> Seul le vendeur inscrit propriétaire de cette boutique (« {enterprise.name} ») est autorisé à modifier ces consignes de vente. Les clients ne peuvent pas modifier les consignes des vendeurs.
          </div>
        </div>
      )}

      {/* Top Banner */}
      <div className="bg-gradient-to-br from-indigo-900 via-slate-900 to-slate-950 rounded-3xl p-6 sm:p-8 text-white shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-indigo-400 text-xs font-bold uppercase tracking-wider mb-1">
              <ShieldAlert className="w-4 h-4" />
              <span>{t('enterprise.security_norms', 'Normes, Sécurité & Instructions Marchand')}</span>
              <span className="bg-white/10 px-2 py-0.5 rounded-full text-[10px] text-amber-300 font-mono flex items-center gap-1">
                <Globe className="w-3 h-3" /> {currentLanguage.flag} {currentLanguage.name}
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black tracking-tight">
              {localizedConsignes.deliveryMissionTitle || "Consignes de Préparation & de Livraison"}
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 max-w-2xl mt-1">
              {localizedConsignes.packagingDefault}
            </p>
          </div>
        </div>

        {/* 3 Pill Badges */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-6 pt-6 border-t border-white/10 text-xs">
          <div className="bg-white/5 p-3.5 rounded-2xl border border-white/10 flex items-center gap-3">
            <PackageCheck className="w-6 h-6 text-indigo-400 flex-shrink-0" />
            <div>
              <div className="font-bold text-white">{localizedConsignes.tamperSealTitle}</div>
              <div className="text-[11px] text-slate-400">{localizedConsignes.tamperSealDesc}</div>
            </div>
          </div>

          <div className="bg-white/5 p-3.5 rounded-2xl border border-white/10 flex items-center gap-3">
            <ThermometerSnowflake className="w-6 h-6 text-cyan-400 flex-shrink-0" />
            <div>
              <div className="font-bold text-white">{localizedConsignes.coldChainTitle}</div>
              <div className="text-[11px] text-slate-400">{localizedConsignes.coldChainDesc}</div>
            </div>
          </div>

          <div className="bg-white/5 p-3.5 rounded-2xl border border-white/10 flex items-center gap-3">
            <KeyRound className="w-6 h-6 text-amber-400 flex-shrink-0" />
            <div>
              <div className="font-bold text-white">{localizedConsignes.pinSecurityTitle}</div>
              <div className="text-[11px] text-slate-400">{localizedConsignes.pinSecurityDesc}</div>
            </div>
          </div>
        </div>
      </div>

      {/* General Store Instructions Form */}
      <form
        onSubmit={handleSaveGeneral}
        className="bg-white rounded-3xl border border-slate-200/90 shadow-xs p-6 space-y-4"
      >
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <FileCheck className="w-5 h-5 text-indigo-600" />
            <h3 className="font-extrabold text-sm text-slate-900">
              {localizedConsignes.deliveryMissionTitle} ({enterprise.name})
            </h3>
          </div>
          {saved && (
            <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-3 py-1 rounded-full flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" /> {localizedConsignes.savedSuccessText}
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              {localizedConsignes.packagingTitle} *
            </label>
            <textarea
              rows={3}
              value={formData.packagingGuidelines}
              onChange={(e) =>
                setFormData({ ...formData, packagingGuidelines: e.target.value })
              }
              placeholder={localizedConsignes.packagingDefault}
              className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              {localizedConsignes.fragileTitle} *
            </label>
            <textarea
              rows={3}
              value={formData.fragileHandling}
              onChange={(e) =>
                setFormData({ ...formData, fragileHandling: e.target.value })
              }
              placeholder={localizedConsignes.fragileDefault}
              className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              {localizedConsignes.driverHandoverTitle} *
            </label>
            <textarea
              rows={3}
              value={formData.driverHandoverNotes}
              onChange={(e) =>
                setFormData({ ...formData, driverHandoverNotes: e.target.value })
              }
              placeholder={localizedConsignes.driverHandoverDefault}
              className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              {localizedConsignes.clientAdviceTitle} *
            </label>
            <textarea
              rows={3}
              value={formData.clientUnpackingAdvice}
              onChange={(e) =>
                setFormData({ ...formData, clientUnpackingAdvice: e.target.value })
              }
              placeholder={localizedConsignes.clientAdviceDefault}
              className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:ring-2 focus:ring-indigo-500"
            />
          </div>
        </div>

        {/* Cold chain & Security options */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
          <div className="p-3 bg-cyan-50/70 border border-cyan-200 rounded-2xl flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ThermometerSnowflake className="w-5 h-5 text-cyan-600" />
              <div>
                <div className="text-xs font-bold text-cyan-950">{localizedConsignes.coldChainTitle}</div>
                <div className="text-[10px] text-cyan-800">{localizedConsignes.coldChainBadge}</div>
              </div>
            </div>
            <input
              type="checkbox"
              checked={formData.coldChainRequired}
              onChange={(e) =>
                setFormData({ ...formData, coldChainRequired: e.target.checked })
              }
              className="w-4 h-4 text-cyan-600 rounded"
            />
          </div>

          <div className="p-3 bg-amber-50/70 border border-amber-200 rounded-2xl flex items-center justify-between">
            <div className="flex items-center gap-2">
              <KeyRound className="w-5 h-5 text-amber-600" />
              <div>
                <div className="text-xs font-bold text-amber-950">{localizedConsignes.pinSecurityTitle}</div>
                <div className="text-[10px] text-amber-800">{localizedConsignes.pinSecurityBadge}</div>
              </div>
            </div>
            <input
              type="checkbox"
              checked={formData.securityPinRequired}
              onChange={(e) =>
                setFormData({ ...formData, securityPinRequired: e.target.checked })
              }
              className="w-4 h-4 text-amber-600 rounded"
            />
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <button
            type="submit"
            className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 active:scale-95 text-white font-extrabold text-xs rounded-xl shadow-md flex items-center gap-2 cursor-pointer transition-all"
          >
            <Save className="w-4 h-4" />
            <span>{localizedConsignes.saveInstructionsBtn}</span>
          </button>
        </div>
      </form>

      {/* Product-Specific Safety & Handling Directives */}
      <div className="bg-white rounded-3xl border border-slate-200/90 shadow-xs overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Layers className="w-5 h-5 text-slate-600" />
            <h3 className="font-extrabold text-sm text-slate-900">
              {localizedConsignes.safetyTitle} ({products.length})
            </h3>
          </div>
        </div>

        <div className="divide-y divide-slate-100">
          {products.map((prod) => (
            <div key={prod.id} className="p-4 hover:bg-slate-50/60 transition-colors">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <img
                    src={prod.image}
                    alt={prod.name}
                    referrerPolicy="no-referrer"
                    className="w-12 h-12 rounded-xl object-cover border border-slate-200"
                  />
                  <div>
                    <div className="font-extrabold text-xs text-slate-900">{prod.name}</div>
                    <div className="text-[11px] text-slate-500">
                      Prix : {prod.price.toLocaleString()} {prod.currency || 'FCFA'} • Stock : {prod.stock} unités
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    activeProductEditId === prod.id
                      ? setActiveProductEditId(null)
                      : handleStartProductEdit(prod)
                  }
                  className="px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-100 self-start sm:self-center"
                >
                  {activeProductEditId === prod.id ? t('app.close', 'Fermer') : `${t('app.edit', 'Modifier les consignes')} ✏️`}
                </button>
              </div>

              {activeProductEditId === prod.id ? (
                <div className="mt-3 p-4 bg-indigo-50/50 rounded-2xl border border-indigo-200 space-y-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">
                      {localizedConsignes.safetyTitle} :
                    </label>
                    <input
                      type="text"
                      value={productSafetyDraft}
                      onChange={(e) => setProductSafetyDraft(e.target.value)}
                      placeholder={localizedConsignes.fragileDefault}
                      className="w-full px-3 py-2 bg-white border border-indigo-200 rounded-xl text-xs"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">
                      {localizedConsignes.sellerNotesTitle} :
                    </label>
                    <input
                      type="text"
                      value={productSellerDraft}
                      onChange={(e) => setProductSellerDraft(e.target.value)}
                      placeholder={localizedConsignes.packagingDefault}
                      className="w-full px-3 py-2 bg-white border border-indigo-200 rounded-xl text-xs"
                    />
                  </div>

                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setActiveProductEditId(null)}
                      className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs text-slate-600 bg-white"
                    >
                      {t('app.cancel', 'Annuler')}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSaveProductSafety(prod.id)}
                      className="px-4 py-1.5 rounded-lg bg-indigo-600 text-white text-xs font-bold shadow-xs"
                    >
                      {t('app.confirm', 'Valider')}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="mt-2 text-xs text-slate-600 bg-slate-50 p-2.5 rounded-xl border border-slate-100 flex flex-col gap-1">
                  <div>
                    <strong>🛡️ {localizedConsignes.safetyTitle} :</strong>{' '}
                    {prod.safetyInstructions || localizedConsignes.statusLabelVerified}
                  </div>
                  {prod.sellerNotes && (
                    <div>
                      <strong>📝 {localizedConsignes.sellerNotesTitle} :</strong> {prod.sellerNotes}
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

