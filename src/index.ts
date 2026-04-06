import {
  app,
  BrowserWindow,
  BrowserWindowConstructorOptions,
  ipcMain,
  IpcMainEvent,
} from 'electron';
import { registerAppIpcHandlers } from './main/ipcHandlers';

declare const MAIN_WINDOW_WEBPACK_ENTRY: string;
declare const MAIN_WINDOW_PRELOAD_WEBPACK_ENTRY: string;

if (require('electron-squirrel-startup')) {
  app.quit();
}

const withSenderWindow = (
  event: IpcMainEvent,
  callback: (window: BrowserWindow) => void
): void => {
  const window = BrowserWindow.fromWebContents(event.sender);
  if (!window) {
    return;
  }

  callback(window);
};

ipcMain.on('window:minimize', (event: IpcMainEvent) => {
  withSenderWindow(event, (window) => {
    window.minimize();
  });
});

ipcMain.on('window:toggle-maximize', (event: IpcMainEvent) => {
  withSenderWindow(event, (window) => {
    if (window.isMaximized()) {
      window.unmaximize();
      return;
    }

    window.maximize();
  });
});

ipcMain.on('window:close', (event: IpcMainEvent) => {
  withSenderWindow(event, (window) => {
    window.close();
  });
});

const createWindow = (): void => {
  const windowOptions: BrowserWindowConstructorOptions = {
    width: 1280,
    height: 820,
    minWidth: 1080,
    minHeight: 700,
    frame: false,
    roundedCorners: true,
    backgroundColor: '#0B0D10',
    webPreferences: {
      preload: MAIN_WINDOW_PRELOAD_WEBPACK_ENTRY,
    },
  };

  if (process.platform === 'win32') {
    windowOptions.backgroundMaterial = 'mica';
    windowOptions.thickFrame = true;
  }

  if (process.platform === 'darwin') {
    windowOptions.vibrancy = 'under-window';
    windowOptions.visualEffectState = 'active';
  }

  const mainWindow = new BrowserWindow(windowOptions);
  mainWindow.loadURL(MAIN_WINDOW_WEBPACK_ENTRY);

  if (!app.isPackaged) {
    mainWindow.webContents.openDevTools();
  }
};

app.on('ready', () => {
  registerAppIpcHandlers();
  createWindow();
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});
