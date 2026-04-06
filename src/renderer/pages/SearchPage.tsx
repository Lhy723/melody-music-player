import React, { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { Track } from '../../shared/types';
import { PageContainer } from '../components/PageContainer';
import { TrackSection } from '../components/TrackSection';

type SearchPageProps = {
  tracks: Track[];
  onPlayTrack: (trackId: string, queueTrackIds: string[]) => void;
};

const genres = ['Pop', 'Hip-Hop', 'Rock', 'Electronic', 'Jazz', 'Classical', 'Indie', 'R&B'];

export const SearchPage = ({ tracks, onPlayTrack }: SearchPageProps): React.JSX.Element => {
  const [query, setQuery] = useState('');

  const normalizedQuery = query.trim().toLowerCase();

  const filteredTracks = useMemo(() => {
    if (!normalizedQuery) {
      return tracks.slice(0, 16);
    }

    return tracks.filter((track) => {
      const haystack = `${track.title} ${track.artist} ${track.album}`.toLowerCase();
      return haystack.includes(normalizedQuery);
    });
  }, [normalizedQuery, tracks]);

  return (
    <PageContainer>
      <div className="space-y-8">
        <div className="relative">
          <Search size={20} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-on-surface-variant" />
          <input
            className="no-drag w-full rounded-full border border-on-surface/12 bg-surface/90 py-4 pl-12 pr-4 text-sm outline-none ring-primary/35 transition focus:ring-2"
            type="text"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search tracks, artists, albums"
          />
        </div>

        <section>
          <h2 className="mb-4 text-xl font-bold font-headline">Browse Genres</h2>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            {genres.map((genre) => (
              <button
                key={genre}
                className="no-drag rounded-xl bg-gradient-to-br from-primary/90 to-primary-soft px-4 py-5 text-left text-sm font-semibold text-white shadow-sm transition-transform hover:-translate-y-0.5"
                type="button"
                onClick={() => setQuery(genre)}>
                {genre}
              </button>
            ))}
          </div>
        </section>

        <TrackSection
          title="Results"
          subtitle={normalizedQuery ? `${filteredTracks.length} matches` : 'Suggested tracks'}
          tracks={filteredTracks}
          onPlayTrack={(trackId) =>
            onPlayTrack(
              trackId,
              filteredTracks.map((track) => track.id)
            )
          }
        />
      </div>
    </PageContainer>
  );
};
