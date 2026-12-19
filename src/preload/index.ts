import { contextBridge, ipcRenderer } from 'electron'
import type { Api } from '../shared/api'

const api: Api = {
  settings: {
    getLanguage: () => ipcRenderer.invoke('settings:get-language'),
    setLanguage: (language) => ipcRenderer.invoke('settings:set-language', language)
  },
  cases: {
    list: () => ipcRenderer.invoke('cases:list'),
    create: (person) => ipcRenderer.invoke('cases:create', person)
  }
}

contextBridge.exposeInMainWorld('api', api)
