import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import ca from '@/locales/ca.json';
import en from '@/locales/en.json';
import es from '@/locales/es.json';
import fr from '@/locales/fr.json';
import {
  DEFAULT_LANGUAGE,
  detectLanguage,
  type Language,
  SUPPORTED_LANGUAGES,
  saveLanguage,
} from './i18n.helpers.ts';

const syncDocumentLanguage = (language: string) => {
  document.documentElement.lang = language;
};

i18n.use(initReactI18next).init({
  resources: {
    en: { translation: en },
    es: { translation: es },
    ca: { translation: ca },
    fr: { translation: fr },
  },
  lng: detectLanguage(),
  fallbackLng: DEFAULT_LANGUAGE,
  supportedLngs: [...SUPPORTED_LANGUAGES],
  interpolation: { escapeValue: false }, // React already escapes
});

syncDocumentLanguage(i18n.language);
i18n.on('languageChanged', syncDocumentLanguage);

/**
 * Changes the UI language and remembers it for the next visit.
 */
export const changeLanguage = async (language: Language) => {
  await i18n.changeLanguage(language);
  saveLanguage(language);
};

export { i18n };
