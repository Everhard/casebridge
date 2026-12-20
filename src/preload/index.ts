import { contextBridge, ipcRenderer } from 'electron'
import type { Api } from '../shared/api'
import type { UpdateState } from '../shared/updates'

const api: Api = {
  settings: {
    getLanguage: () => ipcRenderer.invoke('settings:get-language'),
    setLanguage: (language) => ipcRenderer.invoke('settings:set-language', language)
  },
  cases: {
    list: () => ipcRenderer.invoke('cases:list'),
    create: (person) => ipcRenderer.invoke('cases:create', person)
  },
  app: {
    relaunch: () => ipcRenderer.invoke('app:relaunch')
  },
  updates: {
    getState: () => ipcRenderer.invoke('updater:get-state'),
    check: () => ipcRenderer.invoke('updater:check'),
    install: () => ipcRenderer.invoke('updater:install'),
    onState: (listener) => {
      const handler = (_event: Electron.IpcRendererEvent, state: UpdateState): void =>
        listener(state)
      ipcRenderer.on('updater:state', handler)
      return () => {
        ipcRenderer.removeListener('updater:state', handler)
      }
    }
  }
}

contextBridge.exposeInMainWorld('api', api)
