import '@fontsource-variable/manrope'
import '@fontsource/jetbrains-mono/500.css'
import './assets/main.css'

import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { initI18n, systemLanguage } from './i18n'
import { Root } from './Root'

async function boot(): Promise<void> {
  const savedLanguage = await window.api.settings.getLanguage()
  // Until the user picks a language (first launch), follow the OS.
  await initI18n(savedLanguage ?? systemLanguage())

  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <Root savedLanguage={savedLanguage} />
    </StrictMode>
  )
}

void boot()
