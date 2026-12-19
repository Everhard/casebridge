import { app, shell, BrowserWindow, dialog } from 'electron'
import { join } from 'path'
import { electronApp, optimizer, is } from '@electron-toolkit/utils'
import icon from '../../resources/icon.png?asset'
import { closeDatabase, DatabaseTooNewError, MigrationError, openDatabase } from './db'
import { getLanguage, registerIpcHandlers } from './ipc'
import { resolveDbPath } from './paths'
import { initUpdater } from './updater'

const CHROMIUM_LOCALE = { en: 'en-GB', uk: 'uk' } as const

function createWindow(): void {
  const mainWindow = new BrowserWindow({
    width: 1440,
    height: 900,
    minWidth: 960,
    minHeight: 640,
    title: 'CaseBridge',
    show: false,
    autoHideMenuBar: true,
    ...(process.platform === 'linux' ? { icon } : {}),
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true
    }
  })

  mainWindow.on('ready-to-show', () => {
    mainWindow.show()
  })

  // Open external links in the default browser instead of a new Electron window.
  mainWindow.webContents.setWindowOpenHandler((details) => {
    shell.openExternal(details.url)
    return { action: 'deny' }
  })

  if (is.dev && process.env['ELECTRON_RENDERER_URL']) {
    mainWindow.loadURL(process.env['ELECTRON_RENDERER_URL'])
  } else {
    mainWindow.loadFile(join(__dirname, '../renderer/index.html'))
  }
}

// The database is opened before `ready` so the saved language can set Chromium's
// locale (date inputs, spellchecker), which only works before the app is ready.
const dbPath = resolveDbPath()
let dbError: unknown = null
try {
  openDatabase(dbPath)
  const language = getLanguage()
  if (language) app.commandLine.appendSwitch('lang', CHROMIUM_LOCALE[language])
} catch (error) {
  dbError = error
}

/** Bilingual, because the language setting lives in the database we failed to open. */
function databaseErrorMessage(error: unknown): string {
  if (error instanceof DatabaseTooNewError) {
    return [
      'This database was created by a newer version of CaseBridge. Please update the app.',
      'Цю базу даних створено новішою версією CaseBridge. Оновіть застосунок.',
      '',
      dbPath
    ].join('\n')
  }
  if (error instanceof MigrationError) {
    const backup = error.backupPath ? `\n\nBackup / Резервна копія:\n${error.backupPath}` : ''
    return (
      [
        'Failed to update the database. Your data has not been changed.',
        'Не вдалося оновити базу даних. Ваші дані не змінено.',
        '',
        dbPath,
        '',
        error.message
      ].join('\n') + backup
    )
  }
  return `Cannot open the database / Не вдалося відкрити базу даних:\n${dbPath}\n\n${String(error)}`
}

app.whenReady().then(() => {
  if (dbError) {
    dialog.showErrorBox('CaseBridge', databaseErrorMessage(dbError))
    app.quit()
    return
  }

  electronApp.setAppUserModelId('com.casebridge.app')

  // F12 toggles DevTools in development; Ctrl/Cmd+R is ignored in production.
  app.on('browser-window-created', (_, window) => {
    optimizer.watchWindowShortcuts(window)
  })

  registerIpcHandlers()
  createWindow()
  initUpdater()

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})

app.on('will-quit', () => {
  closeDatabase()
})
