import { useEffect, useState } from 'react'
import type { TFunction } from 'i18next'
import type { UpdateState, UpdateStatus } from '../../../shared/updates'

export function useUpdateState(): UpdateState | null {
  const [state, setState] = useState<UpdateState | null>(null)
  useEffect(() => {
    let active = true
    const unsubscribe = window.api.updates.onState(setState)
    window.api.updates.getState().then((initial) => {
      if (active) setState((current) => current ?? initial)
    })
    return () => {
      active = false
      unsubscribe()
    }
  }, [])
  return state
}

/** Short status line for the update check, or null when there is nothing to say. */
export function updateMessage(status: UpdateStatus, t: TFunction): string | null {
  switch (status.kind) {
    case 'checking':
      return t('updates.checking')
    case 'upToDate':
      return t('updates.upToDate')
    case 'error':
      return t('updates.error')
    case 'downloading':
      return t('updates.downloading', { version: status.version, percent: status.percent })
    default:
      return null
  }
}

/** Whether the user may start a check now. */
export function canCheckForUpdates(status: UpdateStatus): boolean {
  return status.kind === 'idle' || status.kind === 'upToDate' || status.kind === 'error'
}
