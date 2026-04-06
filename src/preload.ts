import { contextBridge, ipcRenderer } from 'electron';

const windowControls = {
  minimize: (): void => ipcRenderer.send('window:minimize'),
  toggleMaximize: (): void => ipcRenderer.send('window:toggle-maximize'),
  close: (): void => ipcRenderer.send('window:close'),
};

contextBridge.exposeInMainWorld('windowControls', windowControls);
