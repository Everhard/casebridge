import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { Language } from '../../../shared/language'
import { currentLanguage, getLaunchLanguage, LANGUAGE_OPTIONS, setLanguage } from '../i18n'
import { btn, btnPrimary, cx, panel } from '../lib/ui'
import { IconFolder } from './Icons'
import { canCheckForUpdates, updateMessage, useUpdateState } from '../lib/updates'

interface SettingsPageProps {
  onToast: (message: string) => void
}

export function SettingsPage({ onToast }: SettingsPageProps): React.JSX.Element {
  const { t } = useTranslation()
  const [language, setCurrent] = useState<Language>(currentLanguage)
  const [saving, setSaving] = useState(false)
  const update = useUpdateState()
  const [dataFolder, setDataFolder] = useState('')

  useEffect(() => {
    let cancelled = false
    window.api.app.getDataFolder().then((folder) => {
      if (!cancelled) setDataFolder(folder)
    })
    return () => {
      cancelled = true
    }
  }, [])

  const openDataFolder = async (): Promise<void> => {
    if (!(await window.api.app.openDataFolder())) onToast(t('settings.data.openFailed'))
  }
  // Built-in date fields follow the language Chromium started with.
  const needsRestart = language !== getLaunchLanguage()

  const choose = async (value: Language): Promise<void> => {
    if (value === language || saving) return
    setSaving(true)
    try {
      await setLanguage(value)
      setCurrent(value)
      // `t` still belongs to the previous language during this call.
      onToast(t('settings.language.changed', { lng: value }))
    } catch (error) {
      onToast(String(error))
    } finally {
      setSaving(false)
    }
  }

  return (
    <>
      <div className="mb-6">
        <h1 className="text-2xl font-extrabold tracking-[-0.5px]">{t('settings.title')}</h1>
        <p className="mt-0.5 text-[13px] text-ink-3">{t('settings.subtitle')}</p>
      </div>

      <div className="flex max-w-[720px] flex-col gap-5">
        <section className={cx(panel, 'p-6')}>
          <h2 className="text-base font-extrabold">{t('settings.language.title')}</h2>
          <p className="mt-1 text-[13px] text-ink-3">{t('settings.language.hint')}</p>

          <div className="mt-4 grid grid-cols-2 gap-3 max-sm:grid-cols-1">
            {LANGUAGE_OPTIONS.map(({ value, name }) => {
              const selected = value === language
              return (
                <button
                  key={value}
                  type="button"
                  aria-pressed={selected}
                  disabled={saving}
                  onClick={() => void choose(value)}
                  className={cx(
                    'flex cursor-pointer items-center gap-3 rounded-control border px-4 py-3.5 text-left transition disabled:cursor-default',
                    selected
                      ? 'border-accent bg-accent-soft shadow-[inset_0_0_0_1px_var(--color-accent)]'
                      : 'border-line bg-white hover:border-[#cfd5e0]'
                  )}
                >
                  <span className="rounded-md bg-side/5 px-2 py-0.5 font-mono text-[11px] font-semibold tracking-wider text-ink-3 uppercase">
                    {value}
                  </span>
                  <span className="text-[15px] font-bold">{name}</span>
                  {selected && <span className="ml-auto text-accent">✓</span>}
                </button>
              )
            })}
          </div>

          {needsRestart && (
            <div className="mt-4 flex items-center gap-4 rounded-control bg-[#f5f7fb] px-4 py-3 text-[13px] text-ink-3">
              <span>{t('settings.language.restartHint')}</span>
              {/* The dev server stops with Electron, so it cannot relaunch itself. */}
              {!import.meta.env.DEV && (
                <button
                  type="button"
                  className={cx(btn, 'ml-auto shrink-0')}
                  onClick={() => window.api.app.relaunch()}
                >
                  {t('settings.language.restart')}
                </button>
              )}
            </div>
          )}
        </section>

        <section className={cx(panel, 'p-6')}>
          <h2 className="text-base font-extrabold">{t('settings.data.title')}</h2>
          <p className="mt-1 text-[13px] text-ink-3">{t('settings.data.hint')}</p>
          <div className="mt-4 flex items-center gap-3 max-sm:flex-col max-sm:items-stretch">
            <code
              className="min-w-0 flex-1 truncate rounded-control bg-canvas px-3 py-2.5 font-mono text-[12.5px] text-ink-2 select-all"
              title={dataFolder}
            >
              {dataFolder}
            </code>
            <button
              type="button"
              className={cx(btn, 'shrink-0')}
              onClick={() => void openDataFolder()}
            >
              <IconFolder />
              {t('settings.data.open')}
            </button>
          </div>
        </section>

        <section className={cx(panel, 'p-6')}>
          <h2 className="text-base font-extrabold">{t('settings.about.title')}</h2>
          {update && (
            <>
              <p className="mt-1 text-[13px] text-ink-3">
                {t('updates.version', { version: update.currentVersion })}
                {updateMessage(update.status, t) && ` · ${updateMessage(update.status, t)}`}
              </p>
              {update.status.kind === 'ready' ? (
                <button
                  type="button"
                  className={cx(btnPrimary, 'mt-4')}
                  onClick={() => window.api.updates.install()}
                >
                  {t('updates.install')}
                </button>
              ) : (
                canCheckForUpdates(update.status) && (
                  <button
                    type="button"
                    className={cx(btn, 'mt-4')}
                    onClick={() => window.api.updates.check()}
                  >
                    {t('updates.check')}
                  </button>
                )
              )}
            </>
          )}
        </section>
      </div>
    </>
  )
}
