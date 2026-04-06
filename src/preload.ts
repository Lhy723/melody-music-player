import { contextBridge, ipcRenderer } from 'electron';
import { IPC_CHANNELS } from './shared/ipc';
import { Playlist } from './shared/types';

const windowControls = {
  minimize: (): void => ipcRenderer.send('window:minimize'),
  toggleMaximize: (): void => ipcRenderer.send('window:toggle-maximize'),
  close: (): void => ipcRenderer.send('window:close'),
};

const appApi = {
  pickMusicFolder: (): Promise<string | null> => ipcRenderer.invoke(IPC_CHANNELS.pickMusicFolder),
  scanLibrary: () => ipcRenderer.invoke(IPC_CHANNELS.scanLibrary),
  getLibrarySnapshot: () => ipcRenderer.invoke(IPC_CHANNELS.getLibrarySnapshot),
  getPlaylists: (): Promise<Playlist[]> => ipcRenderer.invoke(IPC_CHANNELS.getPlaylists),
  savePlaylists: (playlists: Playlist[]): Promise<void> =>
    ipcRenderer.invoke(IPC_CHANNELS.savePlaylists, playlists),
};

contextBridge.exposeInMainWorld('windowControls', windowControls);
contextBridge.exposeInMainWorld('appApi', appApi);
