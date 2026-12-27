import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { LanguageItem } from './types';
import { ALL_LANGUAGES, DEFAULT_LANGUAGE_CODE, getLanguageByCode } from './languagesData';
import { translate } from './translations';
import { announceLanguageSwitch } from '../utils/voiceAssistantEngine';

interface FirstOpenPromptState {
  show: boolean;
  detectedLang: LanguageItem;
}

interface ConfirmModalState {
  show: boolean;
  targetLang: LanguageItem | null;
}

interface I18nContextType {
  language: string;
  currentLanguage: LanguageItem;
  setLanguage: (code: string, options?: { skipConfirmation?: boolean }) => void;
  confirmLanguageSwitch: () => void;
  cancelLanguageSwitch: () => void;
  t: (key: string, defaultTextOrParams?: string | Record<string, string | number>, params?: Record<string, string | number>) => string;
  isRTL: boolean;
  allLanguages: LanguageItem[];
  availableLanguages: LanguageItem[];
  showLanguageModal: boolean;
  setShowLanguageModal: (show: boolean) => void;
  firstOpenPrompt: FirstOpenPromptState;
  dismissFirstOpenPrompt: () => void;
  acceptFirstOpenPrompt: () => void;
  confirmModal: ConfirmModalState;
  formatDate: (date: string | number | Date, options?: Intl.DateTimeFormatOptions) => string;
  formatTime: (date: string | number | Date) => string;
  formatNumber: (num: number, options?: Intl.NumberFormatOptions) => string;
}

const I18nContext = createContext<I18nContextType | null>(null);

const STORAGE_KEY = 'bflv_preferred_language';
const FIRST_OPEN_DISMISSED_KEY = 'bflv_first_open_language_prompt_dismissed';

