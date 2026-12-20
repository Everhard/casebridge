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

let launchLanguage: Language = 'en'

/**
 * Language the app started with. Built-in Chromium widgets such as date fields keep it
 * until the app restarts.
 */
export function getLaunchLanguage(): Language {
  return launchLanguage
}

export async function initI18n(language: Language): Promise<void> {
  launchLanguage = language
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

/** Interface languages, each named in its own language (not translated). */
export const LANGUAGE_OPTIONS: { value: Language; name: string }[] = [
  { value: 'uk', name: 'Українська' },
  { value: 'en', name: 'English' }
]

/** Saves the interface language and switches the interface to it. */
export async function setLanguage(language: Language): Promise<void> {
  await window.api.settings.setLanguage(language)
  await i18n.changeLanguage(language)
}

export function currentLanguage(): Language {
  return i18n.language === 'uk' ? 'uk' : 'en'
}

export default i18n
