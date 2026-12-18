import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import type { Language } from '../../../shared/language'
import en from './locales/en'
import uk from './locales/uk'

export const defaultNS = 'translation'

export const resources = {
  en: { translation: en },
  uk: { translation: uk }
} as const

/** Locale used for formatting dates and sorting. */
export const LOCALE: Record<Language, string> = { en: 'en-GB', uk: 'uk-UA' }

/** Language from the OS, used until the user picks one. */
export function systemLanguage(): Language {
  return navigator.language.toLowerCase().startsWith('uk') ? 'uk' : 'en'
}

export async function initI18n(language: Language): Promise<void> {
  await i18n.use(initReactI18next).init({
    resources,
    lng: language,
    fallbackLng: 'en',
    defaultNS,
    interpolation: {
      // React escapes rendered output.
      escapeValue: false
    }
  })
}

export function currentLanguage(): Language {
  return i18n.language === 'uk' ? 'uk' : 'en'
}

export default i18n
