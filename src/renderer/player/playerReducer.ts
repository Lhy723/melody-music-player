import { PlayerState, RepeatMode } from '../../shared/types';

type PlayerAction =
  | { type: 'play-track'; trackId: string; queueTrackIds?: string[] }
  | { type: 'toggle-play' }
  | { type: 'set-playing'; isPlaying: boolean }
  | { type: 'set-time'; currentTime: number }
  | { type: 'set-duration'; duration: number }
  | { type: 'set-volume'; volume: number }
  | { type: 'set-repeat-mode'; repeatMode: RepeatMode }
  | { type: 'toggle-shuffle' }
  | { type: 'next' }
  | { type: 'previous' }
  | { type: 'play-ended' };

export const initialPlayerState: PlayerState = {
  queueTrackIds: [],
  currentTrackId: null,
  isPlaying: false,
  currentTime: 0,
  duration: 0,
  volume: 0.8,
  repeatMode: 'off',
  shuffle: false,
};

const clamp = (value: number, min: number, max: number): number => Math.min(max, Math.max(min, value));

const getCurrentTrackIndex = (state: PlayerState): number => {
  if (!state.currentTrackId) {
    return -1;
  }
  return state.queueTrackIds.indexOf(state.currentTrackId);
};

const getRandomTrackId = (queueTrackIds: string[], currentTrackId: string | null): string | null => {
  if (queueTrackIds.length === 0) {
    return null;
  }

  if (!currentTrackId || queueTrackIds.length === 1) {
    return queueTrackIds[0];
  }

  const candidates = queueTrackIds.filter((id) => id !== currentTrackId);
  if (candidates.length === 0) {
    return currentTrackId;
  }

  const nextIndex = Math.floor(Math.random() * candidates.length);
  return candidates[nextIndex];
};

const resolveNextTrackId = (state: PlayerState): string | null => {
  if (state.queueTrackIds.length === 0) {
    return null;
  }

  if (state.shuffle) {
    return getRandomTrackId(state.queueTrackIds, state.currentTrackId);
  }

  const currentIndex = getCurrentTrackIndex(state);
  if (currentIndex < 0) {
    return state.queueTrackIds[0];
  }

  const nextIndex = currentIndex + 1;
  if (nextIndex < state.queueTrackIds.length) {
    return state.queueTrackIds[nextIndex];
  }

  if (state.repeatMode === 'all') {
    return state.queueTrackIds[0];
  }

  return null;
};

const resolvePreviousTrackId = (state: PlayerState): string | null => {
  if (state.queueTrackIds.length === 0) {
    return null;
  }

  if (state.shuffle) {
    return getRandomTrackId(state.queueTrackIds, state.currentTrackId);
  }

  const currentIndex = getCurrentTrackIndex(state);
  if (currentIndex <= 0) {
    return state.repeatMode === 'all'
      ? state.queueTrackIds[state.queueTrackIds.length - 1]
      : state.queueTrackIds[0];
  }

  return state.queueTrackIds[currentIndex - 1];
};

const applyTrackChange = (state: PlayerState, trackId: string | null, shouldPlay: boolean): PlayerState => {
  if (!trackId) {
    return {
      ...state,
      isPlaying: false,
      currentTime: 0,
    };
  }

  return {
    ...state,
    currentTrackId: trackId,
    isPlaying: shouldPlay,
    currentTime: 0,
    duration: 0,
  };
};

export const playerReducer = (state: PlayerState, action: PlayerAction): PlayerState => {
  switch (action.type) {
    case 'play-track': {
      const nextQueue = action.queueTrackIds && action.queueTrackIds.length > 0
        ? action.queueTrackIds
        : state.queueTrackIds.includes(action.trackId)
          ? state.queueTrackIds
          : [action.trackId];

      return {
        ...state,
        queueTrackIds: nextQueue,
        currentTrackId: action.trackId,
        currentTime: 0,
        duration: 0,
        isPlaying: true,
      };
    }
    case 'toggle-play':
      if (!state.currentTrackId && state.queueTrackIds.length > 0) {
        return {
          ...state,
          currentTrackId: state.queueTrackIds[0],
          isPlaying: true,
        };
      }
      return {
        ...state,
        isPlaying: !state.isPlaying,
      };
    case 'set-playing':
      return {
        ...state,
        isPlaying: action.isPlaying,
      };
    case 'set-time':
      return {
        ...state,
        currentTime: Math.max(0, action.currentTime),
      };
    case 'set-duration':
      return {
        ...state,
        duration: Math.max(0, action.duration),
      };
    case 'set-volume':
      return {
        ...state,
        volume: clamp(action.volume, 0, 1),
      };
    case 'set-repeat-mode':
      return {
        ...state,
        repeatMode: action.repeatMode,
      };
    case 'toggle-shuffle':
      return {
        ...state,
        shuffle: !state.shuffle,
      };
    case 'next': {
      const nextTrackId = resolveNextTrackId(state);
      return applyTrackChange(state, nextTrackId, true);
    }
    case 'previous': {
      const previousTrackId = resolvePreviousTrackId(state);
      return applyTrackChange(state, previousTrackId, true);
    }
    case 'play-ended':
      if (state.repeatMode === 'one' && state.currentTrackId) {
        return {
          ...state,
          currentTime: 0,
          isPlaying: true,
        };
      }
      return applyTrackChange(state, resolveNextTrackId(state), true);
    default:
      return state;
  }
};

export type { PlayerAction };
