import { app, shell, BrowserWindow, dialog } from 'electron'
import { join } from 'path'
import { electronApp, optimizer, is } from '@electron-toolkit/utils'
import icon from '../../resources/icon.png?asset'
import { closeDatabase, openDatabase } from './db'
import { getLanguage, registerIpcHandlers } from './ipc'
import { resolveDbPath } from './paths'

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

app.whenReady().then(() => {
  if (dbError) {
    dialog.showErrorBox(
      'CaseBridge',
      `Cannot open the database / Не вдалося відкрити базу даних:\n${dbPath}\n\n${String(dbError)}`
    )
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
