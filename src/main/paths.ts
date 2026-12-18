import { app } from 'electron'
import { dirname, join, resolve } from 'path'

export const DB_FILE_NAME = 'casebridge.db'

/**
 * Directory that holds the database: next to the executable, so the app and its
 * data can be moved together.
 */
export function resolveDataDir(): string {
  // Development: keep the database inside the project.
  if (!app.isPackaged) return join(app.getAppPath(), 'data')

  // Linux AppImage: the executable runs from a read-only mount; use the .AppImage location.
  if (process.env['APPIMAGE']) return dirname(process.env['APPIMAGE'])

  // Windows portable build: the executable is unpacked to a temp dir; use the original location.
  if (process.env['PORTABLE_EXECUTABLE_DIR']) return process.env['PORTABLE_EXECUTABLE_DIR']

  // macOS: execPath is CaseBridge.app/Contents/MacOS/CaseBridge; use the folder containing the .app.
  if (process.platform === 'darwin') return resolve(dirname(process.execPath), '../../..')

  return dirname(process.execPath)
}

export function resolveDbPath(): string {
  return join(resolveDataDir(), DB_FILE_NAME)
}
