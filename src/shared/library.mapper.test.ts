import assert from 'node:assert/strict';
import test from 'node:test';
import { buildLibrarySnapshot, mapMetadataToTrack } from './library.mapper';

test('mapMetadataToTrack applies fallback title and artist', () => {
  const track = mapMetadataToTrack({
    filePath: 'C:\\Music\\Unknown Song.mp3',
    fileUrl: 'file:///C:/Music/Unknown%20Song.mp3',
    format: 'mp3',
  });

  assert.equal(track.title, 'Unknown Song');
  assert.equal(track.artist, 'Unknown Artist');
  assert.equal(track.album, 'Unknown Album');
});

test('buildLibrarySnapshot groups albums and artists from tracks', () => {
  const tracks = [
    mapMetadataToTrack({
      filePath: 'C:\\Music\\ArtistA\\AlbumA\\Track 1.mp3',
      fileUrl: 'file:///C:/Music/ArtistA/AlbumA/Track%201.mp3',
      format: 'mp3',
      title: 'Track 1',
      artist: 'ArtistA',
      album: 'AlbumA',
      durationSec: 120,
    }),
    mapMetadataToTrack({
      filePath: 'C:\\Music\\ArtistA\\AlbumA\\Track 2.mp3',
      fileUrl: 'file:///C:/Music/ArtistA/AlbumA/Track%202.mp3',
      format: 'mp3',
      title: 'Track 2',
      artist: 'ArtistA',
      album: 'AlbumA',
      durationSec: 140,
    }),
  ];

  const snapshot = buildLibrarySnapshot('C:\\Music', tracks, '2026-04-06T00:00:00.000Z');
  assert.equal(snapshot.albums.length, 1);
  assert.equal(snapshot.artists.length, 1);
  assert.deepEqual(snapshot.albums[0].trackIds.length, 2);
});
