import React from 'react';
import { useI18n } from '../i18n/I18nContext';
import { Globe, Check, X, AlertCircle } from 'lucide-react';

export const LanguageConfirmationModal: React.FC = () => {
  const { confirmModal, confirmLanguageSwitch, cancelLanguageSwitch, t } = useI18n();

  if (!confirmModal.show || !confirmModal.targetLang) return null;

  const target = confirmModal.targetLang;

  return (
    <div className="fixed inset-0 z-55 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-fadeIn">
      <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-7 shadow-2xl border border-slate-200 text-center space-y-5">
        <div className="w-16 h-16 rounded-3xl bg-orange-100 text-orange-600 flex items-center justify-center mx-auto text-3xl shadow-inner">
          {target.flag}
        </div>

        <div className="space-y-1.5">
          <span className="text-[11px] uppercase font-black tracking-wider text-orange-600 bg-orange-50 px-3 py-1 rounded-full border border-orange-200">
            Confirmation de Langue 🌐
          </span>
          <h3 className="text-base sm:text-lg font-black text-slate-900 pt-1">
            {t('language.confirm_prompt', 'Voulez-vous utiliser BFLV en {lang} ?', {
              lang: `${target.nativeName} (${target.name})`,
            })}
          </h3>
          <p className="text-xs text-slate-500 max-w-xs mx-auto">
            L'interface s'adaptera immédiatement. Vos commandes, panier, adresses et données restent inchangés.
          </p>
        </div>

        {target.isRTL && (
          <div className="p-3 rounded-2xl bg-purple-50 border border-purple-200 text-purple-900 text-left flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 text-purple-600 flex-shrink-0 mt-0.5" />
            <p className="text-[11px] leading-relaxed font-medium">
              {t(
                'language.rtl_notice',
                'Cette langue utilise une écriture de droite à gauche (RTL). La disposition s\'adapte automatiquement.'
              )}
            </p>
          </div>
        )}

        <div className="flex items-center gap-3 pt-2">
          <button
            type="button"
            onClick={cancelLanguageSwitch}
            className="flex-1 py-3 px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-2xl transition-all cursor-pointer"
          >
            {t('app.cancel', 'Annuler')}
          </button>

          <button
            type="button"
            onClick={confirmLanguageSwitch}
            className="flex-1 py-3 px-4 bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-700 hover:to-amber-700 text-white text-xs font-black rounded-2xl shadow-lg shadow-orange-600/25 flex items-center justify-center gap-1.5 transition-all cursor-pointer active:scale-98"
          >
            <Check className="w-4 h-4 stroke-[3]" />
            <span>{t('language.confirm_button', 'Confirmer et appliquer')}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
