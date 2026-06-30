import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

import trCommon from './locales/tr/common.json';
import trAuth from './locales/tr/auth.json';
import trNav from './locales/tr/nav.json';
import trDashboard from './locales/tr/dashboard.json';
import trRequests from './locales/tr/requests.json';
import trTasks from './locales/tr/tasks.json';
import trErrors from './locales/tr/errors.json';

import enCommon from './locales/en/common.json';
import enAuth from './locales/en/auth.json';
import enNav from './locales/en/nav.json';
import enDashboard from './locales/en/dashboard.json';
import enRequests from './locales/en/requests.json';
import enTasks from './locales/en/tasks.json';
import enErrors from './locales/en/errors.json';

const STORAGE_KEY = 'taskflow_lang';

export const supportedLanguages = ['tr', 'en'] as const;
export type AppLanguage = (typeof supportedLanguages)[number];

const savedLang = localStorage.getItem(STORAGE_KEY);
const initialLang: AppLanguage =
  savedLang === 'en' || savedLang === 'tr' ? savedLang : 'tr';

void i18n.use(initReactI18next).init({
  resources: {
    tr: {
      common: trCommon,
      auth: trAuth,
      nav: trNav,
      dashboard: trDashboard,
      requests: trRequests,
      tasks: trTasks,
      errors: trErrors,
    },
    en: {
      common: enCommon,
      auth: enAuth,
      nav: enNav,
      dashboard: enDashboard,
      requests: enRequests,
      tasks: enTasks,
      errors: enErrors,
    },
  },
  lng: initialLang,
  fallbackLng: 'tr',
  defaultNS: 'common',
  interpolation: { escapeValue: false },
});

export function changeLanguage(lang: AppLanguage) {
  localStorage.setItem(STORAGE_KEY, lang);
  return i18n.changeLanguage(lang);
}

export default i18n;
