import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Music2 } from 'lucide-react';
import { AppShell } from './components/AppShell';
import { BottomPlayer } from './components/BottomPlayer';
import { FullscreenPlayer } from './components/FullscreenPlayer';
import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { HomePage } from './pages/HomePage';
import { PlaylistsPage } from './pages/PlaylistsPage';
import { SearchPage } from './pages/SearchPage';
import { SettingsPage } from './pages/SettingsPage';
import { useAudioPlayer } from './player/useAudioPlayer';
import { getAppApi } from './services/appApi';
import {
  addTrackToPlaylist,
  createPlaylist,
  deletePlaylist,
  removeTrackFromPlaylist,
  renamePlaylist,
} from '../shared/playlist.service';
import { createEmptyLibrarySnapshot, LibrarySnapshot, Playlist } from '../shared/types';
import { AppPage } from './types';

const pageTitleMap: Record<AppPage, string> = {
  home: 'Home',
  search: 'Search',
  new: 'New',
  radio: 'Radio',
  'recently-added': 'Recently Added',
  artists: 'Artists',
  albums: 'Albums',
  songs: 'Songs',
  playlists: 'Playlists',
  settings: 'Settings',
};

const underConstructionPages = new Set<AppPage>([
  'new',
  'radio',
  'recently-added',
  'artists',
  'albums',
  'songs',
]);

