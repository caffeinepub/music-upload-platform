import { useMemo } from 'react';
import { X } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import type { Track, ArtistId, Artist } from '../backend';

interface ArtistFilterProps {
  selectedArtistId: ArtistId | null;
  onArtistChange: (artistId: ArtistId | null) => void;
  allTracks: Track[];
}

export default function ArtistFilter({ selectedArtistId, onArtistChange, allTracks }: ArtistFilterProps) {
  const artists = useMemo(() => {
    const uniqueArtists = new Map<string, Artist>();
    allTracks.forEach((track) => {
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
  }, [allTracks]);

  return (
    <div className="flex items-center gap-2">
      <Select
        value={selectedArtistId?.toString() || 'all'}
        onValueChange={(value) => {
          if (value === 'all') {
            onArtistChange(null);
          } else {
            onArtistChange(BigInt(value));
          }
        }}
      >
        <SelectTrigger className="w-[200px]">
          <SelectValue placeholder="Filter by artist" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All Artists</SelectItem>
          {artists.map((artist) => (
            <SelectItem key={artist.id.toString()} value={artist.id.toString()}>
              {artist.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {selectedArtistId && (
        <Button variant="ghost" size="icon" onClick={() => onArtistChange(null)} title="Clear filter">
          <X className="h-4 w-4" />
        </Button>
      )}
    </div>
  );
}
