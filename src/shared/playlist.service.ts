import { Playlist } from './types';

const createPlaylistId = (): string =>
  `playlist-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

const nowIso = (): string => new Date().toISOString();

const normalizePlaylistName = (name: string): string => {
  const trimmed = name.trim();
  return trimmed.length > 0 ? trimmed : 'New Playlist';
};

export const createPlaylist = (name: string): Playlist => {
  const timestamp = nowIso();
  return {
    id: createPlaylistId(),
    name: normalizePlaylistName(name),
    trackIds: [],
    createdAt: timestamp,
    updatedAt: timestamp,
  };
};

export const renamePlaylist = (
  playlists: Playlist[],
  playlistId: string,
  nextName: string
): Playlist[] =>
  playlists.map((playlist) =>
    playlist.id === playlistId
      ? {
          ...playlist,
          name: normalizePlaylistName(nextName),
          updatedAt: nowIso(),
        }
      : playlist
  );

export const deletePlaylist = (playlists: Playlist[], playlistId: string): Playlist[] =>
  playlists.filter((playlist) => playlist.id !== playlistId);

export const addTrackToPlaylist = (
  playlists: Playlist[],
  playlistId: string,
  trackId: string
): Playlist[] =>
  playlists.map((playlist) => {
    if (playlist.id !== playlistId) {
      return playlist;
    }

    if (playlist.trackIds.includes(trackId)) {
      return playlist;
    }

    return {
      ...playlist,
      trackIds: [...playlist.trackIds, trackId],
      updatedAt: nowIso(),
    };
  });

export const removeTrackFromPlaylist = (
  playlists: Playlist[],
  playlistId: string,
  trackId: string
): Playlist[] =>
  playlists.map((playlist) => {
    if (playlist.id !== playlistId) {
      return playlist;
    }

    return {
      ...playlist,
      trackIds: playlist.trackIds.filter((id) => id !== trackId),
      updatedAt: nowIso(),
    };
  });

export const sanitizePlaylists = (playlists: Playlist[]): Playlist[] =>
  playlists.map((playlist) => ({
    ...playlist,
    name: normalizePlaylistName(playlist.name),
    trackIds: [...new Set(playlist.trackIds)],
    createdAt: playlist.createdAt || nowIso(),
    updatedAt: playlist.updatedAt || nowIso(),
  }));
