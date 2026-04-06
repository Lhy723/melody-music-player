import { LibrarySnapshot, Playlist } from './types';

export interface ScanProgressPayload {
  stage: 'discovering' | 'parsing' | 'completed' | 'failed';
  processed: number;
  total: number;
  currentFile: string | null;
  currentFileName: string | null;
  message: string;
}

export const IPC_CHANNELS = {
  pickMusicFolder: 'app:pick-music-folder',
  scanLibrary: 'app:scan-library',
  getLibrarySnapshot: 'app:get-library-snapshot',
  getPlaylists: 'app:get-playlists',
  savePlaylists: 'app:save-playlists',
  toggleDevTools: 'app:toggle-devtools',
  scanProgress: 'app:scan-progress',
} as const;

export interface AppApi {
  pickMusicFolder: () => Promise<string | null>;
  scanLibrary: () => Promise<LibrarySnapshot>;
  getLibrarySnapshot: () => Promise<LibrarySnapshot>;
  getPlaylists: () => Promise<Playlist[]>;
  savePlaylists: (playlists: Playlist[]) => Promise<void>;
  toggleDevTools: () => Promise<void>;
  onScanProgress: (handler: (payload: ScanProgressPayload) => void) => () => void;
}
