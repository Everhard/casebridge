import { app } from 'electron'
import { join } from 'path'

export const DB_FILE_NAME = 'casebridge.db'

/**
 * Directory that holds the database: the per-user application data directory
 * (`~/.config/CaseBridge`, `%APPDATA%\CaseBridge`, `~/Library/Application Support/CaseBridge`),
 * which is writable and survives app updates and reinstalls.
 */
export function resolveDataDir(): string {
  // Development: keep the database inside the project, apart from an installed app's data.
  if (!app.isPackaged) return join(app.getAppPath(), 'data')

  return app.getPath('userData')
}

export function resolveDbPath(): string {
  return join(resolveDataDir(), DB_FILE_NAME)
}
