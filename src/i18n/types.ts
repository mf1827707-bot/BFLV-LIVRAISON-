export type LanguageRegion = 'Afrique' | 'Europe' | 'Asie & Moyen-Orient' | 'Amériques' | 'Global';

export interface LanguageItem {
  code: string; // ISO 639-1 code, e.g. 'fr', 'wo', 'en', 'es', 'ar'
  name: string; // Name in French/English, e.g. 'Français', 'Wolof'
  nativeName: string; // Native name, e.g. 'Wolof', 'العربية', 'Español'
  flag: string; // Emoji flag, e.g. '🇫🇷', '🇸🇳', '🇬🇧', '🇸🇦'
  region: LanguageRegion;
  isRTL?: boolean; // Right-to-Left (e.g. Arabic, Hebrew, Persian)
  isAvailable: boolean; // Currently active with full translations
  statusBadge?: string; // e.g. 'Officiel', 'Populaire', 'Disponible', 'Bientôt'
  dateFormat?: string; // e.g. 'DD/MM/YYYY' or 'YYYY-MM-DD'
  speakersCountApprox?: string; // e.g. '15M locuteurs'
}

export type TranslationDictionary = Record<string, string>;
