import React from 'react';
import { useI18n } from '../i18n/I18nContext';
import { Globe, Check, X, Sparkles } from 'lucide-react';

export const FirstOpenLanguagePrompt: React.FC = () => {
  const {
    firstOpenPrompt,
    dismissFirstOpenPrompt,
    acceptFirstOpenPrompt,
    setShowLanguageModal,
    t,
  } = useI18n();

  if (!firstOpenPrompt.show || !firstOpenPrompt.detectedLang) return null;

  const detected = firstOpenPrompt.detectedLang;

  return (
    <div className="fixed bottom-20 left-4 right-4 sm:left-auto sm:right-6 sm:max-w-md z-45 animate-bounce-short">
      <div className="bg-slate-900 text-white rounded-3xl p-5 sm:p-6 shadow-2xl border border-slate-700/80 backdrop-blur-md flex flex-col gap-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-orange-500 to-amber-600 flex items-center justify-center text-2xl shadow-md flex-shrink-0">
              {detected.flag}
            </div>
            <div>
              <div className="flex items-center gap-1 text-[10px] font-black uppercase text-amber-400">
                <Sparkles className="w-3 h-3" />
                <span>Détection Automatique</span>
              </div>
              <h4 className="text-sm font-black text-white">
                {t('language.first_open_title', 'Bienvenue sur BFLV Livraison 👋')}
              </h4>
              <p className="text-xs text-slate-300">
                {t(
                  'language.first_open_detected',
                  'Votre langue semble être le {lang}.',
                  { lang: detected.nativeName }
                )}
              </p>
            </div>
          </div>

          <button
            onClick={dismissFirstOpenPrompt}
            className="text-slate-400 hover:text-white p-1 cursor-pointer transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex items-center gap-2 pt-1">
          <button
            type="button"
            onClick={acceptFirstOpenPrompt}
            className="flex-1 py-2.5 px-3 bg-orange-600 hover:bg-orange-500 text-white text-xs font-black rounded-xl transition-all shadow-md cursor-pointer flex items-center justify-center gap-1.5 active:scale-98"
          >
            <Check className="w-3.5 h-3.5 stroke-[3]" />
            <span>
              {t('language.first_open_continue', 'Continuer en {lang}', {
                lang: detected.nativeName,
              })}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              dismissFirstOpenPrompt();
              setShowLanguageModal(true);
            }}
            className="py-2.5 px-3 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-bold rounded-xl transition-all cursor-pointer whitespace-nowrap"
          >
            {t('language.first_open_choose_other', 'Choisir une autre langue 🌐')}
          </button>
        </div>
      </div>
    </div>
  );
};