export default function App(): React.JSX.Element {
  const appApi = useMemo(() => getAppApi(), []);
  const [currentPage, setCurrentPage] = useState<AppPage>('home');
  const [library, setLibrary] = useState<LibrarySnapshot>(createEmptyLibrarySnapshot());
  const [playlists, setPlaylists] = useState<Playlist[]>([]);
  const [selectedPlaylistId, setSelectedPlaylistId] = useState<string | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isWorking, setIsWorking] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const tracksById = useMemo(() => {
    const map = new Map<string, (typeof library.tracks)[number]>();
    library.tracks.forEach((track) => map.set(track.id, track));
    return map;
  }, [library.tracks]);

  const player = useAudioPlayer(tracksById);

  const refreshData = useCallback(async (): Promise<void> => {
    setErrorMessage(null);
    const [snapshot, storedPlaylists] = await Promise.all([
      appApi.getLibrarySnapshot(),
      appApi.getPlaylists(),
    ]);
    setLibrary(snapshot);
    setPlaylists(storedPlaylists);
  }, [appApi]);

  useEffect(() => {
    void (async () => {
      try {
        await refreshData();
      } catch (error) {
        const message = error instanceof Error ? error.message : 'Failed to load app data.';
        setErrorMessage(message);
      } finally {
        setIsLoading(false);
      }
    })();
  }, [refreshData]);

  useEffect(() => {
    if (selectedPlaylistId && playlists.some((playlist) => playlist.id === selectedPlaylistId)) {
      return;
    }

    if (playlists.length > 0) {
      setSelectedPlaylistId(playlists[0].id);
      return;
    }

    setSelectedPlaylistId(null);
  }, [playlists, selectedPlaylistId]);

  const persistPlaylists = useCallback(
    async (nextPlaylists: Playlist[]): Promise<void> => {
      setPlaylists(nextPlaylists);
      await appApi.savePlaylists(nextPlaylists);
    },
    [appApi]
  );

  const runWorkingAction = useCallback(async (action: () => Promise<void>): Promise<void> => {
    setIsWorking(true);
    setErrorMessage(null);
    try {
      await action();
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Operation failed.';
      setErrorMessage(message);
    } finally {
      setIsWorking(false);
    }
  }, []);

  const handlePickMusicFolder = useCallback(async (): Promise<void> => {
    await runWorkingAction(async () => {
      const selectedPath = await appApi.pickMusicFolder();
      if (!selectedPath) {
        return;
      }
      const snapshot = await appApi.scanLibrary();
      setLibrary(snapshot);
    });
  }, [appApi, runWorkingAction]);

  const handleScanLibrary = useCallback(async (): Promise<void> => {
    await runWorkingAction(async () => {
      const snapshot = await appApi.scanLibrary();
      setLibrary(snapshot);
    });
  }, [appApi, runWorkingAction]);

  const handleCreatePlaylist = useCallback(
    async (name: string): Promise<void> => {
      await runWorkingAction(async () => {
        const created = createPlaylist(name);
        const next = [...playlists, created];
        await persistPlaylists(next);
        setSelectedPlaylistId(created.id);
      });
    },
    [persistPlaylists, playlists, runWorkingAction]
  );

  const handleRenamePlaylist = useCallback(
    async (playlistId: string, name: string): Promise<void> => {
      await runWorkingAction(async () => {
        const next = renamePlaylist(playlists, playlistId, name);
        await persistPlaylists(next);
      });
    },
    [persistPlaylists, playlists, runWorkingAction]
  );

  const handleDeletePlaylist = useCallback(
    async (playlistId: string): Promise<void> => {
      await runWorkingAction(async () => {
        const next = deletePlaylist(playlists, playlistId);
        await persistPlaylists(next);
        if (selectedPlaylistId === playlistId) {
          setSelectedPlaylistId(next[0]?.id ?? null);
        }
      });
    },
    [persistPlaylists, playlists, runWorkingAction, selectedPlaylistId]
  );

  const handleAddTrackToPlaylist = useCallback(
    async (playlistId: string, trackId: string): Promise<void> => {
      await runWorkingAction(async () => {
        const next = addTrackToPlaylist(playlists, playlistId, trackId);
        await persistPlaylists(next);
      });
    },
    [persistPlaylists, playlists, runWorkingAction]
  );

  const handleRemoveTrackFromPlaylist = useCallback(
    async (playlistId: string, trackId: string): Promise<void> => {
      await runWorkingAction(async () => {
        const next = removeTrackFromPlaylist(playlists, playlistId, trackId);
        await persistPlaylists(next);
      });
    },
    [persistPlaylists, playlists, runWorkingAction]
  );

  const pageTitle = pageTitleMap[currentPage];
  const subtitle = `${library.tracks.length} tracks · ${library.albums.length} albums · ${library.artists.length} artists`;

  const renderMainContent = (): React.JSX.Element => {
    if (isLoading) {
      return (
        <div className="flex h-full min-h-[360px] items-center justify-center text-on-surface-variant">Loading...</div>
      );
    }

    if (underConstructionPages.has(currentPage)) {
      return (
        <div className="flex h-full min-h-[420px] flex-col items-center justify-center gap-2 text-on-surface-variant">
          <Music2 size={24} />
          <p>{pageTitle} section is under construction.</p>
        </div>
      );
    }

    if (currentPage === 'home') {
      return (
        <HomePage
          tracks={library.tracks}
          onPlayTrack={(trackId, queueTrackIds) => player.playTrack(trackId, queueTrackIds)}
        />
      );
    }

    if (currentPage === 'search') {
      return (
        <SearchPage
          tracks={library.tracks}
          onPlayTrack={(trackId, queueTrackIds) => player.playTrack(trackId, queueTrackIds)}
        />
      );
    }

    if (currentPage === 'playlists') {
      return (
        <PlaylistsPage
          playlists={playlists}
          tracks={library.tracks}
          selectedPlaylistId={selectedPlaylistId}
          onSelectPlaylist={setSelectedPlaylistId}
          onCreatePlaylist={handleCreatePlaylist}
          onRenamePlaylist={handleRenamePlaylist}
          onDeletePlaylist={handleDeletePlaylist}
          onAddTrackToPlaylist={handleAddTrackToPlaylist}
          onRemoveTrackFromPlaylist={handleRemoveTrackFromPlaylist}
          onPlayTrack={(trackId, queueTrackIds) => player.playTrack(trackId, queueTrackIds)}
        />
      );
    }

    return (
      <SettingsPage
        musicFolderPath={library.sourceFolder}
        trackCount={library.tracks.length}
        albumCount={library.albums.length}
        artistCount={library.artists.length}
        isWorking={isWorking}
        volume={player.state.volume}
        onPickMusicFolder={handlePickMusicFolder}
        onScanLibrary={handleScanLibrary}
        onSetVolume={player.setVolume}
      />
    );
  };

  const currentError = errorMessage ?? player.playbackError;

  return (
    <AppShell
      sidebar={
        <Sidebar
          currentPage={currentPage}
          onNavigate={setCurrentPage}
          trackCount={library.tracks.length}
          playlistCount={playlists.length}
        />
      }
      header={<Header title={pageTitle} subtitle={subtitle} />}
      content={
        <>
          {currentError ? (
            <div className="mx-8 mt-4 rounded-xl border border-[#d9534f]/30 bg-[#d9534f]/10 px-3 py-2 text-sm text-[#9f2c2a] lg:mx-10">
              {currentError}
            </div>
          ) : null}
          {renderMainContent()}
        </>
      }
      bottomPlayer={
        <BottomPlayer
          currentTrack={player.currentTrack}
          isPlaying={player.state.isPlaying}
          currentTime={player.state.currentTime}
          duration={player.state.duration}
          volume={player.state.volume}
          repeatMode={player.state.repeatMode}
          shuffle={player.state.shuffle}
          onTogglePlay={player.togglePlay}
          onNextTrack={player.nextTrack}
          onPreviousTrack={player.previousTrack}
          onSeek={player.setCurrentTime}
          onSetVolume={player.setVolume}
          onCycleRepeatMode={player.cycleRepeatMode}
          onToggleShuffle={player.toggleShuffle}
          onOpenFullscreen={() => setIsFullscreen(true)}
        />
      }
      fullscreenOverlay={
        isFullscreen ? (
          <FullscreenPlayer
            currentTrack={player.currentTrack}
            isPlaying={player.state.isPlaying}
            currentTime={player.state.currentTime}
            duration={player.state.duration}
            repeatMode={player.state.repeatMode}
            shuffle={player.state.shuffle}
            onClose={() => setIsFullscreen(false)}
            onTogglePlay={player.togglePlay}
            onNextTrack={player.nextTrack}
            onPreviousTrack={player.previousTrack}
            onSeek={player.setCurrentTime}
            onCycleRepeatMode={player.cycleRepeatMode}
            onToggleShuffle={player.toggleShuffle}
          />
        ) : undefined
      }
    />
  );
}
