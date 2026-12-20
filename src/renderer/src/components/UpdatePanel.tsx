import { useTranslation } from 'react-i18next'
import { canCheckForUpdates, updateMessage, useUpdateState } from '../lib/updates'

/** Bottom of the sidebar: app version, update check and the one-click install. */
export function UpdatePanel(): React.JSX.Element | null {
  const { t } = useTranslation()
  const state = useUpdateState()
  if (!state) return null
  const { status, currentVersion } = state

  if (status.kind === 'ready') {
    return (
      <div className="mt-auto rounded-card border border-accent/40 bg-accent/15 p-3.5 text-[12.5px]">
        <div className="font-bold text-white">{t('updates.readyTitle')}</div>
        <div className="mt-1 leading-snug text-side-ink">
          {t('updates.readyText', { version: status.version })}
        </div>
        <button
          type="button"
          className="mt-3 w-full cursor-pointer rounded-control border-0 bg-accent px-3 py-2 text-[13px] font-semibold text-white transition hover:bg-accent-hover"
          onClick={() => window.api.updates.install()}
        >
          {t('updates.install')}
        </button>
        <div className="mt-2 text-center text-[11px] text-side-mute">
          {t('updates.version', { version: currentVersion })}
        </div>
      </div>
    )
  }

  const message = updateMessage(status, t)
  const canCheck = canCheckForUpdates(status)

  return (
    <div className="mt-auto px-3 pt-6 text-[11.5px] leading-snug text-side-mute">
      {message && <div className="mb-1.5">{message}</div>}
      {status.kind === 'downloading' && (
        <div className="mb-2 h-1 overflow-hidden rounded-full bg-side-2">
          <div
            className="h-full bg-accent transition-all"
            style={{ width: `${status.percent}%` }}
          />
        </div>
      )}
      <div className="flex items-center justify-between gap-2">
        <span>{t('updates.version', { version: currentVersion })}</span>
        {canCheck && (
          <button
            type="button"
            className="cursor-pointer border-0 bg-transparent p-0 text-[11.5px] font-semibold text-side-ink hover:text-white"
            onClick={() => window.api.updates.check()}
          >
            {t('updates.check')}
          </button>
        )}
      </div>
    </div>
  )
}
