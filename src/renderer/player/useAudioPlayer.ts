import { useEffect, useMemo, useReducer, useRef, useState } from 'react';
import { RepeatMode, Track } from '../../shared/types';
import { initialPlayerState, playerReducer } from './playerReducer';

type TrackMap = Map<string, Track>;

export interface AudioPlayerController {
  currentTrack: Track | null;
  queueTracks: Track[];
  state: typeof initialPlayerState;
  playbackError: string | null;
  isMuted: boolean;
  playTrack: (trackId: string, queueTrackIds?: string[]) => void;
  togglePlay: () => void;
  nextTrack: () => void;
  previousTrack: () => void;
  setCurrentTime: (timeSec: number) => void;
  setVolume: (volume: number) => void;
  toggleMute: () => void;
  cycleRepeatMode: () => void;
  toggleShuffle: () => void;
}

const repeatOrder: RepeatMode[] = ['off', 'all', 'one'];
const PLAYER_VOLUME_STORAGE_KEY = 'melody.player.volume';
const mediaErrorCodeMap: Record<number, string> = {
  1: 'aborted',
  2: 'network',
  3: 'decode',
  4: 'not_supported',
};

const clamp = (value: number, min: number, max: number): number => Math.min(max, Math.max(min, value));

const readPersistedVolume = (): number => {
  try {
    const rawValue = window.localStorage.getItem(PLAYER_VOLUME_STORAGE_KEY);
    if (rawValue === null) {
      return initialPlayerState.volume;
    }

    const parsedValue = Number(rawValue);
    if (!Number.isFinite(parsedValue)) {
      return initialPlayerState.volume;
    }

    return clamp(parsedValue, 0, 1);
  } catch {
    return initialPlayerState.volume;
  }
};

const formatMediaError = (error: MediaError | null): string | null => {
  if (!error) {
    return null;
  }

  const mappedCode = mediaErrorCodeMap[error.code] ?? `unknown(${error.code})`;
  const detail = error.message?.trim();
  return detail ? `${mappedCode}: ${detail}` : mappedCode;
};

const formatPlaybackError = (error: unknown, mediaError: MediaError | null): string => {
  const message = error instanceof Error ? error.message : '';
  const mediaMessage = formatMediaError(mediaError);
  const details = [message, mediaMessage].filter(Boolean).join(' | ');
  return details
    ? `Unable to start playback. ${details}`
    : 'Unable to start playback.';
};

