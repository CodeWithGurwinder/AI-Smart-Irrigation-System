import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import en from '../../public/locales/en/common.json'
import hi from '../../public/locales/hi/common.json'
import pa from '../../public/locales/pa/common.json'

i18n.use(initReactI18next).init({
  resources: {
    en: { common: en },
    hi: { common: hi },
    pa: { common: pa },
  },
  lng: localStorage.getItem('agripulse_language') ?? 'en',
  fallbackLng: 'en',
  defaultNS: 'common',
  interpolation: { escapeValue: false },
})

export default i18n
