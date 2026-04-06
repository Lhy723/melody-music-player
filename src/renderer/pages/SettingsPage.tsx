import React from 'react';
import { FolderOpen, RefreshCw } from 'lucide-react';
import { PageContainer } from '../components/PageContainer';

type SettingsPageProps = {
  musicFolderPath: string | null;
  trackCount: number;
  albumCount: number;
  artistCount: number;
  isWorking: boolean;
  volume: number;
  onPickMusicFolder: () => Promise<void>;
  onScanLibrary: () => Promise<void>;
  onSetVolume: (volume: number) => void;
};

export const SettingsPage = ({
  musicFolderPath,
  trackCount,
  albumCount,
  artistCount,
  isWorking,
  volume,
  onPickMusicFolder,
  onScanLibrary,
  onSetVolume,
}: SettingsPageProps): React.JSX.Element => (
  <PageContainer>
    <div className="grid gap-6 xl:grid-cols-2">
      <section className="space-y-4 rounded-2xl border border-black/10 bg-white/72 p-5 backdrop-blur-xl">
        <h2 className="text-xl font-bold font-headline">Music Library</h2>
        <p className="text-sm text-on-surface-variant break-all">
          {musicFolderPath ? musicFolderPath : 'No folder selected yet'}
        </p>
        <div className="flex flex-wrap gap-2">
          <button
            className="no-drag inline-flex items-center gap-2 rounded-xl bg-on-surface px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-black"
            type="button"
            disabled={isWorking}
            onClick={() => void onPickMusicFolder()}>
            <FolderOpen size={16} />
            Choose Folder
          </button>
          <button
            className="no-drag inline-flex items-center gap-2 rounded-xl bg-black/10 px-4 py-2 text-sm font-medium text-on-surface transition-colors hover:bg-black/15"
            type="button"
            disabled={isWorking || !musicFolderPath}
            onClick={() => void onScanLibrary()}>
            <RefreshCw size={16} />
            Rescan Library
          </button>
        </div>
        <div className="grid grid-cols-3 gap-3 pt-2">
          <div className="rounded-xl bg-black/5 p-3 text-center">
            <p className="text-lg font-bold">{trackCount}</p>
            <p className="text-xs text-on-surface-variant">Tracks</p>
          </div>
          <div className="rounded-xl bg-black/5 p-3 text-center">
            <p className="text-lg font-bold">{albumCount}</p>
            <p className="text-xs text-on-surface-variant">Albums</p>
          </div>
          <div className="rounded-xl bg-black/5 p-3 text-center">
            <p className="text-lg font-bold">{artistCount}</p>
            <p className="text-xs text-on-surface-variant">Artists</p>
          </div>
        </div>
      </section>

      <section className="space-y-4 rounded-2xl border border-black/10 bg-white/72 p-5 backdrop-blur-xl">
        <h2 className="text-xl font-bold font-headline">Playback</h2>
        <div className="rounded-xl bg-black/5 p-4">
          <div className="mb-3 flex items-center justify-between">
            <p className="text-sm font-medium text-on-surface">Default Volume</p>
            <p className="text-sm text-on-surface-variant">{Math.round(volume * 100)}%</p>
          </div>
          <input
            className="no-drag w-full accent-primary"
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={volume}
            onChange={(event) => onSetVolume(Number(event.target.value))}
          />
        </div>
        <p className="text-sm text-on-surface-variant">
          This v1 uses local file playback only and manual library refresh.
        </p>
      </section>
    </div>
  </PageContainer>
);
