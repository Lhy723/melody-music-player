import {
  app,
  BrowserWindow,
  BrowserWindowConstructorOptions,
  ipcMain,
  IpcMainEvent,
  protocol,
} from 'electron';
import fs from 'fs/promises';
import { createReadStream } from 'fs';
import path from 'path';
import { Readable } from 'stream';
import { registerAppIpcHandlers } from './main/ipcHandlers';
import { MEDIA_PROTOCOL, parseTrackSourcePath } from './shared/media';

declare const MAIN_WINDOW_WEBPACK_ENTRY: string;
declare const MAIN_WINDOW_PRELOAD_WEBPACK_ENTRY: string;

protocol.registerSchemesAsPrivileged([
  {
    scheme: MEDIA_PROTOCOL,
    privileges: {
      standard: true,
      secure: true,
      supportFetchAPI: true,
      stream: true,
      corsEnabled: true,
    },
  },
]);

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
      autoplayPolicy: 'no-user-gesture-required',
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

const getMimeTypeFromExt = (filePath: string): string => {
  const ext = path.extname(filePath).toLowerCase();
  switch (ext) {
    case '.mp3':
      return 'audio/mpeg';
    case '.flac':
      return 'audio/flac';
    case '.wav':
      return 'audio/wav';
    case '.m4a':
      return 'audio/mp4';
    case '.aac':
      return 'audio/aac';
    case '.ogg':
      return 'audio/ogg';
    default:
      return 'application/octet-stream';
  }
};

const registerMediaProtocol = (): void => {
  protocol.handle(MEDIA_PROTOCOL, async (request) => {
    let filePath: string | null = null;
    try {
      filePath = parseTrackSourcePath(request.url);
    } catch {
      return new Response('Bad media request.', { status: 400 });
    }

    if (!filePath) {
      return new Response('Bad media request.', { status: 400 });
    }

    try {
      const fileStat = await fs.stat(filePath);
      const fileSize = fileStat.size;
      const mimeType = getMimeTypeFromExt(filePath);
      const rangeHeader = request.headers.get('range');

      if (rangeHeader) {
        const match = /^bytes=(\d*)-(\d*)$/i.exec(rangeHeader.trim());
        if (!match) {
          return new Response('Invalid range.', { status: 416 });
        }

        const [, startRaw, endRaw] = match;
        const start = startRaw ? Number(startRaw) : 0;
        const end = endRaw ? Number(endRaw) : fileSize - 1;

        if (!Number.isFinite(start) || !Number.isFinite(end) || start < 0 || end < start || end >= fileSize) {
          return new Response('Range not satisfiable.', {
            status: 416,
            headers: {
              'Content-Range': `bytes */${fileSize}`,
            },
          });
        }

        const stream = createReadStream(filePath, { start, end });
        return new Response(Readable.toWeb(stream) as ReadableStream, {
          status: 206,
          headers: {
            'Content-Type': mimeType,
            'Content-Length': String(end - start + 1),
            'Content-Range': `bytes ${start}-${end}/${fileSize}`,
            'Accept-Ranges': 'bytes',
            'Cache-Control': 'no-store',
          },
        });
      }

      const stream = createReadStream(filePath);
      return new Response(Readable.toWeb(stream) as ReadableStream, {
        status: 200,
        headers: {
          'Content-Type': mimeType,
          'Content-Length': String(fileSize),
          'Accept-Ranges': 'bytes',
          'Cache-Control': 'no-store',
        },
      });
    } catch {
      return new Response('Media file not found.', { status: 404 });
    }
  });
};

app.on('ready', () => {
  registerMediaProtocol();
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
