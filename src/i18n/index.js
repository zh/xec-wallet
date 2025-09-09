import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

// Translation files
import en from './locales/en.json';
import ja from './locales/ja.json';

const resources = {
  en: { translation: en },
  ja: { translation: ja }
};

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources,
    lng: 'en', // default language
    fallbackLng: 'en',

    detection: {
      order: ['localStorage', 'navigator', 'htmlTag'],
      lookupLocalStorage: 'min-wallet-language',
      caches: ['localStorage'],
      checkWhitelist: true
    },

    whitelist: ['en', 'ja'],

    interpolation: {
      escapeValue: false // React already does escaping
    },

    react: {
      useSuspense: false // We'll handle loading states manually
    }
  });

export default i18n;
