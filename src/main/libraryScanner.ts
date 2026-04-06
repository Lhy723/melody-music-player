import fs from 'fs/promises';
import path from 'path';
import { pathToFileURL } from 'url';
import { parseFile } from 'music-metadata';
import { buildLibrarySnapshot, mapMetadataToTrack } from '../shared/library.mapper';
import { LibrarySnapshot, Track } from '../shared/types';

const SUPPORTED_AUDIO_EXTENSIONS = new Set(['.mp3', '.flac', '.wav', '.m4a', '.aac', '.ogg']);

const toArtworkDataUrl = (format: string | undefined, data: Uint8Array | undefined): string | undefined => {
  if (!data || data.length === 0) {
    return undefined;
  }

  const cleanFormat = (format ?? 'jpeg').toLowerCase();
  const mimeType = cleanFormat.includes('/') ? cleanFormat : `image/${cleanFormat}`;
  const base64 = Buffer.from(data).toString('base64');
  return `data:${mimeType};base64,${base64}`;
};

const listAudioFiles = async (directory: string): Promise<string[]> => {
  const entries = await fs.readdir(directory, { withFileTypes: true });
  const files: string[] = [];

  for (const entry of entries) {
    const fullPath = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      try {
        files.push(...(await listAudioFiles(fullPath)));
      } catch {
        // Skip unreadable folders and continue scanning.
      }
      continue;
    }

    if (!entry.isFile()) {
      continue;
    }

    const ext = path.extname(entry.name).toLowerCase();
    if (SUPPORTED_AUDIO_EXTENSIONS.has(ext)) {
      files.push(fullPath);
    }
  }

  return files;
};

const parseTrack = async (filePath: string): Promise<Track> => {
  const ext = path.extname(filePath).replace('.', '').toLowerCase();
  const fileUrl = pathToFileURL(filePath).toString();

  try {
    const metadata = await parseFile(filePath, { duration: true, skipCovers: false });
    const artwork = metadata.common.picture?.[0];

    return mapMetadataToTrack({
      filePath,
      fileUrl,
      format: ext,
      title: metadata.common.title,
      artist: metadata.common.artist ?? metadata.common.artists?.join(', '),
      album: metadata.common.album,
      durationSec: metadata.format.duration,
      artworkDataUrl: toArtworkDataUrl(artwork?.format, artwork?.data),
    });
  } catch {
    return mapMetadataToTrack({
      filePath,
      fileUrl,
      format: ext,
    });
  }
};

export const scanMusicLibrary = async (sourceFolder: string): Promise<LibrarySnapshot> => {
  const files = await listAudioFiles(sourceFolder);
  const tracks: Track[] = [];

  for (const filePath of files) {
    tracks.push(await parseTrack(filePath));
  }

  return buildLibrarySnapshot(sourceFolder, tracks);
};
