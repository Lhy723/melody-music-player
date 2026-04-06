export type RepeatMode = 'off' | 'one' | 'all';

export interface Track {
  id: string;
  title: string;
  artist: string;
  album: string;
  durationSec: number;
  sourcePath: string;
  sourceUrl: string;
  format: string;
  artworkDataUrl?: string;
  sourceMtimeMs?: number;
  sourceSizeBytes?: number;
}

export interface Album {
  id: string;
  name: string;
  artist: string;
  trackIds: string[];
  artworkDataUrl?: string;
}

export interface Artist {
  id: string;
  name: string;
  trackIds: string[];
}

export interface LibrarySnapshot {
  sourceFolder: string | null;
  scannedAt: string | null;
  tracks: Track[];
  albums: Album[];
  artists: Artist[];
}

export interface Playlist {
  id: string;
  name: string;
  trackIds: string[];
  createdAt: string;
  updatedAt: string;
}

export interface AppSettings {
  musicFolderPath: string | null;
}

export interface AppStore {
  settings: AppSettings;
  library: LibrarySnapshot;
  playlists: Playlist[];
}

export interface PlayerState {
  queueTrackIds: string[];
  currentTrackId: string | null;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  volume: number;
  repeatMode: RepeatMode;
  shuffle: boolean;
}

export const createEmptyLibrarySnapshot = (): LibrarySnapshot => ({
  sourceFolder: null,
  scannedAt: null,
  tracks: [],
  albums: [],
  artists: [],
});

export const createDefaultStore = (): AppStore => ({
  settings: {
    musicFolderPath: null,
  },
  library: createEmptyLibrarySnapshot(),
  playlists: [],
});
