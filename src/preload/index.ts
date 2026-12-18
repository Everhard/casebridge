import { contextBridge, ipcRenderer } from 'electron'
import type { Api } from '../shared/api'

const api: Api = {
  settings: {
    getLanguage: () => ipcRenderer.invoke('settings:get-language'),
    setLanguage: (language) => ipcRenderer.invoke('settings:set-language', language)
  }
}

contextBridge.exposeInMainWorld('api', api)
