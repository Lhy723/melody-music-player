import fs from 'fs/promises';
import path from 'path';
import { parseFile } from 'music-metadata';
import { buildLibrarySnapshot, mapMetadataToTrack } from '../shared/library.mapper';
import { createTrackSourceUrl } from '../shared/media';
import { ScanProgressPayload } from '../shared/ipc';
import { LibrarySnapshot, Track } from '../shared/types';

const SUPPORTED_AUDIO_EXTENSIONS = new Set(['.mp3', '.flac', '.wav', '.m4a', '.aac', '.ogg']);
const PARSE_TIMEOUT_MS = 3000;
const MAX_PARSE_CONCURRENCY = 6;

type ScanProgressReporter = (payload: ScanProgressPayload) => void;
type ScanTrackResult = {
  track: Track | null;
  reused: boolean;
  parseFailed: boolean;
  skipped: boolean;
};

const withTimeout = async <T>(promise: Promise<T>, timeoutMs: number): Promise<T> => {
  let timeoutHandle: NodeJS.Timeout | null = null;
  const timeoutPromise = new Promise<never>((_, reject) => {
    timeoutHandle = setTimeout(() => {
      reject(new Error('Parse timeout'));
    }, timeoutMs);
  });

  try {
    return await Promise.race([promise, timeoutPromise]);
  } finally {
    if (timeoutHandle) {
      clearTimeout(timeoutHandle);
    }
  }
};

const toArtworkDataUrl = (format: string | undefined, data: Uint8Array | undefined): string | undefined => {
  if (!data || data.length === 0) {
    return undefined;
  }

  const cleanFormat = (format ?? 'jpeg').toLowerCase();
  const mimeType = cleanFormat.includes('/') ? cleanFormat : `image/${cleanFormat}`;
  const base64 = Buffer.from(data).toString('base64');
  return `data:${mimeType};base64,${base64}`;
};

const normalizePathKey = (filePath: string): string => filePath.toLowerCase();