export const useAudioPlayer = (tracksById: TrackMap): AudioPlayerController => {
  const [state, dispatch] = useReducer(playerReducer, initialPlayerState, (baseState) => ({
    ...baseState,
    volume: readPersistedVolume(),
  }));
  const [playbackError, setPlaybackError] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const lastNonZeroVolumeRef = useRef<number>(initialPlayerState.volume);

  if (!audioRef.current) {
    audioRef.current = new Audio();
    audioRef.current.preload = 'metadata';
  }

  const audio = audioRef.current;

  useEffect(() => {
    const handleTimeUpdate = (): void => {
      dispatch({ type: 'set-time', currentTime: audio.currentTime || 0 });
    };

    const handleLoadedMetaData = (): void => {
      dispatch({ type: 'set-duration', duration: audio.duration || 0 });
    };

    const handleEnded = (): void => {
      dispatch({ type: 'play-ended' });
    };

    const handleError = (): void => {
      setPlaybackError(formatPlaybackError(null, audio.error));
      dispatch({ type: 'set-playing', isPlaying: false });
    };

    audio.addEventListener('timeupdate', handleTimeUpdate);
    audio.addEventListener('loadedmetadata', handleLoadedMetaData);
    audio.addEventListener('ended', handleEnded);
    audio.addEventListener('error', handleError);

    return () => {
      audio.pause();
      audio.removeEventListener('timeupdate', handleTimeUpdate);
      audio.removeEventListener('loadedmetadata', handleLoadedMetaData);
      audio.removeEventListener('ended', handleEnded);
      audio.removeEventListener('error', handleError);
    };
  }, [audio]);

  const currentTrack = useMemo(() => {
    if (!state.currentTrackId) {
      return null;
    }
    return tracksById.get(state.currentTrackId) ?? null;
  }, [state.currentTrackId, tracksById]);

  const queueTracks = useMemo(
    () => state.queueTrackIds.map((trackId) => tracksById.get(trackId)).filter((track): track is Track => Boolean(track)),
    [state.queueTrackIds, tracksById]
  );

  useEffect(() => {
    if (!currentTrack) {
      audio.pause();
      return;
    }

    const preferredUrl = currentTrack.sourceUrl;
    if (audio.src !== preferredUrl) {
      audio.src = currentTrack.sourceUrl;
      audio.load();
    }
  }, [audio, currentTrack]);

  useEffect(() => {
    audio.volume = state.volume;
  }, [audio, state.volume]);

  useEffect(() => {
    try {
      window.localStorage.setItem(PLAYER_VOLUME_STORAGE_KEY, String(state.volume));
    } catch {
      // Ignore persistence failures (e.g. storage disabled).
    }
  }, [state.volume]);

  useEffect(() => {
    if (state.volume > 0) {
      lastNonZeroVolumeRef.current = state.volume;
    }
  }, [state.volume]);

  useEffect(() => {
    if (!currentTrack) {
      return;
    }

    if (state.isPlaying) {
      const tryPlay = async (): Promise<void> => {
        try {
          await audio.play();
          setPlaybackError(null);
          return;
        } catch (error) {
          const baseMessage = formatPlaybackError(error, audio.error);
          const sourceMessage = audio.currentSrc || audio.src;
          const withSource = sourceMessage ? `${baseMessage} | src=${sourceMessage}` : baseMessage;
          setPlaybackError(withSource);
          dispatch({ type: 'set-playing', isPlaying: false });
        }
      };
      void tryPlay();
      return;
    }

    audio.pause();
  }, [audio, currentTrack, state.isPlaying]);

  const playTrack = (trackId: string, queueTrackIds?: string[]): void => {
    setPlaybackError(null);
    dispatch({ type: 'play-track', trackId, queueTrackIds });
  };

  const togglePlay = (): void => {
    setPlaybackError(null);
    dispatch({ type: 'toggle-play' });
  };

  const nextTrack = (): void => {
    setPlaybackError(null);
    dispatch({ type: 'next' });
  };

  const previousTrack = (): void => {
    if (audio.currentTime > 3) {
      audio.currentTime = 0;
      dispatch({ type: 'set-time', currentTime: 0 });
      return;
    }
    setPlaybackError(null);
    dispatch({ type: 'previous' });
  };

  const setCurrentTime = (timeSec: number): void => {
    const nextTime = Number.isFinite(timeSec) ? Math.max(0, timeSec) : 0;
    audio.currentTime = nextTime;
    dispatch({ type: 'set-time', currentTime: nextTime });
  };

  const setVolume = (volume: number): void => {
    dispatch({ type: 'set-volume', volume });
  };

  const toggleMute = (): void => {
    if (state.volume > 0) {
      dispatch({ type: 'set-volume', volume: 0 });
      return;
    }

    const restoreVolume = lastNonZeroVolumeRef.current > 0 ? lastNonZeroVolumeRef.current : initialPlayerState.volume;
    dispatch({ type: 'set-volume', volume: restoreVolume });
  };

  const cycleRepeatMode = (): void => {
    const currentIndex = repeatOrder.indexOf(state.repeatMode);
    const nextIndex = currentIndex < 0 ? 0 : (currentIndex + 1) % repeatOrder.length;
    dispatch({ type: 'set-repeat-mode', repeatMode: repeatOrder[nextIndex] });
  };

  const toggleShuffle = (): void => {
    dispatch({ type: 'toggle-shuffle' });
  };

  return {
    currentTrack,
    queueTracks,
    state,
    playbackError,
    isMuted: state.volume <= 0.001,
    playTrack,
    togglePlay,
    nextTrack,
    previousTrack,
    setCurrentTime,
    setVolume,
    toggleMute,
    cycleRepeatMode,
    toggleShuffle,
  };
};
