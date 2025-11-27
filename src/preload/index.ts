import { contextBridge } from 'electron'
import { electronAPI } from '@electron-toolkit/preload'

// Custom APIs for renderer
import { ipcRenderer } from 'electron'

// Custom APIs for renderer
const api = {
  getRecords: () => ipcRenderer.invoke('get-records'),
  createRecord: (record) => ipcRenderer.invoke('create-record', record),
  updateRecord: (id, record) => ipcRenderer.invoke('update-record', id, record),
  deleteRecord: (id) => ipcRenderer.invoke('delete-record', id),
  chatComputer: (message) => ipcRenderer.invoke('chat-computer', message),
  onDownloadProgress: (callback) => ipcRenderer.on('model-download-progress', (_, data) => callback(data)),
  removeDownloadListener: () => ipcRenderer.removeAllListeners('model-download-progress'),
  
  // Reminders
  getReminders: () => ipcRenderer.invoke('get-reminders'),
  createReminder: (reminder) => ipcRenderer.invoke('create-reminder', reminder),
  updateReminder: (id, updates) => ipcRenderer.invoke('update-reminder', id, updates),
  deleteReminder: (id) => ipcRenderer.invoke('delete-reminder', id),
  closeOverlay: () => ipcRenderer.invoke('close-overlay')
}

// Use `contextBridge` APIs to expose Electron APIs to
// renderer only if context isolation is enabled, otherwise
// just add to the DOM global.
if (process.contextIsolated) {
  try {
    contextBridge.exposeInMainWorld('electron', electronAPI)
    contextBridge.exposeInMainWorld('api', api)
  } catch (error) {
    console.error(error)
  }
} else {
  // @ts-ignore (define in dts)
  window.electron = electronAPI
  // @ts-ignore (define in dts)
  window.api = api
}
