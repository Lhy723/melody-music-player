import { LibrarySnapshot, Playlist } from './types';

export const IPC_CHANNELS = {
  pickMusicFolder: 'app:pick-music-folder',
  scanLibrary: 'app:scan-library',
  getLibrarySnapshot: 'app:get-library-snapshot',
  getPlaylists: 'app:get-playlists',
  savePlaylists: 'app:save-playlists',
} as const;

export interface AppApi {
  pickMusicFolder: () => Promise<string | null>;
  scanLibrary: () => Promise<LibrarySnapshot>;
  getLibrarySnapshot: () => Promise<LibrarySnapshot>;
  getPlaylists: () => Promise<Playlist[]>;
  savePlaylists: (playlists: Playlist[]) => Promise<void>;
}
