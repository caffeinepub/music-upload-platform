import { useState } from 'react';
import { Trash2, Loader2, Music } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Badge } from '@/components/ui/badge';
import { useGetTracksByArtist, useDeleteTrack } from '../hooks/useQueries';
import type { ArtistId, TrackId } from '../backend';

interface ManageTracksViewProps {
  artistId: ArtistId;
}

export default function ManageTracksView({ artistId }: ManageTracksViewProps) {
  const { data: tracks, isLoading } = useGetTracksByArtist(artistId);
  const deleteTrack = useDeleteTrack();
  const [deletingTrackId, setDeletingTrackId] = useState<TrackId | null>(null);

  const handleDelete = async (trackId: TrackId) => {
    setDeletingTrackId(trackId);
    try {
      await deleteTrack.mutateAsync({ artistId, trackId });
      toast.success('Track deleted successfully');
    } catch (error) {
      console.error('Error deleting track:', error);
      toast.error('Failed to delete track');
    } finally {
      setDeletingTrackId(null);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!tracks || tracks.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <Music className="h-16 w-16 text-muted-foreground/50 mb-4" />
        <h3 className="text-lg font-semibold mb-2">No tracks found</h3>
        <p className="text-muted-foreground">This artist has not uploaded any tracks yet.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="mb-4">
        <h3 className="text-lg font-semibold">Uploaded Tracks ({tracks.length})</h3>
        <p className="text-sm text-muted-foreground">Manage your uploaded music tracks</p>
      </div>

      <div className="grid gap-4">
        {tracks.map((track) => (
          <Card key={track.id.toString()}>
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <CardTitle className="text-lg">{track.title}</CardTitle>
                  <CardDescription className="mt-1">
                    <Badge variant="secondary" className="mr-2">
                      {track.genre}
                    </Badge>
                    {track.duration && <span>Duration: {Number(track.duration)}s</span>}
                  </CardDescription>
                </div>
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button
                      variant="destructive"
                      size="icon"
                      disabled={deleteTrack.isPending && deletingTrackId === track.id}
                    >
                      {deleteTrack.isPending && deletingTrackId === track.id ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Trash2 className="h-4 w-4" />
                      )}
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Delete Track</AlertDialogTitle>
                      <AlertDialogDescription>
                        Are you sure you want to delete "{track.title}"? This action cannot be undone.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction
                        onClick={() => handleDelete(track.id)}
                        className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                      >
                        Delete
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground line-clamp-2">{track.description}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
