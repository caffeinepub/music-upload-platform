import { useState, useMemo } from 'react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import ManageTracksView from '../components/ManageTracksView';
import { useGetAllTracks } from '../hooks/useQueries';
import type { ArtistId, Artist } from '../backend';

export default function ManageUploadsPage() {
  const [selectedArtistId, setSelectedArtistId] = useState<ArtistId | null>(null);
  const { data: tracks } = useGetAllTracks();

  const artists = useMemo(() => {
    if (!tracks) return [];
    const uniqueArtists = new Map<string, Artist>();
    tracks.forEach((track) => {
      const artistIdStr = track.artistId.toString();
      if (!uniqueArtists.has(artistIdStr)) {
        uniqueArtists.set(artistIdStr, {
          id: track.artistId,
          name: `Artist ${track.artistId}`,
          bio: '',
          createdAt: track.uploadedAt,
        });
      }
    });
    return Array.from(uniqueArtists.values());
  }, [tracks]);

  return (
    <div className="container py-12">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold mb-4 bg-gradient-to-r from-amber-600 via-orange-600 to-red-600 bg-clip-text text-transparent">
            Manage Your Uploads
          </h1>
          <p className="text-lg text-muted-foreground">View and manage your uploaded music tracks</p>
        </div>

        <div className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="artist-select">Select Artist</Label>
            <Select
              value={selectedArtistId?.toString() || ''}
              onValueChange={(value) => setSelectedArtistId(value ? BigInt(value) : null)}
            >
              <SelectTrigger id="artist-select">
                <SelectValue placeholder="Choose an artist to manage" />
              </SelectTrigger>
              <SelectContent>
                {artists.map((artist) => (
                  <SelectItem key={artist.id.toString()} value={artist.id.toString()}>
                    {artist.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {selectedArtistId && <ManageTracksView artistId={selectedArtistId} />}

          {!selectedArtistId && artists.length > 0 && (
            <div className="text-center py-12 text-muted-foreground">
              <p>Please select an artist to view and manage their tracks</p>
            </div>
          )}

          {artists.length === 0 && (
            <div className="text-center py-12 text-muted-foreground">
              <p>No artists found. Please create an artist profile first.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
