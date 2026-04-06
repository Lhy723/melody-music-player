import React from 'react';
import { MoreHorizontal } from 'lucide-react';
import { Track } from '../../shared/types';
import { PageContainer } from '../components/PageContainer';
import { formatDuration } from '../utils/format';

type SongsPageProps = {
  tracks: Track[];
  currentTrackId?: string | null;
  onPlayTrack: (trackId: string, queueTrackIds: string[]) => void;
};

const placeholderArtwork =
  'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="%23cfd6e2"/><stop offset="100%" stop-color="%23eef2f8"/></linearGradient></defs><rect width="400" height="400" fill="url(%23g)"/></svg>';

export const SongsPage = ({ tracks, currentTrackId, onPlayTrack }: SongsPageProps): React.JSX.Element => {
  const queue = tracks.map((track) => track.id);

  return (
    <PageContainer>
      <section className="px-1">
        <div className="grid grid-cols-[minmax(0,1fr)_72px_28px] items-center gap-4 px-3 py-2 text-xs font-semibold uppercase tracking-[0.12em] text-on-surface-variant">
          <span>Song</span>
          <span className="text-right">Time</span>
          <span aria-hidden />
        </div>

        <div className="space-y-1.5 pr-1">
          {tracks.map((track) => {
            const isActive = currentTrackId === track.id;

            return (
              <button
                key={track.id}
                type="button"
                className={`no-drag grid w-full grid-cols-[minmax(0,1fr)_72px_28px] items-center gap-4 rounded-xl px-3 py-2.5 text-left transition-colors ${
                  isActive
                    ? 'bg-[#2d7ff9]/22 text-[#f5f9ff] shadow-[0_8px_20px_rgba(45,127,249,0.22)]'
                    : 'text-on-surface hover:bg-on-surface/8'
                }`}
                onClick={() => onPlayTrack(track.id, queue)}>
                <span className="flex min-w-0 items-center gap-3">
                  <img
                    src={track.artworkDataUrl ?? placeholderArtwork}
                    alt={track.title}
                    className="h-10 w-10 shrink-0 rounded-md object-cover"
                  />
                  <span className="min-w-0">
                    <span className={`block truncate text-[15px] font-medium ${isActive ? 'text-white' : 'text-on-surface'}`}>
                      {track.title}
                    </span>
                    <span className={`block truncate text-sm ${isActive ? 'text-white/85' : 'text-on-surface-variant'}`}>
                      {track.artist} · {track.album}
                    </span>
                  </span>
                </span>
                <span className={`text-right text-sm tabular-nums ${isActive ? 'text-white/90' : 'text-on-surface-variant'}`}>
                  {formatDuration(track.durationSec)}
                </span>
                <span className={`justify-self-end ${isActive ? 'text-white/85' : 'text-on-surface-variant'}`}>
                  <MoreHorizontal size={16} />
                </span>
              </button>
            );
          })}

          {tracks.length === 0 ? (
            <div className="px-3 py-4 text-sm text-on-surface-variant">
              No songs found. Choose a folder and scan your library.
            </div>
          ) : null}
        </div>
      </section>
    </PageContainer>
  );
};
