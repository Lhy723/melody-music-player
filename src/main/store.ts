import { app } from 'electron';
import fs from 'fs/promises';
import path from 'path';
import { sanitizePlaylists } from '../shared/playlist.service';
import { AppStore, createDefaultStore } from '../shared/types';

const STORE_FILE_NAME = 'melody-store.json';

let storeCache: AppStore | null = null;

const getStoreFilePath = (): string => path.join(app.getPath('userData'), STORE_FILE_NAME);

const normalizeStore = (input: Partial<AppStore> | null | undefined): AppStore => {
  const base = createDefaultStore();

  if (!input) {
    return base;
  }

  return {
    settings: {
      musicFolderPath: input.settings?.musicFolderPath ?? base.settings.musicFolderPath,
    },
    library: {
      sourceFolder: input.library?.sourceFolder ?? base.library.sourceFolder,
      scannedAt: input.library?.scannedAt ?? base.library.scannedAt,
      tracks: input.library?.tracks ?? base.library.tracks,
      albums: input.library?.albums ?? base.library.albums,
      artists: input.library?.artists ?? base.library.artists,
    },
    playlists: sanitizePlaylists(input.playlists ?? base.playlists),
  };
};

export const readStore = async (): Promise<AppStore> => {
  if (storeCache) {
    return storeCache;
  }

  const filePath = getStoreFilePath();

  try {
    const raw = await fs.readFile(filePath, 'utf-8');
    const parsed = JSON.parse(raw) as Partial<AppStore>;
    storeCache = normalizeStore(parsed);
  } catch {
    storeCache = createDefaultStore();
    await writeStore(storeCache);
  }

  return storeCache;
};

export const writeStore = async (store: AppStore): Promise<void> => {
  const normalized = normalizeStore(store);
  storeCache = normalized;
  await fs.writeFile(getStoreFilePath(), JSON.stringify(normalized, null, 2), 'utf-8');
};
