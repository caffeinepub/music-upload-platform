import { useState, useEffect } from 'react';
import { Music, Clock, User } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import type { Track, Artist } from '../backend';
import { useGetArtist } from '../hooks/useQueries';

interface TrackCardProps {
  track: Track;
}

export default function TrackCard({ track }: TrackCardProps) {
  const { data: artist } = useGetArtist(track.artistId);
  const [audioUrl, setAudioUrl] = useState<string>('');

  useEffect(() => {
    const url = track.audioFile.getDirectURL();
    setAudioUrl(url);
  }, [track.audioFile]);

  const formatDuration = (seconds: bigint | undefined) => {
    if (!seconds) return 'Unknown';
    const mins = Number(seconds) / 60;
    const secs = Number(seconds) % 60;
    return `${Math.floor(mins)}:${secs.toString().padStart(2, '0')}`;
  };

  const formatFileSize = (bytes: bigint) => {
    const mb = Number(bytes) / (1024 * 1024);
    return `${mb.toFixed(2)} MB`;
  };

  const profileImageUrl = artist?.profileImage?.getDirectURL();

  return (
    <Card className="overflow-hidden hover:shadow-lg transition-shadow duration-300 border-border/50">
      <CardHeader className="bg-gradient-to-br from-amber-50 to-orange-50 dark:from-amber-950/20 dark:to-orange-950/20 pb-4">
        <div className="flex items-start gap-4">
          <Avatar className="h-16 w-16 border-2 border-amber-600/20">
            <AvatarImage src={profileImageUrl || '/assets/generated/profile-placeholder.dim_200x200.png'} />
            <AvatarFallback className="bg-gradient-to-br from-amber-600 to-orange-600 text-white">
              <User className="h-8 w-8" />
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <CardTitle className="text-xl mb-1 truncate">{track.title}</CardTitle>
            <CardDescription className="flex items-center gap-2">
              <User className="h-3 w-3" />
              {artist?.name || `Artist ${track.artistId}`}
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="pt-4 space-y-4">
        <div className="flex flex-wrap gap-2">
          <Badge variant="secondary" className="bg-amber-100 text-amber-900 dark:bg-amber-900/30 dark:text-amber-100">
            <Music className="h-3 w-3 mr-1" />
            {track.genre}
          </Badge>
          {track.duration && (
            <Badge variant="outline">
              <Clock className="h-3 w-3 mr-1" />
              {formatDuration(track.duration)}
            </Badge>
          )}
        </div>

        <p className="text-sm text-muted-foreground line-clamp-3">{track.description}</p>

        {audioUrl && (
          <div className="pt-2">
            <audio controls className="w-full" preload="metadata">
              <source src={audioUrl} type={track.fileType} />
              Your browser does not support the audio element.
            </audio>
          </div>
        )}

        <div className="text-xs text-muted-foreground pt-2 border-t border-border/50">
          <p>File size: {formatFileSize(track.fileSize)}</p>
        </div>
      </CardContent>
    </Card>
  );
}
