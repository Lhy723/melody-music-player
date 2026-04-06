import React from 'react';
import {
  ListMusic,
  Maximize2,
  Pause,
  Play,
  Repeat,
  Shuffle,
  SkipBack,
  SkipForward,
  Volume2,
} from 'lucide-react';
import { RepeatMode, Track } from '../../shared/types';
import { formatDuration } from '../utils/format';

type BottomPlayerProps = {
  currentTrack: Track | null;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  volume: number;
  repeatMode: RepeatMode;
  shuffle: boolean;
  onTogglePlay: () => void;
  onNextTrack: () => void;
  onPreviousTrack: () => void;
  onSeek: (timeSec: number) => void;
  onSetVolume: (volume: number) => void;
  onCycleRepeatMode: () => void;
  onToggleShuffle: () => void;
  onOpenFullscreen: () => void;
};

const placeholderArtwork =
  'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="%23ced4df"/><stop offset="100%" stop-color="%23edf0f7"/></linearGradient></defs><rect width="400" height="400" fill="url(%23g)"/></svg>';

const controlClass = 'no-drag text-on-surface-variant transition-colors hover:text-on-surface';

const repeatLabel = (repeatMode: RepeatMode): string => {
  if (repeatMode === 'all') {
    return 'Repeat all';
  }
  if (repeatMode === 'one') {
    return 'Repeat one';
  }
  return 'Repeat off';
};

export const BottomPlayer = ({
  currentTrack,
  isPlaying,
  currentTime,
  duration,
  volume,
  repeatMode,
  shuffle,
  onTogglePlay,
  onNextTrack,
  onPreviousTrack,
  onSeek,
  onSetVolume,
  onCycleRepeatMode,
  onToggleShuffle,
  onOpenFullscreen,
}: BottomPlayerProps): React.JSX.Element => (
  <div className="no-drag absolute inset-x-6 bottom-6 z-40 rounded-full border border-on-surface/12 bg-surface/80 px-5 py-3 shadow-xl backdrop-blur-3xl">
    <div className="flex items-center gap-4">
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <img
          src={currentTrack?.artworkDataUrl ?? placeholderArtwork}
          alt={currentTrack?.title ?? 'No track selected'}
          className="h-11 w-11 rounded-lg object-cover shadow-sm"
        />
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold">{currentTrack?.title ?? 'Select a track'}</p>
          <p className="truncate text-xs text-on-surface-variant">{currentTrack?.artist ?? 'No artist'}</p>
        </div>
      </div>

      <div className="flex w-[360px] shrink-0 flex-col items-center gap-2">
        <div className="flex items-center gap-4">
          <button
            className={`${controlClass} ${shuffle ? 'text-primary' : ''}`}
            type="button"
            aria-label="Toggle shuffle"
            onClick={onToggleShuffle}>
            <Shuffle size={18} />
          </button>
          <button className={controlClass} type="button" aria-label="Previous track" onClick={onPreviousTrack}>
            <SkipBack size={20} />
          </button>
          <button
            className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-on-surface text-white transition-transform hover:scale-105"
            type="button"
            aria-label={isPlaying ? 'Pause' : 'Play'}
            onClick={onTogglePlay}>
            {isPlaying ? <Pause size={18} /> : <Play size={18} className="ml-0.5 fill-current" />}
          </button>
          <button className={controlClass} type="button" aria-label="Next track" onClick={onNextTrack}>
            <SkipForward size={20} />
          </button>
          <button
            className={`${controlClass} ${
              repeatMode !== 'off' ? 'text-primary' : ''
            }`}
            type="button"
            aria-label={repeatLabel(repeatMode)}
            onClick={onCycleRepeatMode}>
            <Repeat size={18} />
          </button>
        </div>
        <div className="mt-0.5 flex w-[280px] items-center justify-center gap-2 text-[11px] text-on-surface-variant">
          <span className="w-10 text-right">{formatDuration(currentTime)}</span>
          <input
            className="w-full accent-primary"
            type="range"
            min={0}
            max={Math.max(duration, 1)}
            step={0.1}
            value={Math.min(currentTime, Math.max(duration, 1))}
            onChange={(event) => onSeek(Number(event.target.value))}
          />
          <span className="w-10">{formatDuration(duration)}</span>
        </div>
      </div>

      <div className="flex flex-1 items-center justify-end gap-3">
        <ListMusic size={17} className="text-on-surface-variant" />
        <div className="flex items-center gap-2">
          <Volume2 size={17} className="text-on-surface-variant" />
          <input
            className="w-24 accent-primary"
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={volume}
            onChange={(event) => onSetVolume(Number(event.target.value))}
          />
        </div>
        <button
          className={controlClass}
          type="button"
          aria-label="Open fullscreen player"
          onClick={onOpenFullscreen}>
          <Maximize2 size={17} />
        </button>
      </div>
    </div>
  </div>
);
