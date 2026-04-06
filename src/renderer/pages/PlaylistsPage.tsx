import React, { useMemo, useState } from 'react';
import UseAnimations from 'react-useanimations';
import plusToX from 'react-useanimations/lib/plusToX';
import trash from 'react-useanimations/lib/trash';
import { Playlist, Track } from '../../shared/types';
import { PageContainer } from '../components/PageContainer';
import { formatDuration } from '../utils/format';

type PlaylistsPageProps = {
  playlists: Playlist[];
  tracks: Track[];
  selectedPlaylistId: string | null;
  onSelectPlaylist: (playlistId: string | null) => void;
  onCreatePlaylist: (name: string) => Promise<void>;
  onRenamePlaylist: (playlistId: string, name: string) => Promise<void>;
  onDeletePlaylist: (playlistId: string) => Promise<void>;
  onAddTrackToPlaylist: (playlistId: string, trackId: string) => Promise<void>;
  onRemoveTrackFromPlaylist: (playlistId: string, trackId: string) => Promise<void>;
  onPlayTrack: (trackId: string, queueTrackIds: string[]) => void;
};

export const PlaylistsPage = ({
  playlists,
  tracks,
  selectedPlaylistId,
  onSelectPlaylist,
  onCreatePlaylist,
  onRenamePlaylist,
  onDeletePlaylist,
  onAddTrackToPlaylist,
  onRemoveTrackFromPlaylist,
  onPlayTrack,
}: PlaylistsPageProps): React.JSX.Element => {
  const [newPlaylistName, setNewPlaylistName] = useState('');
  const [renameValue, setRenameValue] = useState('');
  const [isBusy, setIsBusy] = useState(false);

  const tracksById = useMemo(() => {
    const map = new Map<string, Track>();
    tracks.forEach((track) => map.set(track.id, track));
    return map;
  }, [tracks]);

  const selectedPlaylist = playlists.find((playlist) => playlist.id === selectedPlaylistId) ?? null;

  const selectedTracks = useMemo(() => {
    if (!selectedPlaylist) {
      return [];
    }

    return selectedPlaylist.trackIds
      .map((trackId) => tracksById.get(trackId))
      .filter((track): track is Track => Boolean(track));
  }, [selectedPlaylist, tracksById]);

  const handleCreatePlaylist = async (): Promise<void> => {
    setIsBusy(true);
    await onCreatePlaylist(newPlaylistName);
    setNewPlaylistName('');
    setIsBusy(false);
  };

  const handleRenamePlaylist = async (): Promise<void> => {
    if (!selectedPlaylist) {
      return;
    }
    setIsBusy(true);
    await onRenamePlaylist(selectedPlaylist.id, renameValue || selectedPlaylist.name);
    setRenameValue('');
    setIsBusy(false);
  };

  const handleDeletePlaylist = async (): Promise<void> => {
    if (!selectedPlaylist) {
      return;
    }
    setIsBusy(true);
    await onDeletePlaylist(selectedPlaylist.id);
    setIsBusy(false);
  };

  return (
    <PageContainer>
      <div className="grid gap-6 xl:grid-cols-[320px_1fr]">
        <aside className="space-y-4 rounded-2xl border border-on-surface/12 bg-surface/75 p-4 backdrop-blur-xl">
          <h2 className="text-lg font-bold font-headline">Your Playlists</h2>
          <div className="flex gap-2">
            <input
              className="no-drag flex-1 rounded-xl border border-on-surface/12 bg-surface/90 px-3 py-2 text-sm outline-none ring-primary/30 focus:ring-2"
              type="text"
              value={newPlaylistName}
              onChange={(event) => setNewPlaylistName(event.target.value)}
              placeholder="New playlist name"
            />
            <button
              className="no-drag inline-flex h-10 w-10 items-center justify-center rounded-xl bg-on-surface text-background transition-colors hover:bg-on-surface/90"
              type="button"
              disabled={isBusy}
              onClick={handleCreatePlaylist}
              aria-label="Create playlist">
              <UseAnimations animation={plusToX} size={18} strokeColor="currentColor" />
            </button>
          </div>
          <div className="max-h-[420px] space-y-1 overflow-y-auto pr-1 custom-scrollbar">
            {playlists.map((playlist) => (
              <button
                key={playlist.id}
                className={`no-drag w-full rounded-xl px-3 py-2 text-left text-sm transition-colors ${
                  playlist.id === selectedPlaylistId
                    ? 'bg-on-surface text-white'
                    : 'bg-on-surface/8 text-on-surface hover:bg-on-surface/12'
                }`}
                type="button"
                onClick={() => onSelectPlaylist(playlist.id)}>
                <p className="truncate font-semibold">{playlist.name}</p>
                <p className={`text-xs ${playlist.id === selectedPlaylistId ? 'text-white/70' : 'text-on-surface-variant'}`}>
                  {playlist.trackIds.length} tracks
                </p>
              </button>
            ))}
            {playlists.length === 0 ? (
              <p className="rounded-xl bg-on-surface/8 px-3 py-2 text-sm text-on-surface-variant">No playlists yet.</p>
            ) : null}
          </div>
        </aside>

        <section className="space-y-4 rounded-2xl border border-on-surface/12 bg-surface/75 p-4 backdrop-blur-xl">
          {!selectedPlaylist ? (
            <div className="flex h-full min-h-[320px] items-center justify-center text-on-surface-variant">
              Select or create a playlist
            </div>
          ) : (
            <>
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="mr-auto text-xl font-bold font-headline">{selectedPlaylist.name}</h3>
                <input
                  className="no-drag rounded-lg border border-on-surface/12 bg-surface/90 px-3 py-2 text-sm outline-none ring-primary/30 focus:ring-2"
                  type="text"
                  value={renameValue}
                  onChange={(event) => setRenameValue(event.target.value)}
                  placeholder="Rename playlist"
                />
                <button
                  className="no-drag rounded-lg bg-on-surface/10 px-3 py-2 text-sm font-medium transition-colors hover:bg-on-surface/15"
                  type="button"
                  disabled={isBusy}
                  onClick={handleRenamePlaylist}>
                  Rename
                </button>
                <button
                  className="no-drag inline-flex h-10 w-10 items-center justify-center rounded-lg bg-[#d9534f]/90 text-white transition-colors hover:bg-[#d9534f]"
                  type="button"
                  disabled={isBusy}
                  onClick={handleDeletePlaylist}
                  aria-label="Delete playlist">
                  <UseAnimations animation={trash} size={16} strokeColor="currentColor" />
                </button>
              </div>

              <div className="grid gap-6 lg:grid-cols-2">
                <div className="space-y-2">
                  <h4 className="text-sm font-semibold uppercase tracking-[0.14em] text-on-surface-variant">
                    Playlist Tracks
                  </h4>
                  <div className="max-h-[380px] space-y-2 overflow-y-auto pr-1 custom-scrollbar">
                    {selectedTracks.map((track) => (
                      <div key={track.id} className="rounded-xl border border-on-surface/12 bg-surface/75 px-3 py-2">
                        <div className="flex items-center gap-2">
                          <button
                            className="no-drag flex-1 text-left"
                            type="button"
                            onClick={() =>
                              onPlayTrack(
                                track.id,
                                selectedTracks.map((item) => item.id)
                              )
                            }>
                            <p className="truncate text-sm font-semibold">{track.title}</p>
                            <p className="truncate text-xs text-on-surface-variant">
                              {track.artist} · {formatDuration(track.durationSec)}
                            </p>
                          </button>
                          <button
                            className="no-drag rounded-md bg-on-surface/10 px-2 py-1 text-xs font-medium transition-colors hover:bg-on-surface/15"
                            type="button"
                            onClick={() => onRemoveTrackFromPlaylist(selectedPlaylist.id, track.id)}>
                            Remove
                          </button>
                        </div>
                      </div>
                    ))}
                    {selectedTracks.length === 0 ? (
                      <p className="rounded-xl bg-on-surface/8 px-3 py-2 text-sm text-on-surface-variant">
                        No tracks in this playlist yet.
                      </p>
                    ) : null}
                  </div>
                </div>

                <div className="space-y-2">
                  <h4 className="text-sm font-semibold uppercase tracking-[0.14em] text-on-surface-variant">
                    Library
                  </h4>
                  <div className="max-h-[380px] space-y-2 overflow-y-auto pr-1 custom-scrollbar">
                    {tracks.map((track) => (
                      <div key={track.id} className="rounded-xl border border-on-surface/12 bg-surface/75 px-3 py-2">
                        <div className="flex items-center gap-2">
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-semibold">{track.title}</p>
                            <p className="truncate text-xs text-on-surface-variant">
                              {track.artist} · {track.album}
                            </p>
                          </div>
                          <button
                            className="no-drag rounded-md bg-on-surface px-2 py-1 text-xs font-medium text-background transition-colors hover:bg-on-surface/90"
                            type="button"
                            onClick={() => onAddTrackToPlaylist(selectedPlaylist.id, track.id)}>
                            Add
                          </button>
                        </div>
                      </div>
                    ))}
                    {tracks.length === 0 ? (
                      <p className="rounded-xl bg-on-surface/8 px-3 py-2 text-sm text-on-surface-variant">
                        Scan your library to add tracks.
                      </p>
                    ) : null}
                  </div>
                </div>
              </div>
            </>
          )}
        </section>
      </div>
    </PageContainer>
  );
};
