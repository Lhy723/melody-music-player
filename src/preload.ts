import { contextBridge, ipcRenderer } from 'electron';
import { IPC_CHANNELS, ScanProgressPayload } from './shared/ipc';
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
  toggleDevTools: (): Promise<void> => ipcRenderer.invoke(IPC_CHANNELS.toggleDevTools),
  onScanProgress: (handler: (payload: ScanProgressPayload) => void): (() => void) => {
    const listener = (_event: unknown, payload: ScanProgressPayload): void => {
      handler(payload);
    };
    ipcRenderer.on(IPC_CHANNELS.scanProgress, listener);
    return (): void => {
      ipcRenderer.removeListener(IPC_CHANNELS.scanProgress, listener);
    };
  },
};

contextBridge.exposeInMainWorld('windowControls', windowControls);
contextBridge.exposeInMainWorld('appApi', appApi);
