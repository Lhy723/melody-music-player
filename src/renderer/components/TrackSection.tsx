import React from 'react';
import { Play } from 'lucide-react';
import { Track } from '../../shared/types';
import { formatDuration } from '../utils/format';

type TrackSectionProps = {
  title: string;
  subtitle?: string;
  tracks: Track[];
  onPlayTrack: (trackId: string) => void;
};

const placeholderArtwork =
  'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="%23d8dde7"/><stop offset="100%" stop-color="%23f6f8fb"/></linearGradient></defs><rect width="400" height="400" fill="url(%23g)"/><circle cx="200" cy="200" r="84" fill="%23b6bece"/><circle cx="200" cy="200" r="30" fill="%23959fb1"/></svg>';

export const TrackSection = ({
  title,
  subtitle,
  tracks,
  onPlayTrack,
}: TrackSectionProps): React.JSX.Element => (
  <section>
    <div className="mb-4 flex items-end justify-between">
      <div>
        <h2 className="text-xl font-bold font-headline">{title}</h2>
        {subtitle ? <p className="text-sm text-on-surface-variant">{subtitle}</p> : null}
      </div>
    </div>
    <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">
      {tracks.map((track) => (
        <article
          key={track.id}
          className="group rounded-2xl border border-on-surface/12 bg-surface/75 p-3 shadow-sm transition-transform hover:-translate-y-0.5">
          <div className="relative mb-3 overflow-hidden rounded-xl">
            <img
              src={track.artworkDataUrl ?? placeholderArtwork}
              alt={track.title}
              className="aspect-square w-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
            <button
              className="no-drag absolute bottom-3 right-3 inline-flex h-9 w-9 items-center justify-center rounded-full bg-on-surface/80 text-background opacity-0 transition-opacity group-hover:opacity-100"
              type="button"
              onClick={() => onPlayTrack(track.id)}
              aria-label={`Play ${track.title}`}>
              <Play size={16} className="ml-0.5 fill-current" />
            </button>
          </div>
          <h3 className="truncate text-sm font-semibold text-on-surface">{track.title}</h3>
          <p className="truncate text-xs text-on-surface-variant">{track.artist}</p>
          <p className="mt-1 text-[11px] text-on-surface-variant">{formatDuration(track.durationSec)}</p>
        </article>
      ))}
    </div>
  </section>
);