const listAudioFiles = async (
  directory: string,
  visitedDirectories: Set<string>
): Promise<string[]> => {
  const normalizedPath = await fs.realpath(directory).catch(() => directory);
  const dedupeKey = normalizedPath.toLowerCase();
  if (visitedDirectories.has(dedupeKey)) {
    return [];
  }
  visitedDirectories.add(dedupeKey);

  const entries = await fs.readdir(directory, { withFileTypes: true });
  const files: string[] = [];

  for (const entry of entries) {
    const fullPath = path.join(directory, entry.name);

    if (entry.isSymbolicLink()) {
      continue;
    }

    if (entry.isDirectory()) {
      try {
        files.push(...(await listAudioFiles(fullPath, visitedDirectories)));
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

const isSameFileVersion = (track: Track, mtimeMs: number, sizeBytes: number): boolean =>
  track.sourceMtimeMs === mtimeMs && track.sourceSizeBytes === sizeBytes;

const parseTrack = async (filePath: string, previousTrack?: Track): Promise<ScanTrackResult> => {
  const fileUrl = createTrackSourceUrl(filePath);
  const ext = path.extname(filePath).replace('.', '').toLowerCase();

  let fileStat: Awaited<ReturnType<typeof fs.stat>>;
  try {
    fileStat = await fs.stat(filePath);
  } catch {
    return {
      track: null,
      reused: false,
      parseFailed: false,
      skipped: true,
    };
  }

  const sourceMtimeMs = Math.round(fileStat.mtimeMs);
  const sourceSizeBytes = fileStat.size;

  if (
    previousTrack &&
    previousTrack.durationSec > 0 &&
    isSameFileVersion(previousTrack, sourceMtimeMs, sourceSizeBytes)
  ) {
    return {
      track: {
        ...previousTrack,
        sourcePath: filePath,
        sourceUrl: fileUrl,
        sourceMtimeMs,
        sourceSizeBytes,
      },
      reused: true,
      parseFailed: false,
      skipped: false,
    };
  }

  try {
    const metadata = await withTimeout(parseFile(filePath, { duration: true, skipCovers: false }), PARSE_TIMEOUT_MS);
    const artwork = metadata.common.picture?.[0];
    const durationSec = metadata.format.duration;
    if (!Number.isFinite(durationSec) || durationSec <= 0) {
      return {
        track: null,
        reused: false,
        parseFailed: true,
        skipped: false,
      };
    }

    return {
      track: mapMetadataToTrack({
        filePath,
        fileUrl,
        format: ext,
        title: metadata.common.title,
        artist: metadata.common.artist ?? metadata.common.artists?.join(', '),
        album: metadata.common.album,
        durationSec,
        artworkDataUrl: toArtworkDataUrl(artwork?.format, artwork?.data),
        sourceMtimeMs,
        sourceSizeBytes,
      }),
      reused: false,
      parseFailed: false,
      skipped: false,
    };
  } catch {
    return {
      track: null,
      reused: false,
      parseFailed: true,
      skipped: false,
    };
  }
};

export const scanMusicLibrary = async (
  sourceFolder: string,
  onProgress?: ScanProgressReporter,
  previousTracks: Track[] = []
): Promise<LibrarySnapshot> => {
  onProgress?.({
    stage: 'discovering',
    processed: 0,
    total: 0,
    currentFile: null,
    currentFileName: null,
    message: 'Discovering audio files...',
  });

  const files = await listAudioFiles(sourceFolder, new Set<string>());
  files.sort((left, right) => left.localeCompare(right));

  const previousTracksByPath = new Map<string, Track>();
  for (const track of previousTracks) {
    if (!track.sourcePath) {
      continue;
    }
    previousTracksByPath.set(normalizePathKey(track.sourcePath), track);
  }

  const resolvedTracks: Array<Track | null> = new Array(files.length).fill(null);
  let processed = 0;
  let reusedCount = 0;
  let parseFailedCount = 0;
  let skippedCount = 0;
  let cursor = 0;

  const workerCount = Math.min(MAX_PARSE_CONCURRENCY, Math.max(1, files.length));
  const workers = Array.from({ length: workerCount }, async () => {
    while (cursor < files.length) {
      const index = cursor;
      cursor += 1;
      if (index >= files.length) {
        break;
      }

      const filePath = files[index];
      const previousTrack = previousTracksByPath.get(normalizePathKey(filePath));
      const result = await parseTrack(filePath, previousTrack);

      if (result.track) {
        resolvedTracks[index] = result.track;
      }
      if (result.reused) {
        reusedCount += 1;
      }
      if (result.parseFailed) {
        parseFailedCount += 1;
      }
      if (result.skipped) {
        skippedCount += 1;
      }

      processed += 1;
      const parsedCount = Math.max(0, processed - reusedCount - parseFailedCount - skippedCount);
      const summaryParts = [`parsed ${parsedCount}`, `reused ${reusedCount}`];
      if (parseFailedCount > 0) {
        summaryParts.push(`failed ${parseFailedCount}`);
      }
      if (skippedCount > 0) {
        summaryParts.push(`skipped ${skippedCount}`);
      }

      onProgress?.({
        stage: 'parsing',
        processed,
        total: files.length,
        currentFile: filePath,
        currentFileName: path.basename(filePath),
        message: `Scanning ${processed}/${files.length} (${summaryParts.join(' · ')})`,
      });
    }
  });

  await Promise.all(workers);
  const tracks = resolvedTracks.filter((track): track is Track => Boolean(track));
  const parsedCount = Math.max(0, tracks.length - reusedCount);
  const snapshot = buildLibrarySnapshot(sourceFolder, tracks);

  onProgress?.({
    stage: 'completed',
    processed: files.length,
    total: files.length,
    currentFile: null,
    currentFileName: null,
    message: `Scan completed: ${tracks.length}/${files.length} tracks (parsed ${parsedCount}, reused ${reusedCount}, failed ${parseFailedCount}, skipped ${skippedCount}).`,
  });

  return snapshot;
};
