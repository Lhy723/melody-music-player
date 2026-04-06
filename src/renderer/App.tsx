import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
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
import { SongsPage } from './pages/SongsPage';
import { useAudioPlayer } from './player/useAudioPlayer';
import { getAppApi } from './services/appApi';
import { useThemeMode } from './theme/useThemeMode';
import { ScanProgressPayload } from '../shared/ipc';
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
]);
const DEV_OPTIONS_STORAGE_KEY = 'melody.settings.developer-options';
const PAGE_TRANSITION_MS = 220;
const FULLSCREEN_TRANSITION_MS = 360;

type PageTransitionPhase = 'idle' | 'exit' | 'enter';
type FullscreenPhase = 'closed' | 'entering' | 'open' | 'exiting';

const formatScannedAt = (value: string | null): string | null => {
  if (!value) {
    return null;
  }

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return null;
  }

  return date.toLocaleString();
};

const getInitialDeveloperOptionsEnabled = (): boolean =>
  window.localStorage.getItem(DEV_OPTIONS_STORAGE_KEY) === 'true';

const copyTextToClipboard = async (text: string): Promise<void> => {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text);
    return;
  }

  const fallbackTextArea = document.createElement('textarea');
  fallbackTextArea.value = text;
  fallbackTextArea.style.position = 'fixed';
  fallbackTextArea.style.opacity = '0';
  document.body.appendChild(fallbackTextArea);
  fallbackTextArea.focus();
  fallbackTextArea.select();
  document.execCommand('copy');
  document.body.removeChild(fallbackTextArea);
};

