import { app, BrowserWindow, ipcMain, shell } from 'electron'
import { join } from 'path'
import { electronApp, optimizer, is } from '@electron-toolkit/utils'
import icon from '../../resources/icon.png?asset'
import { getRecords, createRecord, updateRecord, deleteRecord, getReminders, createReminder, updateReminder, deleteReminder } from './db'
import { chatWithComputer } from './llm'

// Register IPC handlers
ipcMain.handle('get-records', async () => {
  try {
    return getRecords()
  } catch (error) {
    console.error('IPC get-records error:', error)
    return []
  }
})

ipcMain.handle('create-record', async (_, record) => {
  try {
    return createRecord(record)
  } catch (error) {
    console.error('IPC create-record error:', error)
    throw error
  }
})

ipcMain.handle('update-record', async (_, id, updates) => {
  return updateRecord(id, updates)
})

ipcMain.handle('delete-record', async (_, id) => {
  return deleteRecord(id)
})

// Reminders IPC
ipcMain.handle('get-reminders', async () => {
  return getReminders()
})

ipcMain.handle('create-reminder', async (_, reminder) => {
  return createReminder(reminder)
})

ipcMain.handle('update-reminder', async (_, id, updates) => {
  return updateReminder(id, updates)
})

ipcMain.handle('delete-reminder', async (_, id) => {
  return deleteReminder(id)
})

ipcMain.handle('chat-computer', async (event, message) => {
  const window = BrowserWindow.fromWebContents(event.sender)
  return chatWithComputer(message, window || undefined)
})

function createWindow(): void {
  // Create the browser window.
  const mainWindow = new BrowserWindow({
    width: 900,
    height: 670,
    show: false,
    autoHideMenuBar: true,
    ...(process.platform === 'linux' ? { icon } : {}),
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      sandbox: false
    }
  })

  mainWindow.on('ready-to-show', () => {
    mainWindow.show()
  })

  mainWindow.webContents.setWindowOpenHandler((details) => {
    shell.openExternal(details.url)
    return { action: 'deny' }
  })

  // HMR for renderer base on electron-vite cli.
  // Load the remote URL for development or the local html file for production.
  if (is.dev && process.env['ELECTRON_RENDERER_URL']) {
    mainWindow.loadURL(process.env['ELECTRON_RENDERER_URL'])
  } else {
    mainWindow.loadFile(join(__dirname, '../renderer/index.html'))
  }
}

// This method will be called when Electron has finished
// initialization and is ready to create browser windows.
// Some APIs can only be used after this event occurs.
app.whenReady().then(() => {
  // Set app user model id for windows
  electronApp.setAppUserModelId('com.electron')

  // Default open or close DevTools by F12 in development
  // and ignore CommandOrControl + R in production.
  // see https://github.com/alex8088/electron-toolkit/tree/master/packages/utils
  app.on('browser-window-created', (_, window) => {
    optimizer.watchWindowShortcuts(window)
  })

  // IPC test
  // setupIPC()

  createWindow()

  app.on('activate', function () {
    // On macOS it's common to re-create a window in the app when the
    // dock icon is clicked and there are no other windows open.
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

// Quit when all windows are closed, except on macOS. There, it's common
// for applications and their menu bar to stay active until the user quits
// explicitly with Cmd + Q.
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})

// Background Reminder Checker
let overlayWindow: BrowserWindow | null = null

function createOverlayWindow(reminder: any) {
  if (overlayWindow) {
    overlayWindow.close()
    overlayWindow = null
  }

  overlayWindow = new BrowserWindow({
    width: 400,
    height: 150,
    frame: false,
    transparent: true,
    alwaysOnTop: true,
    resizable: false,
    skipTaskbar: true,
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      sandbox: false
    }
  })

  if (is.dev && process.env['ELECTRON_RENDERER_URL']) {
    overlayWindow.loadURL(`${process.env['ELECTRON_RENDERER_URL']}/#/overlay?id=${reminder.id}&title=${encodeURIComponent(reminder.title)}`)
  } else {
    overlayWindow.loadFile(join(__dirname, '../renderer/index.html'), {
      hash: `/overlay?id=${reminder.id}&title=${encodeURIComponent(reminder.title)}`
    })
  }
  
  // Position in top-right corner
  const { screen } = require('electron')
  const primaryDisplay = screen.getPrimaryDisplay()
  const { width } = primaryDisplay.workAreaSize
  overlayWindow.setPosition(width - 420, 40)
}

setInterval(async () => {
  try {
    const reminders = getReminders()
    const now = new Date()
    
    for (const reminder of reminders) {
      if (reminder.isCompleted) continue
      
      const dueDate = new Date(reminder.dueDate)
      // Check if due within the last minute (to avoid re-triggering old ones repeatedly without marking done)
      // In a real app, we'd have a 'notified' flag. For now, simple check.
      const diff = now.getTime() - dueDate.getTime()
      
      if (diff >= 0 && diff < 60000) {
        createOverlayWindow(reminder)
      }
    }
  } catch (error) {
    console.error('Reminder check failed:', error)
  }
}, 60000) // Check every minute

// Close overlay IPC
ipcMain.handle('close-overlay', () => {
  if (overlayWindow) {
    overlayWindow.close()
    overlayWindow = null
  }
})
