/**
 * BFLV Country to Default Native Language Mapping
 * Permet de synchroniser instantanément la langue lorsque l'utilisateur choisit un pays.
 */

export const COUNTRY_DEFAULT_LANGUAGE: Record<string, string> = {
  // Afrique
  SN: 'wo', // Sénégal -> Wolof
  CI: 'fr', // Côte d'Ivoire -> Français
  MA: 'ar', // Maroc -> Arabe
  DZ: 'ar', // Algérie -> Arabe
  TN: 'ar', // Tunisie -> Arabe
  EG: 'ar', // Égypte -> Arabe
  NG: 'en', // Nigeria -> Anglais
  GH: 'en', // Ghana -> Anglais
  KE: 'sw', // Kenya -> Swahili (ou en)
  TZ: 'sw', // Tanzanie -> Swahili
  ZA: 'en', // Afrique du Sud -> Anglais
  CM: 'fr', // Cameroun -> Français
  CD: 'fr', // RDC -> Français
  CG: 'fr', // Congo -> Français
  GA: 'fr', // Gabon -> Français
  ML: 'fr', // Mali -> Français / Bambara
  GN: 'fr', // Guinée -> Français
  BF: 'fr', // Burkina Faso -> Français
  BJ: 'fr', // Bénin -> Français
  TG: 'fr', // Togo -> Français
  NE: 'ha', // Niger -> Hausa
  AO: 'pt', // Angola -> Portugais
  MZ: 'pt', // Mozambique -> Portugais
  CV: 'pt', // Cap-Vert -> Portugais
  RW: 'en', // Rwanda -> Anglais
  UG: 'en', // Ouganda -> Anglais
  ET: 'en', // Éthiopie -> Anglais / Amharique

  // Europe
  FR: 'fr', // France -> Français
  GB: 'en', // Royaume-Uni -> Anglais
  DE: 'de', // Allemagne -> Allemand
  ES: 'es', // Espagne -> Espagnol
  IT: 'it', // Italie -> Italien
  PT: 'pt', // Portugal -> Portugais
  BE: 'fr', // Belgique -> Français
  CH: 'fr', // Suisse -> Français
  AT: 'de', // Autriche -> Allemand
  NL: 'en', // Pays-Bas -> Anglais
  SE: 'en', // Suède -> Anglais
  NO: 'en', // Norvège -> Anglais
  DK: 'en', // Danemark -> Anglais
  PL: 'en', // Pologne -> Anglais
  GR: 'en', // Grèce -> Anglais
  TR: 'en', // Turquie -> Anglais
  RU: 'en', // Russie -> Anglais
  UA: 'en', // Ukraine -> Anglais

  // Asie & Moyen-Orient
  CN: 'zh', // Chine -> Chinois
  JP: 'ja', // Japon -> Japonais
  SA: 'ar', // Arabie Saoudite -> Arabe
  AE: 'ar', // Émirats Arabes Unis (Dubaï) -> Arabe
  QA: 'ar', // Qatar -> Arabe
  KW: 'ar', // Koweït -> Arabe
  IN: 'en', // Inde -> Anglais
  PK: 'en', // Pakistan -> Anglais
  SG: 'en', // Singapour -> Anglais
  MY: 'en', // Malaisie -> Anglais
  ID: 'en', // Indonésie -> Anglais
  TH: 'en', // Thaïlande -> Anglais
  VN: 'en', // Vietnam -> Anglais
  KR: 'en', // Corée du Sud -> Anglais

  // Amériques
  US: 'en', // USA -> Anglais
  CA: 'en', // Canada -> Anglais
  BR: 'pt', // Brésil -> Portugais
  MX: 'es', // Mexique -> Espagnol
  AR: 'es', // Argentine -> Espagnol
  CO: 'es', // Colombie -> Espagnol
  CL: 'es', // Chili -> Espagnol
  PE: 'es', // Pérou -> Espagnol
  HT: 'fr', // Haïti -> Français
};

export function getDefaultLanguageForCountry(countryCode: string): string {
  const code = (countryCode || '').toUpperCase();
  return COUNTRY_DEFAULT_LANGUAGE[code] || 'fr';
}