export default function App(): React.JSX.Element {
  const appApi = useMemo(() => getAppApi(), []);
  const [currentPage, setCurrentPage] = useState<AppPage>('home');
  const [displayedPage, setDisplayedPage] = useState<AppPage>('home');
  const [pageTransitionPhase, setPageTransitionPhase] = useState<PageTransitionPhase>('idle');
  const [fullscreenPhase, setFullscreenPhase] = useState<FullscreenPhase>('closed');
  const transitionTimerRef = useRef<number | null>(null);
  const transitionRafRef = useRef<number | null>(null);
  const displayedPageRef = useRef<AppPage>('home');
  const fullscreenTimerRef = useRef<number | null>(null);
  const fullscreenRafRef = useRef<number | null>(null);
  const [library, setLibrary] = useState<LibrarySnapshot>(createEmptyLibrarySnapshot());
  const [playlists, setPlaylists] = useState<Playlist[]>([]);
  const [selectedPlaylistId, setSelectedPlaylistId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isWorking, setIsWorking] = useState(false);
  const [isPickingFolder, setIsPickingFolder] = useState(false);
  const [isScanningLibrary, setIsScanningLibrary] = useState(false);
  const [scanProgress, setScanProgress] = useState<ScanProgressPayload>({
    stage: 'discovering',
    processed: 0,
    total: 0,
    currentFile: null,
    currentFileName: null,
    message: '',
  });
  const [developerOptionsEnabled, setDeveloperOptionsEnabled] = useState<boolean>(
    getInitialDeveloperOptionsEnabled
  );
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const { themeMode, resolvedTheme, setThemeMode, toggleThemeMode } = useThemeMode();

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

  useEffect(() => {
    displayedPageRef.current = displayedPage;
  }, [displayedPage]);

  useEffect(() => {
    if (currentPage === displayedPageRef.current) {
      return;
    }

    if (transitionTimerRef.current !== null) {
      window.clearTimeout(transitionTimerRef.current);
      transitionTimerRef.current = null;
    }
    if (transitionRafRef.current !== null) {
      window.cancelAnimationFrame(transitionRafRef.current);
      transitionRafRef.current = null;
    }

    setPageTransitionPhase('exit');
    transitionTimerRef.current = window.setTimeout(() => {
      setDisplayedPage(currentPage);
      setPageTransitionPhase('enter');
      transitionRafRef.current = window.requestAnimationFrame(() => {
        transitionRafRef.current = window.requestAnimationFrame(() => {
          setPageTransitionPhase('idle');
          transitionRafRef.current = null;
        });
      });
      transitionTimerRef.current = null;
    }, PAGE_TRANSITION_MS);
  }, [currentPage]);

  useEffect(
    () => () => {
      if (transitionTimerRef.current !== null) {
        window.clearTimeout(transitionTimerRef.current);
      }
      if (transitionRafRef.current !== null) {
        window.cancelAnimationFrame(transitionRafRef.current);
      }
    },
    []
  );

  const clearFullscreenAnimationHandles = useCallback((): void => {
    if (fullscreenTimerRef.current !== null) {
      window.clearTimeout(fullscreenTimerRef.current);
      fullscreenTimerRef.current = null;
    }
    if (fullscreenRafRef.current !== null) {
      window.cancelAnimationFrame(fullscreenRafRef.current);
      fullscreenRafRef.current = null;
    }
  }, []);

  const handleOpenFullscreen = useCallback((): void => {
    if (fullscreenPhase === 'open' || fullscreenPhase === 'entering') {
      return;
    }

    clearFullscreenAnimationHandles();
    setFullscreenPhase('entering');
    fullscreenRafRef.current = window.requestAnimationFrame(() => {
      fullscreenRafRef.current = window.requestAnimationFrame(() => {
        setFullscreenPhase('open');
        fullscreenRafRef.current = null;
      });
    });
  }, [clearFullscreenAnimationHandles, fullscreenPhase]);

  const handleCloseFullscreen = useCallback((): void => {
    if (fullscreenPhase === 'closed' || fullscreenPhase === 'exiting') {
      return;
    }

    clearFullscreenAnimationHandles();
    setFullscreenPhase('exiting');
    fullscreenTimerRef.current = window.setTimeout(() => {
      setFullscreenPhase('closed');
      fullscreenTimerRef.current = null;
    }, FULLSCREEN_TRANSITION_MS);
  }, [clearFullscreenAnimationHandles, fullscreenPhase]);

  useEffect(
    () => () => {
      clearFullscreenAnimationHandles();
    },
    [clearFullscreenAnimationHandles]
  );

  useEffect(() => {
    const unsubscribe = appApi.onScanProgress((payload) => {
      setScanProgress(payload);
      if (payload.stage === 'failed') {
        setStatusMessage(`Scan failed: ${payload.message}`);
        return;
      }
      setStatusMessage(payload.message);
    });
    return () => {
      unsubscribe();
    };
  }, [appApi]);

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
    setIsPickingFolder(true);
    setErrorMessage(null);
    try {
      const selectedPath = await appApi.pickMusicFolder();
      if (!selectedPath) {
        setStatusMessage('Folder selection canceled.');
        return;
      }
      setLibrary((prev) => ({
        ...prev,
        sourceFolder: selectedPath,
      }));
      setStatusMessage('Folder selected. Click "Rescan Library" to load tracks.');
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to select music folder.';
      setErrorMessage(message);
      setStatusMessage('Folder selection failed.');
    } finally {
      setIsPickingFolder(false);
    }
  }, [appApi]);

  const handleScanLibrary = useCallback(async (): Promise<void> => {
    if (!library.sourceFolder) {
      setErrorMessage('Please choose a music folder first.');
      setStatusMessage('Scan skipped: no folder selected.');
      return;
    }

    setIsScanningLibrary(true);
    setErrorMessage(null);
    setScanProgress({
      stage: 'discovering',
      processed: 0,
      total: 0,
      currentFile: null,
      currentFileName: null,
      message: 'Preparing scan...',
    });
    setStatusMessage('Scanning library, please wait...');
    try {
      const snapshot = await appApi.scanLibrary();
      setLibrary(snapshot);
      setStatusMessage(`Scan completed: ${snapshot.tracks.length} tracks found.`);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to scan music library.';
      setErrorMessage(message);
      setStatusMessage('Scan failed. Please check the selected folder and try again.');
    } finally {
      setIsScanningLibrary(false);
    }
  }, [appApi, library.sourceFolder]);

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

  const pageTitle = pageTitleMap[displayedPage];
  const subtitle = `${library.tracks.length} tracks · ${library.albums.length} albums · ${library.artists.length} artists`;
  const debugSnapshot = useMemo(() => {
    const currentTrack = player.currentTrack;
    return JSON.stringify(
      {
        generatedAt: new Date().toISOString(),
        app: {
          page: currentPage,
          isLoading,
          isWorking,
          isPickingFolder,
          isScanningLibrary,
          themeMode,
          resolvedTheme,
          developerOptionsEnabled,
        },
        library: {
          sourceFolder: library.sourceFolder,
          scannedAt: library.scannedAt,
          trackCount: library.tracks.length,
          albumCount: library.albums.length,
          artistCount: library.artists.length,
          scanProgress,
        },
        playlists: {
          count: playlists.length,
          selectedPlaylistId,
        },
        player: {
          currentTrackId: currentTrack?.id ?? null,
          currentTrackTitle: currentTrack?.title ?? null,
          currentTrackSourceUrl: currentTrack?.sourceUrl ?? null,
          currentTrackSourcePath: currentTrack?.sourcePath ?? null,
          isPlaying: player.state.isPlaying,
          currentTime: player.state.currentTime,
          duration: player.state.duration,
          volume: player.state.volume,
          repeatMode: player.state.repeatMode,
          shuffle: player.state.shuffle,
          playbackError: player.playbackError,
          queueLength: player.state.queueTrackIds.length,
          queueHead: player.state.queueTrackIds.slice(0, 12),
        },
        runtime: {
          userAgent: navigator.userAgent,
          language: navigator.language,
          platform: navigator.platform,
        },
      },
      null,
      2
    );
  }, [
    currentPage,
    developerOptionsEnabled,
    isLoading,
    isPickingFolder,
    isScanningLibrary,
    isWorking,
    library.albums.length,
    library.artists.length,
    library.scannedAt,
    library.sourceFolder,
    library.tracks.length,
    scanProgress,
    player.currentTrack,
    player.state.currentTime,
    player.state.duration,
    player.state.isPlaying,
    player.state.queueTrackIds,
    player.state.repeatMode,
    player.state.shuffle,
    player.state.volume,
    player.playbackError,
    playlists.length,
    resolvedTheme,
    selectedPlaylistId,
    themeMode,
  ]);

  const handleDeveloperOptionsEnabledChange = useCallback((enabled: boolean): void => {
    setDeveloperOptionsEnabled(enabled);
    window.localStorage.setItem(DEV_OPTIONS_STORAGE_KEY, enabled ? 'true' : 'false');
    setStatusMessage(`Developer options ${enabled ? 'enabled' : 'disabled'}.`);
  }, []);

  const handleCopyDebugSnapshot = useCallback(async (): Promise<void> => {
    try {
      await copyTextToClipboard(debugSnapshot);
      setStatusMessage('Debug snapshot copied to clipboard.');
    } catch {
      setErrorMessage('Failed to copy debug snapshot.');
    }
  }, [debugSnapshot]);

  const handleToggleDevTools = useCallback(async (): Promise<void> => {
    try {
      await appApi.toggleDevTools();
      setStatusMessage('DevTools toggled.');
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to toggle DevTools.';
      setErrorMessage(message);
    }
  }, [appApi]);

  const renderMainContent = (activePage: AppPage): React.JSX.Element => {
    if (isLoading) {
      return (
        <div className="flex h-full min-h-[360px] items-center justify-center text-on-surface-variant">Loading...</div>
      );
    }

    if (underConstructionPages.has(activePage)) {
      return (
        <div className="flex h-full min-h-[420px] flex-col items-center justify-center gap-2 text-on-surface-variant">
          <Music2 size={24} />
          <p>{pageTitleMap[activePage]} section is under construction.</p>
        </div>
      );
    }

    if (activePage === 'home') {
      return (
        <HomePage
          tracks={library.tracks}
          onPlayTrack={(trackId, queueTrackIds) => player.playTrack(trackId, queueTrackIds)}
        />
      );
    }

    if (activePage === 'search') {
      return (
        <SearchPage
          tracks={library.tracks}
          onPlayTrack={(trackId, queueTrackIds) => player.playTrack(trackId, queueTrackIds)}
        />
      );
    }

    if (activePage === 'songs') {
      return (
        <SongsPage
          tracks={library.tracks}
          currentTrackId={player.currentTrack?.id ?? null}
          onPlayTrack={(trackId, queueTrackIds) => player.playTrack(trackId, queueTrackIds)}
        />
      );
    }

    if (activePage === 'playlists') {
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
        isPickingFolder={isPickingFolder}
        isScanningLibrary={isScanningLibrary}
        scanProcessed={scanProgress.processed}
        scanTotal={scanProgress.total}
        scanCurrentFileName={scanProgress.currentFileName}
        statusMessage={statusMessage}
        lastScannedAt={formatScannedAt(library.scannedAt)}
        volume={player.state.volume}
        themeMode={themeMode}
        developerOptionsEnabled={developerOptionsEnabled}
        debugSnapshot={debugSnapshot}
        onPickMusicFolder={handlePickMusicFolder}
        onScanLibrary={handleScanLibrary}
        onSetVolume={player.setVolume}
        onThemeModeChange={setThemeMode}
        onDeveloperOptionsEnabledChange={handleDeveloperOptionsEnabledChange}
        onCopyDebugSnapshot={handleCopyDebugSnapshot}
        onToggleDevTools={handleToggleDevTools}
      />
    );
  };

  const currentError = errorMessage ?? player.playbackError;
  const shouldRenderFullscreen = fullscreenPhase !== 'closed';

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
      header={<Header title={pageTitle} subtitle={subtitle} resolvedTheme={resolvedTheme} onToggleTheme={toggleThemeMode} />}
      content={
        <div className="page-transition-layer" data-phase={pageTransitionPhase}>
          {currentError ? (
            <div className="mx-8 mt-4 rounded-xl border border-[#d9534f]/30 bg-[#d9534f]/10 px-3 py-2 text-sm text-[#9f2c2a] lg:mx-10">
              {currentError}
            </div>
          ) : null}
          {renderMainContent(displayedPage)}
        </div>
      }
      bottomPlayer={
        <div className="bottom-player-transition" data-phase={fullscreenPhase}>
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
            onToggleMute={player.toggleMute}
            onCycleRepeatMode={player.cycleRepeatMode}
            onToggleShuffle={player.toggleShuffle}
            onOpenFullscreen={handleOpenFullscreen}
          />
        </div>
      }
      fullscreenOverlay={
        shouldRenderFullscreen ? (
          <FullscreenPlayer
            currentTrack={player.currentTrack}
            isPlaying={player.state.isPlaying}
            currentTime={player.state.currentTime}
            duration={player.state.duration}
            repeatMode={player.state.repeatMode}
            shuffle={player.state.shuffle}
            phase={fullscreenPhase}
            onClose={handleCloseFullscreen}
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
