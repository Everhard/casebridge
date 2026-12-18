import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { Language } from '../../shared/language'
import App from './App'
import { LanguagePicker } from './components/LanguagePicker'

/** Asks for the interface language on first launch, then shows the app. */
export function Root({ savedLanguage }: { savedLanguage: Language | null }): React.JSX.Element {
  const { t, i18n } = useTranslation()
  const [languageChosen, setLanguageChosen] = useState(savedLanguage !== null)

  useEffect(() => {
    document.documentElement.lang = i18n.language
    document.title = t('app.title')
  }, [i18n.language, t])

  if (!languageChosen) return <LanguagePicker onChosen={() => setLanguageChosen(true)} />
  return <App />
}
