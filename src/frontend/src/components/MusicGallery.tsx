import { useState } from 'react';
import { Loader2, Music } from 'lucide-react';
import TrackCard from './TrackCard';
import ArtistFilter from './ArtistFilter';
import { useGetAllTracks, useGetTracksByArtist } from '../hooks/useQueries';
import type { ArtistId } from '../backend';

export default function MusicGallery() {
  const [selectedArtistId, setSelectedArtistId] = useState<ArtistId | null>(null);
  const { data: allTracks, isLoading: isLoadingAll } = useGetAllTracks();
  const { data: artistTracks, isLoading: isLoadingArtist } = useGetTracksByArtist(selectedArtistId);

  const tracks = selectedArtistId ? artistTracks : allTracks;
  const isLoading = selectedArtistId ? isLoadingArtist : isLoadingAll;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold">Music Library</h2>
          <p className="text-muted-foreground">
            {selectedArtistId ? 'Filtered by artist' : 'Browse all tracks from artists worldwide'}
          </p>
        </div>
        <ArtistFilter
          selectedArtistId={selectedArtistId}
          onArtistChange={setSelectedArtistId}
          allTracks={allTracks || []}
        />
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      ) : tracks && tracks.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {tracks.map((track) => (
            <TrackCard key={track.id.toString()} track={track} />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-12 text-center">
          <Music className="h-16 w-16 text-muted-foreground/50 mb-4" />
          <h3 className="text-lg font-semibold mb-2">No tracks found</h3>
          <p className="text-muted-foreground">
            {selectedArtistId
              ? 'This artist has not uploaded any tracks yet.'
              : 'Be the first to upload music to the platform!'}
          </p>
        </div>
      )}
    </div>
  );
}
