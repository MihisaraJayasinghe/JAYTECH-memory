/// <reference types="vite/client" />

declare global {
  interface Window {
    api: {
      getRecords: () => Promise<any[]>
      createRecord: (record: any) => Promise<any>
      updateRecord: (id: number, updates: any) => Promise<any>
      deleteRecord: (id: number) => Promise<void>
      chatComputer: (message: string) => Promise<string>
      onDownloadProgress: (callback: (data: { status: string, progress?: number, error?: string }) => void) => void
      removeDownloadListener: () => void
      
      // Reminders
      getReminders: () => Promise<any[]>
      createReminder: (reminder: { title: string, dueDate: string }) => Promise<number>
      updateReminder: (id: number, updates: any) => Promise<any>
      deleteReminder: (id: number) => Promise<void>
      closeOverlay: () => Promise<void>
    }
  }
}