export const I18nProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Initialize language from localStorage or default
  const [language, setLanguageState] = useState<string>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return saved;
    } catch {
      // fallback
    }
    return DEFAULT_LANGUAGE_CODE;
  });

  const [showLanguageModal, setShowLanguageModal] = useState<boolean>(false);
  const [confirmModal, setConfirmModal] = useState<ConfirmModalState>({
    show: false,
    targetLang: null,
  });

  const [firstOpenPrompt, setFirstOpenPrompt] = useState<FirstOpenPromptState>({
    show: false,
    detectedLang: ALL_LANGUAGES[0],
  });

  const currentLanguage = useMemo(() => getLanguageByCode(language), [language]);
  const isRTL = Boolean(currentLanguage.isRTL);

  // Apply HTML document attributes (dir and lang)
  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.dir = isRTL ? 'rtl' : 'ltr';
      document.documentElement.lang = currentLanguage.code;
      if (isRTL) {
        document.body.classList.add('rtl-mode');
      } else {
        document.body.classList.remove('rtl-mode');
      }
    }
  }, [isRTL, currentLanguage.code]);

  // First opening detection
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      const promptDismissed = localStorage.getItem(FIRST_OPEN_DISMISSED_KEY);

      if (!saved && !promptDismissed && typeof navigator !== 'undefined') {
        const browserLang = navigator.language || (navigator as any).userLanguage || '';
        const detected = getLanguageByCode(browserLang);

        // If browser language is different from French or is a recognized preferred language
        if (detected.code !== DEFAULT_LANGUAGE_CODE) {
          setFirstOpenPrompt({
            show: true,
            detectedLang: detected,
          });
        }
      }
    } catch {
      // ignore
    }
  }, []);

  const setLanguageDirect = useCallback((code: string) => {
    const langObj = getLanguageByCode(code);
    setLanguageState(langObj.code);
    try {
      localStorage.setItem(STORAGE_KEY, langObj.code);
    } catch {
      // ignore
    }
    // Speak native welcoming announcement in the selected language
    try {
      announceLanguageSwitch(langObj.code);
    } catch {
      // ignore
    }
  }, []);

  const setLanguage = useCallback((code: string, options?: { skipConfirmation?: boolean }) => {
    const targetObj = getLanguageByCode(code);
    if (targetObj.code === language) {
      setShowLanguageModal(false);
      return;
    }

    if (options?.skipConfirmation) {
      setLanguageDirect(targetObj.code);
      setShowLanguageModal(false);
    } else {
      // Show confirmation dialog: "Voulez-vous utiliser BFLV en {Langue} ?"
      setConfirmModal({
        show: true,
        targetLang: targetObj,
      });
    }
  }, [language, setLanguageDirect]);

  const confirmLanguageSwitch = useCallback(() => {
    if (confirmModal.targetLang) {
      setLanguageDirect(confirmModal.targetLang.code);
      setConfirmModal({ show: false, targetLang: null });
      setShowLanguageModal(false);
    }
  }, [confirmModal.targetLang, setLanguageDirect]);

  const cancelLanguageSwitch = useCallback(() => {
    setConfirmModal({ show: false, targetLang: null });
  }, []);

  const dismissFirstOpenPrompt = useCallback(() => {
    setFirstOpenPrompt((prev) => ({ ...prev, show: false }));
    try {
      localStorage.setItem(FIRST_OPEN_DISMISSED_KEY, 'true');
    } catch {
      // ignore
    }
  }, []);

  const acceptFirstOpenPrompt = useCallback(() => {
    if (firstOpenPrompt.detectedLang) {
      setLanguageDirect(firstOpenPrompt.detectedLang.code);
    }
    dismissFirstOpenPrompt();
  }, [firstOpenPrompt.detectedLang, setLanguageDirect, dismissFirstOpenPrompt]);

  // Core Translation Hook
  const t = useCallback((
    key: string,
    defaultTextOrParams?: string | Record<string, string | number>,
    params?: Record<string, string | number>
  ): string => {
    let fallback: string | undefined;
    let interpolationParams: Record<string, string | number> | undefined;

    if (typeof defaultTextOrParams === 'string') {
      fallback = defaultTextOrParams;
      interpolationParams = params;
    } else if (defaultTextOrParams && typeof defaultTextOrParams === 'object') {
      interpolationParams = defaultTextOrParams;
    }

    return translate(language, key, fallback, interpolationParams);
  }, [language]);

  // Regional Date & Number Formatters
  const formatDate = useCallback((date: string | number | Date, options?: Intl.DateTimeFormatOptions): string => {
    try {
      const d = typeof date === 'string' || typeof date === 'number' ? new Date(date) : date;
      const locale = currentLanguage.code === 'wo' ? 'fr-SN' : currentLanguage.code;
      return new Intl.DateTimeFormat(locale, options || {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      }).format(d);
    } catch {
      return String(date);
    }
  }, [currentLanguage.code]);

  const formatTime = useCallback((date: string | number | Date): string => {
    try {
      const d = typeof date === 'string' || typeof date === 'number' ? new Date(date) : date;
      const locale = currentLanguage.code === 'wo' ? 'fr-SN' : currentLanguage.code;
      return new Intl.DateTimeFormat(locale, {
        hour: '2-digit',
        minute: '2-digit',
      }).format(d);
    } catch {
      return '';
    }
  }, [currentLanguage.code]);

  const formatNumber = useCallback((num: number, options?: Intl.NumberFormatOptions): string => {
    try {
      const locale = currentLanguage.code === 'wo' ? 'fr-SN' : currentLanguage.code;
      return new Intl.NumberFormat(locale, options).format(num);
    } catch {
      return String(num);
    }
  }, [currentLanguage.code]);

  const availableLanguages = useMemo(() => ALL_LANGUAGES.filter((l) => l.isAvailable), []);

  return (
    <I18nContext.Provider
      value={{
        language,
        currentLanguage,
        setLanguage,
        confirmLanguageSwitch,
        cancelLanguageSwitch,
        t,
        isRTL,
        allLanguages: ALL_LANGUAGES,
        availableLanguages,
        showLanguageModal,
        setShowLanguageModal,
        firstOpenPrompt,
        dismissFirstOpenPrompt,
        acceptFirstOpenPrompt,
        confirmModal,
        formatDate,
        formatTime,
        formatNumber,
      }}
    >
      {children}
    </I18nContext.Provider>
  );
};

export const useI18n = (): I18nContextType => {
  const context = useContext(I18nContext);
  if (!context) {
    throw new Error('useI18n must be used within an I18nProvider');
  }
  return context;
};
