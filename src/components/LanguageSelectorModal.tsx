import React, { useState, useMemo } from 'react';
import { useI18n } from '../i18n/I18nContext';
import { LanguageRegion } from '../i18n/types';
import {
  Globe,
  Search,
  X,
  Check,
  Sparkles,
  Info,
  Layers,
  ArrowRight,
  ShieldCheck,
} from 'lucide-react';

export const LanguageSelectorModal: React.FC = () => {
  const {
    showLanguageModal,
    setShowLanguageModal,
    allLanguages,
    language,
    setLanguage,
    t,
  } = useI18n();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRegion, setSelectedRegion] = useState<LanguageRegion | 'Toutes'>('Toutes');

  const filteredLanguages = useMemo(() => {
    return allLanguages.filter((l) => {
      const matchesSearch =
        l.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        l.nativeName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        l.code.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesRegion = selectedRegion === 'Toutes' || l.region === selectedRegion;

      return matchesSearch && matchesRegion;
    });
  }, [allLanguages, searchQuery, selectedRegion]);

  if (!showLanguageModal) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs animate-fadeIn">
      <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] flex flex-col shadow-2xl border border-slate-200 overflow-hidden">
        {/* Header */}
        <div className="p-5 sm:p-6 border-b border-slate-100 flex items-center justify-between bg-gradient-to-r from-orange-50/60 via-amber-50/40 to-slate-50">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-orange-600 text-white flex items-center justify-center shadow-md shadow-orange-600/20">
              <Globe className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-black text-slate-900 flex items-center gap-2">
                <span>{t('language.selector_title', 'Langue & Région de l\'application 🌐')}</span>
              </h2>
              <p className="text-xs text-slate-500">
                {t(
                  'language.selector_subtitle',
                  'Changement automatique de l\'ensemble des consignes, textes et assistance IA.'
                )}
              </p>
            </div>
          </div>

          <button
            onClick={() => setShowLanguageModal(false)}
            className="w-10 h-10 rounded-2xl bg-white hover:bg-slate-100 text-slate-500 border border-slate-200 flex items-center justify-center transition-all cursor-pointer shadow-xs"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Search & Region Filter Bar */}
        <div className="p-4 sm:p-5 border-b border-slate-100 space-y-3 bg-white">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t('language.search_placeholder', 'Rechercher une langue ou un pays...')}
              className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-900 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-orange-500 transition-all"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3.5 top-3 text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Region Tabs with 21 African Countries Highlight */}
          <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none pb-1">
            {(['Toutes', 'Afrique', 'Europe', 'Asie & Moyen-Orient'] as const).map((reg) => (
              <button
                key={reg}
                onClick={() => setSelectedRegion(reg)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                  selectedRegion === reg
                    ? 'bg-slate-900 text-white shadow-xs'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200/80'
                }`}
              >
                {reg === 'Toutes'
                  ? t('language.tab_all', 'Toutes les langues')
                  : reg === 'Afrique'
                  ? 'Afrique & Partenaires 🌍'
                  : reg === 'Europe'
                  ? t('language.tab_europe', 'Europe 🇪🇺')
                  : t('language.tab_asia', 'Asie & Moyen-Orient 🕌')}
              </button>
            ))}
          </div>
        </div>

        {/* Language Grid / List */}
        <div className="p-4 sm:p-6 overflow-y-auto max-h-[50vh] space-y-2">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {filteredLanguages.map((lang) => {
              const isSelected = language.toLowerCase() === lang.code.toLowerCase();

              return (
                <div
                  key={lang.code}
                  onClick={() => {
                    setLanguage(lang.code, { skipConfirmation: true });
                    setShowLanguageModal(false);
                  }}
                  className={`p-3.5 rounded-2xl border transition-all cursor-pointer flex items-center justify-between gap-3 text-left active:scale-[0.98] ${
                    isSelected
                      ? 'bg-orange-50/90 border-orange-500 ring-2 ring-orange-400/40 shadow-sm'
                      : 'bg-white hover:bg-slate-50 border-slate-200'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="text-2xl flex-shrink-0 leading-none">{lang.flag}</span>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="font-extrabold text-xs sm:text-sm text-slate-900 truncate">
                          {lang.nativeName}
                        </span>
                        {lang.isRTL && (
                          <span className="text-[9px] font-black uppercase px-1.5 py-0.5 rounded-md bg-purple-100 text-purple-700">
                            RTL
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-slate-500 truncate">{lang.name}</p>
                      {lang.statusBadge && (
                        <p className="text-[10px] text-orange-600 font-semibold">{lang.statusBadge}</p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 flex-shrink-0">
                    {isSelected ? (
                      <div className="w-7 h-7 rounded-xl bg-orange-600 text-white flex items-center justify-center shadow-xs">
                        <Check className="w-4 h-4 stroke-[3]" />
                      </div>
                    ) : (
                      <div className="w-7 h-7 rounded-xl border border-slate-200 text-slate-300 flex items-center justify-center group-hover:border-slate-400">
                        <ArrowRight className="w-3.5 h-3.5" />
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {filteredLanguages.length === 0 && (
            <div className="text-center py-10 text-slate-400">
              <Globe className="w-10 h-10 mx-auto text-slate-300 mb-2" />
              <p className="text-xs font-bold">Aucune langue trouvée pour cette recherche.</p>
            </div>
          )}
        </div>

        {/* Footer Note */}
        <div className="p-4 bg-slate-50 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-slate-500">
          <div className="flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-emerald-600 flex-shrink-0" />
            <span>
              L'IA et toutes les consignes (livreur, vendeur, sécurité, suivi) se synchronisent automatiquement.
            </span>
          </div>
          <button
            onClick={() => setShowLanguageModal(false)}
            className="w-full sm:w-auto px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl transition-all cursor-pointer"
          >
            Fermer
          </button>
        </div>
      </div>
    </div>
  );
};
