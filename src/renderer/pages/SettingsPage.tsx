import React from 'react';
import { Bug } from 'lucide-react';
import UseAnimations from 'react-useanimations';
import copy from 'react-useanimations/lib/copy';
import folder from 'react-useanimations/lib/folder';
import loading2 from 'react-useanimations/lib/loading2';
import settings from 'react-useanimations/lib/settings';
import { PageContainer } from '../components/PageContainer';
import { ThemeMode } from '../theme/useThemeMode';

type SettingsPageProps = {
  musicFolderPath: string | null;
  trackCount: number;
  albumCount: number;
  artistCount: number;
  isWorking: boolean;
  isPickingFolder: boolean;
  isScanningLibrary: boolean;
  scanProcessed: number;
  scanTotal: number;
  scanCurrentFileName: string | null;
  statusMessage: string | null;
  lastScannedAt: string | null;
  volume: number;
  themeMode: ThemeMode;
  developerOptionsEnabled: boolean;
  debugSnapshot: string;
  onPickMusicFolder: () => Promise<void>;
  onScanLibrary: () => Promise<void>;
  onSetVolume: (volume: number) => void;
  onThemeModeChange: (themeMode: ThemeMode) => void;
  onDeveloperOptionsEnabledChange: (enabled: boolean) => void;
  onCopyDebugSnapshot: () => Promise<void>;
  onToggleDevTools: () => Promise<void>;
};

