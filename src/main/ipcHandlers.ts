import { BrowserWindow, dialog, ipcMain } from 'electron';
import { scanMusicLibrary } from './libraryScanner';
import { readStore, writeStore } from './store';
import { IPC_CHANNELS, ScanProgressPayload } from '../shared/ipc';
import { createTrackSourceUrl, parseTrackSourcePath } from '../shared/media';
import { sanitizePlaylists } from '../shared/playlist.service';
import { Playlist } from '../shared/types';

const withSafeHandler = <TArgs extends unknown[], TResult>(
  handler: (...args: TArgs) => Promise<TResult>
) => {
  return async (...args: TArgs): Promise<TResult> => {
    try {
      return await handler(...args);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unexpected error';
      throw new Error(message);
    }
  };
};

export const registerAppIpcHandlers = (): void => {
  ipcMain.handle(
    IPC_CHANNELS.pickMusicFolder,
    withSafeHandler(async (): Promise<string | null> => {
      const result = await dialog.showOpenDialog({
        properties: ['openDirectory'],
      });

      if (result.canceled || result.filePaths.length === 0) {
        return null;
      }

      const [selectedPath] = result.filePaths;
      const store = await readStore();
      store.settings.musicFolderPath = selectedPath;
      store.library.sourceFolder = selectedPath;
      await writeStore(store);

      return selectedPath;
    })
  );

  ipcMain.handle(
    IPC_CHANNELS.scanLibrary,
    withSafeHandler(async (event) => {
      const store = await readStore();
      const sourceFolder = store.settings.musicFolderPath;

      if (!sourceFolder) {
        throw new Error('Please choose a music folder first.');
      }

      const emitProgress = (payload: ScanProgressPayload): void => {
        event.sender.send(IPC_CHANNELS.scanProgress, payload);
      };

      try {
        const library = await scanMusicLibrary(sourceFolder, emitProgress, store.library.tracks);
        store.library = library;
        await writeStore(store);
        return library;
      } catch (error) {
        emitProgress({
          stage: 'failed',
          processed: 0,
          total: 0,
          currentFile: null,
          currentFileName: null,
          message: error instanceof Error ? error.message : 'Scan failed.',
        });
        throw error;
      }
    })
  );

  ipcMain.handle(
    IPC_CHANNELS.getLibrarySnapshot,
    withSafeHandler(async () => {
      const store = await readStore();
      return {
        ...store.library,
        tracks: store.library.tracks.map((track) => {
          const resolvedSourcePath = track.sourcePath || parseTrackSourcePath(track.sourceUrl) || '';
          return {
            ...track,
            sourcePath: resolvedSourcePath,
            sourceUrl: resolvedSourcePath ? createTrackSourceUrl(resolvedSourcePath) : track.sourceUrl,
          };
        }),
        sourceFolder: store.settings.musicFolderPath ?? store.library.sourceFolder,
      };
    })
  );

  ipcMain.handle(
    IPC_CHANNELS.getPlaylists,
    withSafeHandler(async (): Promise<Playlist[]> => {
      const store = await readStore();
      return sanitizePlaylists(store.playlists);
    })
  );

  ipcMain.handle(
    IPC_CHANNELS.savePlaylists,
    withSafeHandler(async (_event, playlists: Playlist[]): Promise<void> => {
      const store = await readStore();
      store.playlists = sanitizePlaylists(playlists);
      await writeStore(store);
    })
  );

  ipcMain.handle(
    IPC_CHANNELS.toggleDevTools,
    withSafeHandler(async (event): Promise<void> => {
      const senderWindow = BrowserWindow.fromWebContents(event.sender);
      if (!senderWindow) {
        throw new Error('Unable to locate current window.');
      }
      senderWindow.webContents.toggleDevTools();
    })
  );
};
