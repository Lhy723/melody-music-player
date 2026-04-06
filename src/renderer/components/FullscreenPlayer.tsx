import React from 'react';
import { Repeat, Shuffle } from 'lucide-react';
import UseAnimations from 'react-useanimations';
import arrowDown from 'react-useanimations/lib/arrowDown';
import playPause from 'react-useanimations/lib/playPause';
import skipBack from 'react-useanimations/lib/skipBack';
import skipForward from 'react-useanimations/lib/skipForward';
import { RepeatMode, Track } from '../../shared/types';
import { formatDuration } from '../utils/format';

type FullscreenPlayerProps = {
  currentTrack: Track | null;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  repeatMode: RepeatMode;
  shuffle: boolean;
  phase: 'closed' | 'entering' | 'open' | 'exiting';
  onClose: () => void;
  onTogglePlay: () => void;
  onNextTrack: () => void;
  onPreviousTrack: () => void;
  onSeek: (timeSec: number) => void;
  onCycleRepeatMode: () => void;
  onToggleShuffle: () => void;
};

const placeholderArtwork =
  'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 800"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="%23bfc8d6"/><stop offset="100%" stop-color="%23e8edf5"/></linearGradient></defs><rect width="800" height="800" fill="url(%23g)"/></svg>';

export const FullscreenPlayer = ({
  currentTrack,
  isPlaying,
  currentTime,
  duration,
  repeatMode,
  shuffle,
  phase,
  onClose,
  onTogglePlay,
  onNextTrack,
  onPreviousTrack,
  onSeek,
  onCycleRepeatMode,
  onToggleShuffle,
}: FullscreenPlayerProps): React.JSX.Element => {
  const safeDuration = Math.max(duration, 1);
  const progressValue = Math.min(currentTime, safeDuration);
  const progressPercent = Math.max(0, Math.min(100, (progressValue / safeDuration) * 100));

  return (
    <div className="fullscreen-player-transition fixed inset-0 z-[220] bg-background/95 backdrop-blur-xl" data-phase={phase}>
      <div className="relative mx-auto flex h-full w-full max-w-6xl flex-col px-6 py-6 lg:px-10">
        <button
          className="no-drag absolute left-6 top-6 z-20 inline-flex h-11 w-11 items-center justify-center rounded-full bg-on-surface/12 text-on-surface transition-colors hover:bg-on-surface/18 lg:left-10"
          type="button"
          aria-label="Close fullscreen player"
          onClick={onClose}>
          <UseAnimations animation={arrowDown} size={22} strokeColor="currentColor" />
        </button>

        <div className="mx-auto grid h-full w-full max-w-5xl place-items-center gap-8 lg:grid-cols-[1fr_1fr]">
          <img
            src={currentTrack?.artworkDataUrl ?? placeholderArtwork}
            alt={currentTrack?.title ?? 'No track selected'}
            className="w-full max-w-xl rounded-3xl object-cover shadow-2xl"
          />

          <div className="w-full max-w-xl">
            <p className="text-sm uppercase tracking-[0.18em] text-on-surface-variant">Now Playing</p>
            <h2 className="mt-3 text-4xl font-black font-headline">{currentTrack?.title ?? 'No track selected'}</h2>
            <p className="mt-2 text-lg text-on-surface-variant">{currentTrack?.artist ?? 'Unknown Artist'}</p>

            <div className="mt-8 flex items-center gap-2 text-xs text-on-surface-variant">
              <span>{formatDuration(currentTime)}</span>
              <input
                className="no-thumb-slider no-thumb-slider--thick flex-1"
                style={{ ['--range-progress' as string]: `${progressPercent}%` }}
                type="range"
                min={0}
                max={safeDuration}
                step={0.1}
                value={progressValue}
                onChange={(event) => onSeek(Number(event.target.value))}
              />
              <span>{formatDuration(duration)}</span>
            </div>

            <div className="mt-8 flex items-center justify-between">
              <button
                className={`no-drag transition-colors ${shuffle ? 'text-primary' : 'text-on-surface-variant hover:text-on-surface'}`}
                type="button"
                onClick={onToggleShuffle}
                aria-label="Toggle shuffle">
                <Shuffle size={24} />
              </button>
              <button
                className="no-drag text-on-surface-variant transition-colors hover:text-on-surface"
                type="button"
                onClick={onPreviousTrack}
                aria-label="Previous track">
                <UseAnimations animation={skipBack} size={34} strokeColor="currentColor" />
              </button>
              <button
                className="no-drag inline-flex h-20 w-20 items-center justify-center rounded-full bg-on-surface text-background shadow-xl transition-transform hover:scale-105"
                type="button"
                onClick={onTogglePlay}
                aria-label={isPlaying ? 'Pause' : 'Play'}>
                <UseAnimations
                  key={isPlaying ? 'playing' : 'paused'}
                  animation={playPause}
                  size={34}
                  strokeColor="currentColor"
                  reverse={!isPlaying}
                  wrapperStyle={{ pointerEvents: 'none' }}
                />
              </button>
              <button
                className="no-drag text-on-surface-variant transition-colors hover:text-on-surface"
                type="button"
                onClick={onNextTrack}
                aria-label="Next track">
                <UseAnimations animation={skipForward} size={34} strokeColor="currentColor" />
              </button>
              <button
                className={`no-drag transition-colors ${
                  repeatMode !== 'off' ? 'text-primary' : 'text-on-surface-variant hover:text-on-surface'
                }`}
                type="button"
                onClick={onCycleRepeatMode}
                aria-label="Cycle repeat mode">
                <Repeat size={24} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
