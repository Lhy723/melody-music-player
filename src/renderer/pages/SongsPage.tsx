import React from 'react';
import { Play } from 'lucide-react';
import { Track } from '../../shared/types';
import { PageContainer } from '../components/PageContainer';
import { formatDuration } from '../utils/format';

type SongsPageProps = {
  tracks: Track[];
  onPlayTrack: (trackId: string, queueTrackIds: string[]) => void;
};

export const SongsPage = ({ tracks, onPlayTrack }: SongsPageProps): React.JSX.Element => {
  const queue = tracks.map((track) => track.id);

  return (
    <PageContainer>
      <section className="rounded-2xl border border-on-surface/12 bg-surface/75 p-4 backdrop-blur-xl">
        <div className="grid grid-cols-[56px_minmax(0,2fr)_minmax(0,1.4fr)_minmax(0,1.2fr)_80px] gap-3 px-3 py-2 text-xs font-semibold uppercase tracking-[0.12em] text-on-surface-variant">
          <span>#</span>
          <span>Title</span>
          <span>Artist</span>
          <span>Album</span>
          <span className="text-right">Duration</span>
        </div>

        <div className="max-h-[60vh] space-y-1 overflow-y-auto pr-1 custom-scrollbar">
          {tracks.map((track, index) => (
            <button
              key={track.id}
              type="button"
              className="no-drag grid w-full grid-cols-[56px_minmax(0,2fr)_minmax(0,1.4fr)_minmax(0,1.2fr)_80px] items-center gap-3 rounded-xl px-3 py-2 text-left transition-colors hover:bg-on-surface/10"
              onClick={() => onPlayTrack(track.id, queue)}>
              <span className="inline-flex items-center gap-2 text-xs text-on-surface-variant">
                <Play size={12} className="text-on-surface-variant/80" />
                {index + 1}
              </span>
              <span className="truncate text-sm font-medium text-on-surface">{track.title}</span>
              <span className="truncate text-sm text-on-surface-variant">{track.artist}</span>
              <span className="truncate text-sm text-on-surface-variant">{track.album}</span>
              <span className="text-right text-sm text-on-surface-variant">{formatDuration(track.durationSec)}</span>
            </button>
          ))}

          {tracks.length === 0 ? (
            <div className="rounded-xl bg-on-surface/8 px-3 py-4 text-sm text-on-surface-variant">
              No songs found. Choose a folder and scan your library.
            </div>
          ) : null}
        </div>
      </section>
    </PageContainer>
  );
};

