import { useState } from 'react'
import type { Language } from '../../../shared/language'
import logoMark from '../assets/logo-mark-light.png'
import i18n from '../i18n'
import { cx } from '../lib/ui'

// Shown before a language is chosen, so the texts here are bilingual and not translated.
const OPTIONS: { value: Language; name: string; hint: string }[] = [
  { value: 'uk', name: 'Українська', hint: 'Інтерфейс українською мовою' },
  { value: 'en', name: 'English', hint: 'Interface in English' }
]

interface LanguagePickerProps {
  onChosen: (language: Language) => void
}

export function LanguagePicker({ onChosen }: LanguagePickerProps): React.JSX.Element {
  const [saving, setSaving] = useState<Language | null>(null)
  const [error, setError] = useState<string | null>(null)

  const choose = async (language: Language): Promise<void> => {
    setSaving(language)
    setError(null)
    try {
      await window.api.settings.setLanguage(language)
      await i18n.changeLanguage(language)
      onChosen(language)
    } catch (e) {
      setError(String(e))
      setSaving(null)
    }
  }

  return (
    <div className="grid min-h-screen w-full place-items-center bg-linear-160 from-side via-[#0e1a33] to-[#1b2f5a] p-6">
      <div className="flex w-full max-w-[560px] flex-col items-center text-center">
        <img
          src={logoMark}
          alt=""
          draggable={false}
          className="h-24 w-auto drop-shadow-[0_10px_30px_rgb(47_107_255/0.45)] select-none"
        />
        <div className="mt-5 text-[32px] font-extrabold tracking-[-0.6px] text-white">
          Case<span className="text-gold">Bridge</span>
        </div>
        <h1 className="mt-8 text-lg font-bold text-white">Оберіть мову · Choose your language</h1>

        <div className="mt-6 grid w-full grid-cols-2 gap-4 max-sm:grid-cols-1">
          {OPTIONS.map(({ value, name, hint }) => (
            <button
              key={value}
              type="button"
              disabled={saving !== null}
              onClick={() => void choose(value)}
              className={cx(
                'group flex cursor-pointer flex-col items-start gap-1.5 rounded-card border bg-white/5 px-6 py-5 text-left transition',
                'hover:-translate-y-0.5 hover:border-accent hover:bg-accent/15 focus-visible:border-accent focus-visible:outline-none disabled:cursor-default disabled:hover:translate-y-0',
                saving === value ? 'border-accent bg-accent/20' : 'border-white/10'
              )}
            >
              <span className="rounded-md bg-white/10 px-2 py-0.5 font-mono text-[11px] font-semibold tracking-wider text-side-ink uppercase">
                {value}
              </span>
              <span className="text-xl font-bold text-white">{name}</span>
              <span className="text-[13px] text-side-ink">{hint}</span>
            </button>
          ))}
        </div>

        {error && (
          <p role="alert" className="mt-5 text-sm text-danger">
            {error}
          </p>
        )}
      </div>
    </div>
  )
}
