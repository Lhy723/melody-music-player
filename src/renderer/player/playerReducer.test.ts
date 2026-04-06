import assert from 'node:assert/strict';
import test from 'node:test';
import { playerReducer, initialPlayerState } from './playerReducer';

test('play-track sets queue, current track and playing state', () => {
  const next = playerReducer(initialPlayerState, {
    type: 'play-track',
    trackId: 'track-2',
    queueTrackIds: ['track-1', 'track-2', 'track-3'],
  });

  assert.equal(next.currentTrackId, 'track-2');
  assert.equal(next.isPlaying, true);
  assert.deepEqual(next.queueTrackIds, ['track-1', 'track-2', 'track-3']);
});

test('next loops to beginning when repeat all is enabled', () => {
  const withRepeat = {
    ...initialPlayerState,
    queueTrackIds: ['a', 'b'],
    currentTrackId: 'b',
    repeatMode: 'all' as const,
    isPlaying: true,
  };

  const next = playerReducer(withRepeat, { type: 'next' });
  assert.equal(next.currentTrackId, 'a');
  assert.equal(next.isPlaying, true);
});

test('play-ended stops when queue ends and repeat is off', () => {
  const endingState = {
    ...initialPlayerState,
    queueTrackIds: ['a'],
    currentTrackId: 'a',
    repeatMode: 'off' as const,
    isPlaying: true,
    currentTime: 100,
  };

  const next = playerReducer(endingState, { type: 'play-ended' });
  assert.equal(next.currentTrackId, 'a');
  assert.equal(next.isPlaying, false);
  assert.equal(next.currentTime, 0);
});
