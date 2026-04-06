import { dialog, ipcMain } from 'electron';
import { scanMusicLibrary } from './libraryScanner';
import { readStore, writeStore } from './store';
import { IPC_CHANNELS } from '../shared/ipc';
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
    withSafeHandler(async () => {
      const store = await readStore();
      const sourceFolder = store.settings.musicFolderPath;

      if (!sourceFolder) {
        throw new Error('Please choose a music folder first.');
      }

      const library = await scanMusicLibrary(sourceFolder);
      store.library = library;
      await writeStore(store);

      return library;
    })
  );

  ipcMain.handle(
    IPC_CHANNELS.getLibrarySnapshot,
    withSafeHandler(async () => {
      const store = await readStore();
      return {
        ...store.library,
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
};
