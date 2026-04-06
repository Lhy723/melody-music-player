import React from 'react';
import { Track } from '../../shared/types';
import { PageContainer } from '../components/PageContainer';
import { TrackSection } from '../components/TrackSection';

type HomePageProps = {
  tracks: Track[];
  onPlayTrack: (trackId: string, queueTrackIds: string[]) => void;
};

export const HomePage = ({ tracks, onPlayTrack }: HomePageProps): React.JSX.Element => {
  const topPicks = tracks.slice(0, 8);
  const recent = tracks.slice(8, 20).length > 0 ? tracks.slice(8, 20) : tracks.slice(0, 12);

  const queue = tracks.map((track) => track.id);

  return (
    <PageContainer>
      <div className="space-y-10">
        <TrackSection
          title="Top Picks For You"
          subtitle="Based on your local collection"
          tracks={topPicks}
          onPlayTrack={(trackId) => onPlayTrack(trackId, queue)}
        />
        <TrackSection
          title="Recently Added"
          subtitle="Your newest tracks"
          tracks={recent}
          onPlayTrack={(trackId) => onPlayTrack(trackId, queue)}
        />
      </div>
    </PageContainer>
  );
};
