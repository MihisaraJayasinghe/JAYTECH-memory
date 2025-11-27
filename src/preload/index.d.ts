import { ElectronAPI } from '@electron-toolkit/preload'

declare global {
  interface Window {
    electron: ElectronAPI
    api: {
      getRecords: () => Promise<any[]>
      createRecord: (record: any) => Promise<any>
      updateRecord: (id: number, updates: any) => Promise<any>
      deleteRecord: (id: number) => Promise<boolean>
    }
  }
}
