import { AppApi } from '../../shared/ipc';
import { createEmptyLibrarySnapshot } from '../../shared/types';

const fallbackApi: AppApi = {
  pickMusicFolder: async () => null,
  scanLibrary: async () => createEmptyLibrarySnapshot(),
  getLibrarySnapshot: async () => createEmptyLibrarySnapshot(),
  getPlaylists: async () => [],
  savePlaylists: async () => undefined,
  toggleDevTools: async () => undefined,
  onScanProgress: () => () => undefined,
};

export const getAppApi = (): AppApi => {
  if (window.appApi) {
    return window.appApi;
  }

  return fallbackApi;
};
