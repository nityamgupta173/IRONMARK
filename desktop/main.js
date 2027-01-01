import { app, BrowserWindow, Menu, shell, globalShortcut } from 'electron'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const distDir = path.resolve(__dirname, '../dist')
const gameFile = path.join(distDir, 'IRONMARK.html')
const labFile = path.join(distDir, 'Armor Lab.html')
const iconFile = path.join(__dirname, 'icon.png')

let mainWin = null
let labWin = null

function secureExternalLinks(win) {
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('https://') || url.startsWith('http://')) {
      shell.openExternal(url)
      return { action: 'deny' }
    }
    return { action: 'allow' }
  })
  win.webContents.on('will-navigate', (event, url) => {
    // Allow internal file:// navigation (city switching ?city=/#city= and Armor Lab).
    if (url.startsWith('file://')) return
    if (url.startsWith('https://') || url.startsWith('http://')) {
      event.preventDefault()
      shell.openExternal(url)
    }
  })
}

function attachShortcuts(win) {
  win.webContents.on('before-input-event', (event, input) => {
    if (input.type !== 'keyDown') return
    if (input.key === 'F11') {
      win.setFullScreen(!win.isFullScreen())
      event.preventDefault()
    } else if (input.key === 'F10' || (input.control && input.shift && input.key.toLowerCase() === 'l')) {
      openArmorLab()
      event.preventDefault()
    } else if (input.control && input.key.toLowerCase() === 'r') {
      win.webContents.reload()
      event.preventDefault()
    }
  })
}

function openArmorLab() {
  if (labWin && !labWin.isDestroyed()) {
    labWin.focus()
    return
  }
  labWin = new BrowserWindow({
    width: 1280,
    height: 780,
    minWidth: 800,
    minHeight: 500,
    title: 'IRONMARK — Armor Lab',
    icon: iconFile,
    autoHideMenuBar: true,
    backgroundColor: '#090c11',
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      backgroundThrottling: false
    }
  })
  secureExternalLinks(labWin)
  attachShortcuts(labWin)
  labWin.loadFile(labFile)
  labWin.on('closed', () => { labWin = null })
}

function buildMenu() {
  const menu = Menu.buildFromTemplate([
    {
      label: 'IRONMARK',
      submenu: [
        { label: 'Play IRONMARK', accelerator: 'CmdOrCtrl+1', click: () => mainWin?.loadFile(gameFile) },
        { label: 'Open Armor Lab', accelerator: 'F10', click: () => openArmorLab() },
        { type: 'separator' },
        {
          label: 'Switch City',
          submenu: [
            { label: 'Harbor Bay (BAY)', click: () => mainWin?.loadFile(gameFile, { query: { city: 'harbor-bay' }, hash: 'city=harbor-bay' }) },
            { label: 'Midtown Harbor (NYC)', click: () => mainWin?.loadFile(gameFile, { query: { city: 'manhattan' }, hash: 'city=manhattan' }) },
            { label: 'Tokyo Bay (TYO)', click: () => mainWin?.loadFile(gameFile, { query: { city: 'tokyo-bay' }, hash: 'city=tokyo-bay' }) },
            { label: 'Victoria Harbor (HKG)', click: () => mainWin?.loadFile(gameFile, { query: { city: 'victoria-harbor' }, hash: 'city=victoria-harbor' }) }
          ]
        },
        { type: 'separator' },
        { label: 'Reload', accelerator: 'CmdOrCtrl+R', click: () => mainWin?.webContents.reload() },
        { label: 'Toggle Fullscreen', accelerator: 'F11', click: () => mainWin && mainWin.setFullScreen(!mainWin.isFullScreen()) },
        { type: 'separator' },
        { role: 'quit' }
      ]
    }
  ])
  Menu.setApplicationMenu(menu)
}

function createWindow() {
  mainWin = new BrowserWindow({
    width: 1440,
    height: 860,
    minWidth: 960,
    minHeight: 540,
    title: 'IRONMARK',
    icon: iconFile,
    autoHideMenuBar: true,
    backgroundColor: '#090c11',
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      backgroundThrottling: false
    }
  })

  secureExternalLinks(mainWin)
  attachShortcuts(mainWin)

  const initialFile = process.argv.includes('--lab') ? labFile : gameFile
  mainWin.loadFile(initialFile)
  mainWin.on('closed', () => {
    mainWin = null
    if (labWin && !labWin.isDestroyed()) labWin.close()
  })
}

app.commandLine.appendSwitch('ignore-gpu-blocklist')
app.commandLine.appendSwitch('enable-webgl')
app.commandLine.appendSwitch('enable-unsafe-swiftshader')

const gotLock = app.requestSingleInstanceLock()
if (!gotLock) {
  app.quit()
} else {
  app.on('second-instance', () => {
    if (mainWin) {
      if (mainWin.isMinimized()) mainWin.restore()
      mainWin.focus()
    }
  })

  app.whenReady().then(() => {
    buildMenu()
    createWindow()
    app.on('activate', () => {
      if (BrowserWindow.getAllWindows().length === 0) createWindow()
    })
  })
}

app.on('will-quit', () => globalShortcut.unregisterAll())
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})
