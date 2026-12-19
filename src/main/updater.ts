import { app, BrowserWindow } from 'electron'
import electronUpdater from 'electron-updater'
import type { UpdateState, UpdateStatus } from '../shared/updates'

// electron-updater is a CommonJS module: take autoUpdater from the default export.
const { autoUpdater } = electronUpdater

const FIRST_CHECK_DELAY_MS = 10_000
const CHECK_INTERVAL_MS = 4 * 60 * 60 * 1000

let status: UpdateStatus = { kind: 'unsupported' }

export function getUpdateState(): UpdateState {
  return { currentVersion: app.getVersion(), status }
}

function setStatus(next: UpdateStatus): void {
  // Once downloaded, keep offering the install even if a later check fails.
  if (status.kind === 'ready' && next.kind !== 'ready') return
  status = next
  const state = getUpdateState()
  for (const window of BrowserWindow.getAllWindows()) {
    window.webContents.send('updater:state', state)
  }
}

/** Checks GitHub Releases for a newer version; the download starts by itself. */
export function checkForUpdates(): void {
  if (status.kind === 'unsupported' || status.kind === 'ready') return
  if (status.kind === 'checking' || status.kind === 'downloading') return
  autoUpdater.checkForUpdates().catch(() => {
    // Reported through the 'error' event.
  })
}

/** Restarts the app into the downloaded version. */
export function installUpdate(): void {
  if (status.kind !== 'ready') return
  autoUpdater.quitAndInstall()
}

export function initUpdater(): void {
  // macOS builds are not signed, and unsigned apps cannot auto-update there.
  if (!app.isPackaged || process.platform === 'darwin') return

  autoUpdater.autoDownload = true
  autoUpdater.autoInstallOnAppQuit = true

  autoUpdater.on('checking-for-update', () => setStatus({ kind: 'checking' }))
  autoUpdater.on('update-not-available', () => setStatus({ kind: 'upToDate' }))
  autoUpdater.on('update-available', (info) =>
    setStatus({ kind: 'downloading', version: info.version, percent: 0 })
  )
  autoUpdater.on('download-progress', (progress) => {
    const version = status.kind === 'downloading' ? status.version : ''
    setStatus({ kind: 'downloading', version, percent: Math.floor(progress.percent) })
  })
  autoUpdater.on('update-downloaded', (info) => setStatus({ kind: 'ready', version: info.version }))
  autoUpdater.on('error', (error) => {
    console.error('Auto-update failed:', error)
    setStatus({ kind: 'error' })
  })

  status = { kind: 'idle' }
  setTimeout(checkForUpdates, FIRST_CHECK_DELAY_MS)
  setInterval(checkForUpdates, CHECK_INTERVAL_MS)
}
