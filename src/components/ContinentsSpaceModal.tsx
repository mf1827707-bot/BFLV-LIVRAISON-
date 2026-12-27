import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { useI18n } from '../i18n/I18nContext';
import { getDefaultLanguageForCountry } from '../utils/countryLanguageMapping';
import { CountryItem } from '../types';
import {
  Globe,
  MapPin,
  CheckCircle2,
  Search,
  Sparkles,
  ArrowRight,
  X,
  CreditCard,
  Truck,
  Building2,
} from 'lucide-react';

interface ContinentsSpaceModalProps {
  onClose: () => void;
}

export const ContinentsSpaceModal: React.FC<ContinentsSpaceModalProps> = ({ onClose }) => {
  const {
    selectedCountryCode,
    setSelectedCountryCode,
    selectedCity,
    setSelectedCity,
    africanCountries,
    europeanCountries,
    showToast,
  } = useApp();

  const { setLanguage, t } = useI18n();

  const [activeContinent, setActiveContinent] = useState<'europe' | 'afrique' | 'asie'>('europe');
  const [searchQuery, setSearchQuery] = useState('');

  // Asian hubs (Japan & China)
  const asianHubs: CountryItem[] = [
    {
      code: 'JP',
      name: 'Japon (Japan)',
      continent: 'Asie',
      flag: '🇯🇵',
      capital: 'Tokyo',
      currency: 'Yen Japonais (JPY)',
      currencySymbol: '¥',
      phoneCode: '+81',
      supportedPaymentMethods: ['carte_bancaire', 'paypal', 'apple_pay', 'cash'],
      regions: [
        { id: 'jp_tok', name: 'Tokyo (Shinjuku / Shibuya / Ginza / Roppongi)', isPopular: true },
        { id: 'jp_osa', name: 'Osaka (Umeda / Namba / Dotonbori)', isPopular: true },
        { id: 'jp_kyo', name: 'Kyoto (Gion / Arashiyama / Kawaramachi)', isPopular: true },
        { id: 'jp_yok', name: 'Yokohama (Minato Mirai / Chinatown)' },
        { id: 'jp_nag', name: 'Nagoya (Sakae / Meieki)' },
        { id: 'jp_fuk', name: 'Fukuoka (Hakata / Tenjin)', isPopular: true },
        { id: 'jp_sap', name: 'Sapporo (Susukino / Odori)' },
        { id: 'jp_kob', name: 'Kobe (Sannomiya / Port)' },
        { id: 'jp_sen', name: 'Sendai (Aoba)' },
        { id: 'jp_hir', name: 'Hiroshima (Hondori)' },
      ],
    },
    {
      code: 'CN',
      name: 'Chine (China)',
      continent: 'Asie',
      flag: '🇨🇳',
      capital: 'Pékin (Beijing)',
      currency: 'Yuan Chinois (CNY)',
      currencySymbol: '¥',
      phoneCode: '+86',
      supportedPaymentMethods: ['carte_bancaire', 'apple_pay', 'cash'],
      regions: [
        { id: 'cn_sha', name: 'Shanghai (Pudong / Huangpu / Jing’an / Bund)', isPopular: true },
        { id: 'cn_bei', name: 'Pékin / Beijing (Chaoyang / Haidian / Sanlitun)', isPopular: true },
        { id: 'cn_she', name: 'Shenzhen (Nanshan / Futian / Luohu)', isPopular: true },
        { id: 'cn_gua', name: 'Guangzhou / Canton (Tianhe / Yuexiu)', isPopular: true },
        { id: 'cn_che', name: 'Chengdu (Jinjiang / Wuhou)' },
        { id: 'cn_han', name: 'Hangzhou (Lac de l’Ouest / Binjiang)', isPopular: true },
        { id: 'cn_wuh', name: 'Wuhan (Wuchang / Hankou)' },
        { id: 'cn_xia', name: 'Xi’an (Cité Ancienne / Yanta)' },
        { id: 'cn_cho', name: 'Chongqing (Yuzhong / Jiangbei)' },
        { id: 'cn_nan', name: 'Nanjing (Xinjiekou / Gulou)' },
      ],
    },
  ];

  const currentCountryList =
    activeContinent === 'europe'
      ? europeanCountries
      : activeContinent === 'afrique'
      ? africanCountries
      : asianHubs;

  const filteredCountries = currentCountryList.filter(
    (c) =>
      c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.regions.some((r) => r.name.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const handleSelect = (countryCode: string, regionName: string, countryName: string) => {
    setSelectedCountryCode(countryCode);
    setSelectedCity(regionName);
    const targetLang = getDefaultLanguageForCountry(countryCode);
    setLanguage(targetLang, { skipConfirmation: true });
    showToast(`Zone BFLV activée : ${countryName} — ${regionName}`);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 overflow-y-auto animate-in fade-in">
      <div className="bg-white rounded-3xl max-w-4xl w-full p-6 sm:p-8 shadow-2xl border border-slate-200 relative my-6 max-h-[90vh] flex flex-col">
        {/* Close */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="border-b border-slate-100 pb-4 mb-4">
          <div className="flex items-center gap-2 mb-1">
            <span className="bg-orange-100 text-orange-800 text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full border border-orange-300 flex items-center gap-1">
              <Globe className="w-3 h-3 text-orange-600" />
              ESPACE GÉOGRAPHIQUE & HUBS INTERNATIONAUX BFLV
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
            Sélectionnez votre Territoire de Livraison
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            BFLV opère en Europe, en Afrique et sur les grands hubs internationaux. Choisissez votre
            pays pour afficher les commerces et devises locales.
          </p>
        </div>

        {/* Continent Switcher Tabs */}
        <div className="grid grid-cols-3 gap-2 p-1.5 bg-slate-100 rounded-2xl mb-4">
          <button
            onClick={() => setActiveContinent('europe')}
            className={`py-3 px-3 rounded-xl text-xs sm:text-sm font-black transition-all flex items-center justify-center gap-2 cursor-pointer ${
              activeContinent === 'europe'
                ? 'bg-white text-orange-700 shadow-md scale-[1.01]'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <span className="text-lg">🇪🇺</span>
            <span>Espace Europe ({europeanCountries.length} Pays)</span>
          </button>

          <button
            onClick={() => setActiveContinent('afrique')}
            className={`py-3 px-3 rounded-xl text-xs sm:text-sm font-black transition-all flex items-center justify-center gap-2 cursor-pointer ${
              activeContinent === 'afrique'
                ? 'bg-white text-orange-700 shadow-md scale-[1.01]'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <span className="text-lg">🌍</span>
            <span>Espace Afrique ({africanCountries.length} Pays)</span>
          </button>

          <button
            onClick={() => setActiveContinent('asie')}
            className={`py-3 px-3 rounded-xl text-xs sm:text-sm font-black transition-all flex items-center justify-center gap-2 cursor-pointer ${
              activeContinent === 'asie'
                ? 'bg-white text-orange-700 shadow-md scale-[1.01]'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <span className="text-lg">🇯🇵 🇨🇳</span>
            <span>Hubs Asie (Japon & Chine)</span>
          </button>
        </div>

        {/* Search */}
        <div className="relative mb-4">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            placeholder="Filtrer par pays, capitale ou région (ex: Paris, Bruxelles, Madrid, Dakar, Tokyo...)"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-2xl text-xs sm:text-sm text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-orange-500 focus:bg-white"
          />
        </div>

        {/* Countries Grid */}
        <div className="flex-1 overflow-y-auto space-y-4 pr-1">
          {filteredCountries.map((c) => {
            const isSelectedCountry = selectedCountryCode === c.code;
            return (
              <div
                key={c.code}
                className={`p-4 rounded-2xl border-2 transition-all ${
                  isSelectedCountry
                    ? 'border-orange-500 bg-orange-50/40 shadow-sm'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
                  <div className="flex items-center gap-2.5">
                    <span className="text-2xl">{c.flag}</span>
                    <div>
                      <h3 className="text-sm font-black text-slate-900">{c.name}</h3>
                      <div className="flex items-center gap-2 text-[11px] text-slate-500">
                        <span>Capitale : <strong>{c.capital}</strong></span>
                        <span>•</span>
                        <span>Devise : <strong className="text-orange-600">{c.currency} ({c.currencySymbol})</strong></span>
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() => handleSelect(c.code, `${c.capital} (Centre)`, c.name)}
                    className={`px-4 py-1.5 rounded-xl text-xs font-bold transition-all self-start sm:self-auto cursor-pointer ${
                      isSelectedCountry
                        ? 'bg-orange-600 text-white'
                        : 'bg-slate-100 hover:bg-orange-600 hover:text-white text-slate-700'
                    }`}
                  >
                    {isSelectedCountry ? '✓ Pays Actuel' : `Choisir ${c.name.split(' ')[0]}`}
                  </button>
                </div>

                {/* Regions grid */}
                <div className="pt-2 border-t border-slate-100">
                  <span className="text-[10px] font-extrabold uppercase text-slate-400 block mb-1.5">
                    Régions & Villes Couvertes (Cliquez pour définir comme adresse) :
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {c.regions.map((r) => {
                      const isSelectedRegion = isSelectedCountry && selectedCity === r.name;
                      return (
                        <button
                          key={r.name}
                          onClick={() => handleSelect(c.code, r.name, c.name)}
                          className={`text-[11px] px-2.5 py-1 rounded-xl border transition-all cursor-pointer ${
                            isSelectedRegion
                              ? 'bg-orange-600 text-white border-orange-600 font-bold shadow-xs'
                              : 'bg-slate-50 hover:bg-orange-50 hover:text-orange-600 text-slate-700 border-slate-200'
                          }`}
                        >
                          {r.name}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
