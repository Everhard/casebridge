import { ipcMain } from 'electron'
import { isLanguage, type Language } from '../shared/language'
import { getSetting, setSetting } from './db'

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
}