export const SettingsPage = ({
  musicFolderPath,
  trackCount,
  albumCount,
  artistCount,
  isWorking,
  isPickingFolder,
  isScanningLibrary,
  scanProcessed,
  scanTotal,
  scanCurrentFileName,
  statusMessage,
  lastScannedAt,
  volume,
  themeMode,
  developerOptionsEnabled,
  debugSnapshot,
  onPickMusicFolder,
  onScanLibrary,
  onSetVolume,
  onThemeModeChange,
  onDeveloperOptionsEnabledChange,
  onCopyDebugSnapshot,
  onToggleDevTools,
}: SettingsPageProps): React.JSX.Element => (
  <PageContainer>
    <div className="grid gap-6 xl:grid-cols-2">
      <section className="space-y-4 rounded-2xl border border-on-surface/12 bg-surface/75 p-5 backdrop-blur-xl">
        <h2 className="text-xl font-bold font-headline">Music Library</h2>
        <p className="text-sm text-on-surface-variant break-all">
          {musicFolderPath ? musicFolderPath : 'No folder selected yet'}
        </p>
        {lastScannedAt ? (
          <p className="text-xs text-on-surface-variant">Last scanned: {lastScannedAt}</p>
        ) : (
          <p className="text-xs text-on-surface-variant">Library has not been scanned yet.</p>
        )}
        {statusMessage ? <p className="text-xs text-primary">{statusMessage}</p> : null}
        {isScanningLibrary ? (
          <div className="space-y-2 rounded-xl bg-on-surface/8 p-3">
            <div className="h-2 w-full overflow-hidden rounded-full bg-on-surface/12">
              <div
                className="h-full rounded-full bg-primary transition-all duration-200"
                style={{
                  width:
                    scanTotal > 0 ? `${Math.max(6, Math.min(100, (scanProcessed / scanTotal) * 100))}%` : '18%',
                }}
              />
            </div>
            <div className="flex items-center justify-between text-xs text-on-surface-variant">
              <span>
                {scanTotal > 0 ? `${scanProcessed}/${scanTotal}` : 'Preparing scan...'}
              </span>
              <span className="max-w-[70%] truncate text-right">
                {scanCurrentFileName ?? 'Reading folders...'}
              </span>
            </div>
          </div>
        ) : null}
        <div className="flex flex-wrap gap-2">
          <button
            className="no-drag inline-flex items-center gap-2 rounded-xl bg-on-surface px-4 py-2 text-sm font-medium text-background transition-colors hover:bg-on-surface/90"
            type="button"
            disabled={isWorking || isScanningLibrary}
            onClick={() => void onPickMusicFolder()}>
            <UseAnimations animation={folder} size={16} strokeColor="currentColor" />
            {isPickingFolder ? 'Choosing...' : 'Choose Folder'}
          </button>
          <button
            className="no-drag inline-flex items-center gap-2 rounded-xl bg-on-surface/10 px-4 py-2 text-sm font-medium text-on-surface transition-colors hover:bg-on-surface/15"
            type="button"
            disabled={isWorking || isPickingFolder || !musicFolderPath}
            onClick={() => void onScanLibrary()}>
            <UseAnimations
              animation={loading2}
              size={16}
              strokeColor="currentColor"
              loop={isScanningLibrary}
              autoplay={isScanningLibrary}
            />
            {isScanningLibrary ? 'Scanning...' : 'Rescan Library'}
          </button>
        </div>
        <div className="grid grid-cols-3 gap-3 pt-2">
          <div className="rounded-xl bg-on-surface/8 p-3 text-center">
            <p className="text-lg font-bold">{trackCount}</p>
            <p className="text-xs text-on-surface-variant">Tracks</p>
          </div>
          <div className="rounded-xl bg-on-surface/8 p-3 text-center">
            <p className="text-lg font-bold">{albumCount}</p>
            <p className="text-xs text-on-surface-variant">Albums</p>
          </div>
          <div className="rounded-xl bg-on-surface/8 p-3 text-center">
            <p className="text-lg font-bold">{artistCount}</p>
            <p className="text-xs text-on-surface-variant">Artists</p>
          </div>
        </div>
      </section>

      <section className="space-y-4 rounded-2xl border border-on-surface/12 bg-surface/75 p-5 backdrop-blur-xl">
        <h2 className="text-xl font-bold font-headline">Playback</h2>
        <div className="rounded-xl bg-on-surface/8 p-4">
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
        <div className="rounded-xl bg-on-surface/8 p-4">
          <p className="mb-3 text-sm font-medium text-on-surface">Theme Mode</p>
          <div className="flex flex-wrap gap-2">
            {(['system', 'light', 'dark'] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => onThemeModeChange(mode)}
                className={`no-drag rounded-lg px-3 py-1.5 text-sm transition-colors ${
                  themeMode === mode
                    ? 'bg-primary text-white'
                    : 'bg-on-surface/10 text-on-surface hover:bg-on-surface/15'
                }`}>
                {mode === 'system' ? 'System' : mode === 'light' ? 'Light' : 'Dark'}
              </button>
            ))}
          </div>
        </div>
        <p className="text-sm text-on-surface-variant">
          This v1 uses local file playback only and manual library refresh.
        </p>

        <div className="rounded-xl border border-on-surface/12 bg-on-surface/6 p-4">
          <div className="mb-3 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Bug size={16} className="text-on-surface-variant" />
              <p className="text-sm font-medium text-on-surface">Developer Options</p>
            </div>
            <button
              type="button"
              onClick={() => onDeveloperOptionsEnabledChange(!developerOptionsEnabled)}
              className={`no-drag inline-flex items-center rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
                developerOptionsEnabled
                  ? 'bg-primary text-white'
                  : 'bg-on-surface/12 text-on-surface hover:bg-on-surface/18'
              }`}>
              {developerOptionsEnabled ? 'Enabled' : 'Disabled'}
            </button>
          </div>

          {developerOptionsEnabled ? (
            <div className="space-y-3">
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => void onCopyDebugSnapshot()}
                  className="no-drag inline-flex items-center gap-2 rounded-lg bg-on-surface px-3 py-2 text-xs font-medium text-background transition-colors hover:bg-on-surface/90">
                  <UseAnimations animation={copy} size={14} strokeColor="currentColor" />
                  Copy Debug Snapshot
                </button>
                <button
                  type="button"
                  onClick={() => void onToggleDevTools()}
                  className="no-drag inline-flex items-center gap-2 rounded-lg bg-on-surface/12 px-3 py-2 text-xs font-medium text-on-surface transition-colors hover:bg-on-surface/18">
                  <UseAnimations animation={settings} size={14} strokeColor="currentColor" />
                  Toggle DevTools
                </button>
              </div>
              <pre className="max-h-56 overflow-auto rounded-lg bg-black/80 p-3 text-[11px] leading-5 text-slate-100 custom-scrollbar">
                {debugSnapshot}
              </pre>
            </div>
          ) : (
            <p className="text-xs text-on-surface-variant">Enable to view runtime diagnostics and debugging tools.</p>
          )}
        </div>
      </section>
    </div>
  </PageContainer>
);
