import assert from 'node:assert/strict';
import test from 'node:test';
import {
  addTrackToPlaylist,
  createPlaylist,
  removeTrackFromPlaylist,
  renamePlaylist,
} from './playlist.service';

test('createPlaylist uses fallback name when input is blank', () => {
  const playlist = createPlaylist('   ');
  assert.equal(playlist.name, 'New Playlist');
  assert.deepEqual(playlist.trackIds, []);
});

test('addTrackToPlaylist deduplicates track ids', () => {
  const playlist = createPlaylist('My Mix');
  const playlists = [playlist];

  const once = addTrackToPlaylist(playlists, playlist.id, 'track-1');
  const twice = addTrackToPlaylist(once, playlist.id, 'track-1');

  assert.deepEqual(twice[0].trackIds, ['track-1']);
});

test('renamePlaylist and removeTrackFromPlaylist update target playlist only', () => {
  const first = createPlaylist('First');
  const second = createPlaylist('Second');

  const withTracks = addTrackToPlaylist([first, second], second.id, 'track-2');
  const renamed = renamePlaylist(withTracks, second.id, 'Road Trip');
  const removed = removeTrackFromPlaylist(renamed, second.id, 'track-2');

  assert.equal(removed[1].name, 'Road Trip');
  assert.deepEqual(removed[1].trackIds, []);
  assert.equal(removed[0].name, 'First');
});
