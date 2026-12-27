import { TranslationDictionary } from '../types';
import { frTranslations } from './fr';
import { woTranslations } from './wo';
import { enTranslations } from './en';
import { esTranslations } from './es';
import { arTranslations } from './ar';
import { ptTranslations } from './pt';
import { deTranslations } from './de';
import { jaTranslations } from './ja';
import { zhTranslations } from './zh';
import { koTranslations } from './ko';
import { itTranslations } from './it';
import { nlTranslations } from './nl';
import { trTranslations } from './tr';
import {
  ruTranslations,
  elTranslations,
  fiTranslations,
  csTranslations,
  huTranslations,
  roTranslations,
  hiTranslations,
  idTranslations,
  viTranslations,
  plTranslations,
  svTranslations,
  swTranslations,
  haTranslations,
} from './otherLanguages';

export const TRANSLATION_REGISTRY: Record<string, TranslationDictionary> = {
  fr: frTranslations,
  wo: woTranslations,
  en: enTranslations,
  es: esTranslations,
  ar: arTranslations,
  pt: ptTranslations,
  de: deTranslations,
  it: itTranslations,
  nl: nlTranslations,
  tr: trTranslations,
  ru: ruTranslations,
  el: elTranslations,
  fi: fiTranslations,
  cs: csTranslations,
  hu: huTranslations,
  ro: roTranslations,
  hi: hiTranslations,
  id: idTranslations,
  vi: viTranslations,
  pl: plTranslations,
  sv: svTranslations,
  sw: swTranslations,
  ha: haTranslations,
  zh: zhTranslations,
  ja: jaTranslations,
  ko: koTranslations,
  // African aliases mapped to rich specialized dictionaries
  ci_fr: frTranslations,
  cm_fr: frTranslations,
  ga_fr: frTranslations,
  ao_pt: ptTranslations,
  sa_ar: arTranslations, // Saudi Arabia Arabic (المملكة العربية السعودية)
  ary: arTranslations, // Moroccan Arabic / Darija
  dz_ar: arTranslations, // Algerian Arabic
  tn_ar: arTranslations, // Tunisian Arabic
  arz: arTranslations, // Egyptian Arabic
  bm: {
    ...frTranslations,
    'app.name': 'BFLV Kɔnɔma (Delivery)',
    'app.tagline': 'Duniya Kɔnɔma teliya kɛlɛkɛlɛ lajɛlen',
    'welcome.title': 'I bisimila BFLV Delivery la',
    'welcome.start_client': 'K\'a san sisan',
    'nav.home': 'So / Kɛnɛ',
    'nav.cart': 'Panye',
    'nav.orders': 'Ne ka komandi',
    'nav.tracking': 'GPS ɲinini',
    'nav.wallet': 'Wari mara yɔrɔ',
    'nav.profile': 'Ne ka yɔrɔ',
    'nav.language': 'Kan',
    'language.selector_title': 'Porogaramu ka kan 🌐',
    'cart.title': 'Ne ka panye',
    'cart.checkout_button': 'K\'a sara sisan',
  },
  ff: {
    ...frTranslations,
    'app.name': 'BFLV Noddal & Neldal',
    'app.tagline': 'Laawol kumpital jaawngal nder winndere nde',
    'welcome.title': 'Bismilla mon e BFLV Neldal',
    'welcome.start_client': 'Yamir jooni',
    'nav.home': 'Galle',
    'nav.cart': 'Kalandan',
    'nav.orders': 'Yamire am',
    'nav.tracking': 'Rewtude GPS',
    'nav.wallet': 'Mboosaaru',
    'nav.profile': 'Kumpital am',
    'nav.language': 'Ɗemngal',
    'language.selector_title': 'Suɓo Ɗemngal 🌐',
    'cart.title': 'Kalandan am',
    'cart.checkout_button': 'Yoɓ jooni',
  },
  ln: {
    ...frTranslations,
    'app.name': 'BFLV Kotinda (Delivery)',
    'app.tagline': 'Nzela ya noki mpe ya mayele mpo na komema biloko',
    'welcome.title': 'Boyei bolamu na BFLV Delivery',
    'welcome.start_client': 'Sombá sikoyo',
    'nav.home': 'Ndako',
    'nav.cart': 'Kitunga',
    'nav.orders': 'Bambano na ngai',
    'nav.tracking': 'Kotala na GPS',
    'nav.wallet': 'Mbongo na ngai',
    'nav.profile': 'Profil na ngai',
    'nav.language': 'Monɔkɔ',
    'language.selector_title': 'Pona Monɔkɔ 🌐',
    'cart.title': 'Kitunga na ngai',
    'cart.checkout_button': 'Futa sikoyo',
  },
  tw: {
    ...enTranslations,
    'app.name': 'BFLV Delivery Ghana',
    'app.tagline': 'Fastest Delivery Platform & Smart Rider Network',
    'welcome.title': 'Akwaaba to BFLV Delivery',
    'welcome.start_client': 'Tɔ seesei ara',
    'nav.home': 'Fie',
    'nav.cart': 'Kɛntɛn',
    'nav.orders': 'Me nneɛma a matɔ',
    'nav.tracking': 'GPS Hwehwɛ',
    'nav.wallet': 'Sika Kotoku',
    'nav.profile': 'Me ho Nsɛm',
    'nav.language': 'Kasa',
    'language.selector_title': 'Paw Kasa 🌐',
    'cart.title': 'Me Kɛntɛn',
    'cart.checkout_button': 'Tua Ka Seesei',
  },
  zu: {
    ...enTranslations,
    'app.name': 'BFLV Ukulethwa (Delivery)',
    'app.tagline': 'Inkundla Ethembekile Yokulethwa Okusheshayo',
    'welcome.title': 'Siyakwamukela ku-BFLV Delivery',
    'welcome.start_client': 'Oda manje',
    'nav.home': 'Ikhaya',
    'nav.cart': 'Inqola',
    'nav.orders': 'Ama-oda ami',
    'nav.tracking': 'Ukulandelela kwe-GPS',
    'nav.wallet': 'Isikhwama',
    'nav.profile': 'Iphrofayili yami',
    'nav.language': 'Ulimi',
    'language.selector_title': 'Khetha Ulimi 🌐',
    'cart.title': 'Inqola Yami',
    'cart.checkout_button': 'Khokha Manje',
  },
  am: {
    ...enTranslations,
    'app.name': 'BFLV ፈጣን ማድረሻ (Delivery)',
    'app.tagline': 'ዘመናዊ እና ፈጣን ዓለም አቀፍ የማድረሻ አገልግሎት',
    'welcome.title': 'ወደ BFLV እንኳን በደህና መጡ',
    'welcome.start_client': 'አሁኑኑ ይዘዙ',
    'nav.home': 'መነሻ',
    'nav.cart': 'ጋሪ',
    'nav.orders': 'ትዕዛዞቼ',
    'nav.tracking': 'የጂፒኤስ ክትትል',
    'nav.wallet': 'ዋሌት',
    'nav.profile': 'የግል መረጃ',
    'nav.language': 'ቋንቋ',
    'language.selector_title': 'ቋንቋ ይምረጡ 🌐',
    'cart.title': 'የእኔ ጋሪ',
    'cart.checkout_button': 'ክፍያ ፈጽም',
  },
  mg: {
    ...frTranslations,
    'app.name': 'BFLV Fanaterana (Madagasikara)',
    'app.tagline': 'Sehatra fandefasana entana haingana sy azo antoka',
    'welcome.title': 'Tongasoa eto amin\'ny BFLV',
    'welcome.start_client': 'Manafara izao',
    'nav.home': 'Fandraisana',
    'nav.cart': 'Harona',
    'nav.orders': 'Ny Kaomandiko',
    'nav.tracking': 'Fanarahana GPS',
    'nav.wallet': 'Poketra',
    'nav.profile': 'Mombamomba ahy',
    'nav.language': 'Fiteny',
    'language.selector_title': 'Safidio ny Fiteny 🌐',
    'cart.title': 'Ny Haroko',
    'cart.checkout_button': 'Aloavy izao',
  },
  rw: {
    ...frTranslations,
    'app.name': 'BFLV Kugeza (Rwanda)',
    'app.tagline': 'Uburyo bwihuse bwo kugeza ibicuruzwa aho uri',
    'welcome.title': 'Murakaza neza kuri BFLV',
    'welcome.start_client': 'Tumiza nonaha',
    'nav.home': 'Ahabanza',
    'nav.cart': 'Ikarita',
    'nav.orders': 'Ibyo Natumije',
    'nav.tracking': 'Gukurikirana kuri GPS',
    'nav.wallet': 'Igapfu',
    'nav.profile': 'Konti Yange',
    'nav.language': 'Ururimi',
    'language.selector_title': 'Hitamo Ururimi 🌐',
    'cart.title': 'Ikarita Yange',
    'cart.checkout_button': 'Ishyura Nonaha',
  },
  mos: {
    ...frTranslations,
    'app.name': 'BFLV Burkina Toodo',
    'app.tagline': 'Sebtise tɩ baood teed n wa yir yãmb nengẽ',
    'welcome.title': 'Ne y waongo BFLV nengẽ',
    'welcome.start_client': 'Kõose masã',
    'nav.home': 'Yiri',
    'nav.cart': 'Loolgo',
    'nav.orders': 'Mam teedo',
    'nav.tracking': 'GPS bãngre',
    'nav.wallet': 'Ligdi zĩiga',
    'nav.profile': 'Mam yɛla',
    'nav.language': 'Buud Gomde',
    'language.selector_title': 'Yãk Buud Gomde 🌐',
    'cart.title': 'Mam Loolgo',
    'cart.checkout_button': 'Ya masã',
  },
  ee: {
    ...frTranslations,
    'app.name': 'BFLV Togo Bénin Delivery',
    'app.tagline': 'Nuɖoɖo kabakaba kple vɔvɔtɔ',
    'welcome.title': 'Woezɔ yi BFLV gbo',
    'welcome.start_client': 'Ɖo nua fifia',
    'nav.home': 'Aƒe',
    'nav.cart': 'Kusi',
    'nav.orders': 'Nye Nuɖoɖowo',
    'nav.tracking': 'GPS Numekuku',
    'nav.wallet': 'Gaga',
    'nav.profile': 'Nye Nɔnɔmetata',
    'nav.language': 'Gbe',
    'language.selector_title': 'Tia Gbe 🌐',
    'cart.title': 'Nye Kusi',
    'cart.checkout_button': 'Xe fe fifia',
  },
};

/**
 * Translates a key for a given language code with parameter replacement and fallback
 */
export function translate(
  langCode: string,
  key: string,
  fallbackText?: string,
  params?: Record<string, string | number>
): string {
  const code = (langCode || 'fr').toLowerCase().trim();
  const baseCode = code.split('-')[0];
  const dict = TRANSLATION_REGISTRY[code] || TRANSLATION_REGISTRY[baseCode] || TRANSLATION_REGISTRY['fr'] || frTranslations;

  let text = dict[key];

  // If not found in target dictionary, try French then English
  if (!text && code !== 'fr') {
    text = TRANSLATION_REGISTRY['fr']?.[key];
  }
  if (!text && code !== 'en') {
    text = TRANSLATION_REGISTRY['en']?.[key];
  }

  // Fallback if still not found
  if (!text) {
    text = fallbackText || key;
  }

  // Interpolate {param} placeholders
  if (params && typeof text === 'string') {
    Object.entries(params).forEach(([paramKey, paramValue]) => {
      text = text.replace(new RegExp(`\\{${paramKey}\\}`, 'g'), String(paramValue));
    });
  }

  return text;
}
