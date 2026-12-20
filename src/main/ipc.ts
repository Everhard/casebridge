import { app, ipcMain, shell } from 'electron'
import { isLanguage, type Language } from '../shared/language'
import { getDatabase, getSetting, setSetting } from './db'
import { createCase, deleteCase, listCases, updateCase } from './db/cases'
import { listPlaces } from './db/places'
import { resolveDataDir } from './paths'
import { checkForUpdates, getUpdateState, installUpdate } from './updater'

const LANGUAGE_KEY = 'language'

export function getLanguage(): Language | null {
  const value = getSetting(LANGUAGE_KEY)
  return isLanguage(value) ? value : null
}

export function registerIpcHandlers(): void {
  ipcMain.handle('settings:get-language', () => getLanguage())

  ipcMain.handle('settings:set-language', (_event, value: unknown) => {
    if (!isLanguage(value)) throw new Error(`Unsupported language: ${String(value)}`)
    setSetting(LANGUAGE_KEY, value)
  })

  ipcMain.handle('cases:list', () => listCases(getDatabase()))

  ipcMain.handle('cases:create', (_event, input: unknown) => createCase(getDatabase(), input))

  ipcMain.handle('cases:update', (_event, code: unknown, input: unknown) =>
    updateCase(getDatabase(), code, input)
  )

  ipcMain.handle('cases:delete', (_event, code: unknown) => deleteCase(getDatabase(), code))

  ipcMain.handle('places:list', () => listPlaces(getDatabase()))

  ipcMain.handle('app:get-data-folder', () => resolveDataDir())

  // `openPath` resolves to an error message, or to '' when the folder opened.
  ipcMain.handle(
    'app:open-data-folder',
    async () => (await shell.openPath(resolveDataDir())) === ''
  )

  ipcMain.handle('app:relaunch', () => {
    // Under `npm run dev` the renderer comes from the electron-vite dev server, which
    // stops together with Electron: a relaunched window would stay blank.
    if (process.env['ELECTRON_RENDERER_URL']) return
    app.relaunch()
    app.quit()
  })

  ipcMain.handle('updater:get-state', () => getUpdateState())
  ipcMain.handle('updater:check', () => checkForUpdates())
  ipcMain.handle('updater:install', () => installUpdate())
}
