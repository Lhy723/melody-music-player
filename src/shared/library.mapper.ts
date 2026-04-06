import { createHash } from 'crypto';
import path from 'path';
import { Album, Artist, LibrarySnapshot, Track } from './types';

export interface TrackMetadataInput {
  filePath: string;
  fileUrl: string;
  format: string;
  title?: string;
  artist?: string;
  album?: string;
  durationSec?: number;
  artworkDataUrl?: string;
  sourceMtimeMs?: number;
  sourceSizeBytes?: number;
}

const normalizeText = (value: string | undefined): string => (value ?? '').trim();

export const createTrackId = (filePath: string): string =>
  createHash('sha1').update(filePath.toLowerCase()).digest('hex');

export const mapMetadataToTrack = (input: TrackMetadataInput): Track => {
  const fileTitle = path.basename(input.filePath, path.extname(input.filePath));
  const title = normalizeText(input.title) || fileTitle;
  const artist = normalizeText(input.artist) || 'Unknown Artist';
  const album = normalizeText(input.album) || 'Unknown Album';

  return {
    id: createTrackId(input.filePath),
    title,
    artist,
    album,
    durationSec: Math.max(0, Math.round(input.durationSec ?? 0)),
    sourcePath: input.filePath,
    sourceUrl: input.fileUrl,
    format: input.format.toLowerCase(),
    artworkDataUrl: input.artworkDataUrl,
    sourceMtimeMs: input.sourceMtimeMs,
    sourceSizeBytes: input.sourceSizeBytes,
  };
};

export const buildLibrarySnapshot = (
  sourceFolder: string | null,
  tracks: Track[],
  scannedAt = new Date().toISOString()
): LibrarySnapshot => {
  const sortedTracks = [...tracks].sort((a, b) => a.title.localeCompare(b.title));

  const albumsByKey = new Map<string, Album>();
  const artistsByName = new Map<string, Artist>();

  for (const track of sortedTracks) {
    const artistName = track.artist || 'Unknown Artist';
    const albumName = track.album || 'Unknown Album';
    const albumKey = `${artistName}::${albumName}`;

    if (!artistsByName.has(artistName)) {
      artistsByName.set(artistName, {
        id: createHash('sha1').update(artistName).digest('hex'),
        name: artistName,
        trackIds: [],
      });
    }

    const artist = artistsByName.get(artistName);
    if (artist) {
      artist.trackIds.push(track.id);
    }

    if (!albumsByKey.has(albumKey)) {
      albumsByKey.set(albumKey, {
        id: createHash('sha1').update(albumKey).digest('hex'),
        name: albumName,
        artist: artistName,
        trackIds: [],
        artworkDataUrl: track.artworkDataUrl,
      });
    }

    const album = albumsByKey.get(albumKey);
    if (album) {
      album.trackIds.push(track.id);
      if (!album.artworkDataUrl && track.artworkDataUrl) {
        album.artworkDataUrl = track.artworkDataUrl;
      }
    }
  }

  const artists = [...artistsByName.values()].sort((a, b) => a.name.localeCompare(b.name));
  const albums = [...albumsByKey.values()].sort((a, b) => a.name.localeCompare(b.name));

  return {
    sourceFolder,
    scannedAt,
    tracks: sortedTracks,
    albums,
    artists,
  };
};
