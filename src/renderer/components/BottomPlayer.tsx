import React from 'react';
import {
  ListMusic,
  Repeat,
  Shuffle,
} from 'lucide-react';
import UseAnimations from 'react-useanimations';
import maximizeMinimize from 'react-useanimations/lib/maximizeMinimize';
import skipBack from 'react-useanimations/lib/skipBack';
import skipForward from 'react-useanimations/lib/skipForward';
import volumeIcon from 'react-useanimations/lib/volume';
import { RepeatMode, Track } from '../../shared/types';
import { formatDuration } from '../utils/format';
import { PlayPauseGlyph } from './PlayPauseGlyph';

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
  onToggleMute: () => void;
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
  onToggleMute,
  onCycleRepeatMode,
  onToggleShuffle,
  onOpenFullscreen,
}: BottomPlayerProps): React.JSX.Element => {
  const safeDuration = Math.max(duration, 1);
  const progressValue = Math.min(currentTime, safeDuration);
  const progressPercent = Math.max(0, Math.min(100, (progressValue / safeDuration) * 100));
  const volumePercent = Math.max(0, Math.min(100, volume * 100));

  return (
    <div className="liquid-glass-bar no-drag w-full rounded-[20px] px-4 py-2.5">
      <div className="flex items-center gap-3">
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <button
          className="bottom-cover-button group no-drag relative isolate h-10 w-10 shrink-0 overflow-hidden rounded-xl shadow-sm outline-none transition-all duration-300 ease-out hover:shadow-md focus-visible:ring-2 focus-visible:ring-primary/70"
          type="button"
          aria-label="Open fullscreen player"
          onClick={onOpenFullscreen}>
          <img
            src={currentTrack?.artworkDataUrl ?? placeholderArtwork}
            alt={currentTrack?.title ?? 'No track selected'}
            className="h-full w-full object-cover transition-transform duration-500 ease-out"
          />
          <span className="bottom-cover-overlay pointer-events-none absolute inset-0 flex items-center justify-center rounded-xl text-white">
            <span className="bottom-cover-overlay-icon inline-flex items-center justify-center">
              <UseAnimations animation={maximizeMinimize} size={24} strokeColor="currentColor" />
            </span>
          </span>
        </button>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold">{currentTrack?.title ?? 'Select a track'}</p>
          <p className="truncate text-xs text-on-surface-variant">{currentTrack?.artist ?? 'No artist'}</p>
        </div>
      </div>

      <div className="flex w-[360px] shrink-0 flex-col items-center gap-1.5">
        <div className="flex items-center gap-3">
          <button
            className={`${controlClass} ${shuffle ? 'text-primary' : ''}`}
            type="button"
            aria-label="Toggle shuffle"
            onClick={onToggleShuffle}>
            <Shuffle size={18} />
          </button>
          <button className={controlClass} type="button" aria-label="Previous track" onClick={onPreviousTrack}>
            <UseAnimations animation={skipBack} size={20} strokeColor="currentColor" />
          </button>
          <PlayPauseGlyph
            isPlaying={isPlaying}
            size={18}
            ariaLabel={isPlaying ? 'Pause' : 'Play'}
            buttonClassName="inline-flex h-9 w-9 items-center justify-center rounded-full bg-on-surface text-background"
            onToggle={onTogglePlay}
          />
          <button className={controlClass} type="button" aria-label="Next track" onClick={onNextTrack}>
            <UseAnimations animation={skipForward} size={20} strokeColor="currentColor" />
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
        <div className="flex w-[310px] items-center justify-center gap-2 text-[10px] text-on-surface-variant">
          <span className="w-10 text-right">{formatDuration(currentTime)}</span>
          <input
            className="no-thumb-slider no-thumb-slider--thick w-full"
            style={{ ['--range-progress' as string]: `${progressPercent}%` }}
            type="range"
            min={0}
            max={safeDuration}
            step={0.1}
            value={progressValue}
            onChange={(event) => onSeek(Number(event.target.value))}
          />
          <span className="w-10">{formatDuration(duration)}</span>
        </div>
      </div>

      <div className="flex flex-1 items-center justify-end gap-2.5">
        <ListMusic size={17} className="text-on-surface-variant" />
        <div className="flex items-center gap-2">
          <button
            className={`${controlClass} inline-flex`}
            type="button"
            aria-label={volume <= 0.001 ? 'Unmute' : 'Mute'}
            onClick={onToggleMute}>
            <UseAnimations animation={volumeIcon} size={17} strokeColor="currentColor" reverse={volume <= 0.001} />
          </button>
          <input
            className="no-thumb-slider w-20"
            style={{ ['--range-progress' as string]: `${volumePercent}%` }}
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={volume}
            onChange={(event) => onSetVolume(Number(event.target.value))}
          />
        </div>
      </div>
    </div>
    </div>
  );
};
