import { useState, useEffect } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { toast } from 'sonner';
import { Loader2, Upload, Music } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Progress } from '@/components/ui/progress';
import { useUploadTrack, useGetAllTracks } from '../hooks/useQueries';
import { ExternalBlob } from '../backend';
import type { Artist, ArtistId } from '../backend';

export default function UploadTrackForm() {
  const navigate = useNavigate();
  const uploadTrack = useUploadTrack();
  const { data: tracks } = useGetAllTracks();
  const [title, setTitle] = useState('');
  const [genre, setGenre] = useState('');
  const [description, setDescription] = useState('');
  const [selectedArtistId, setSelectedArtistId] = useState<string>('');
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [artists, setArtists] = useState<Artist[]>([]);

  useEffect(() => {
    if (tracks) {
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
      setArtists(Array.from(uniqueArtists.values()));
    }
  }, [tracks]);

  const handleAudioChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!file.type.startsWith('audio/')) {
        toast.error('Please select an audio file');
        return;
      }
      setAudioFile(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!title.trim()) {
      toast.error('Please enter a track title');
      return;
    }

    if (!genre.trim()) {
      toast.error('Please enter a genre');
      return;
    }

    if (!description.trim()) {
      toast.error('Please enter a description');
      return;
    }

    if (!selectedArtistId) {
      toast.error('Please select an artist');
      return;
    }

    if (!audioFile) {
      toast.error('Please select an audio file');
      return;
    }

    try {
      const arrayBuffer = await audioFile.arrayBuffer();
      const uint8Array = new Uint8Array(arrayBuffer);
      const audioBlob = ExternalBlob.fromBytes(uint8Array).withUploadProgress((percentage) => {
        setUploadProgress(percentage);
      });

      const fileSize = BigInt(audioFile.size);
      const fileType = audioFile.type;

      let duration: bigint | null = null;
      try {
        const audio = new Audio();
        audio.src = URL.createObjectURL(audioFile);
        await new Promise((resolve) => {
          audio.addEventListener('loadedmetadata', () => {
            if (audio.duration && !isNaN(audio.duration)) {
              duration = BigInt(Math.floor(audio.duration));
            }
            resolve(null);
          });
        });
        URL.revokeObjectURL(audio.src);
      } catch (error) {
        console.warn('Could not extract audio duration:', error);
      }

      await uploadTrack.mutateAsync({
        title: title.trim(),
        genre: genre.trim(),
        description: description.trim(),
        artistId: BigInt(selectedArtistId),
        audioFile: audioBlob,
        fileType,
        fileSize,
        duration,
      });

      toast.success('Track uploaded successfully!');
      setTitle('');
      setGenre('');
      setDescription('');
      setSelectedArtistId('');
      setAudioFile(null);
      setUploadProgress(0);
      navigate({ to: '/' });
    } catch (error) {
      console.error('Error uploading track:', error);
      toast.error('Failed to upload track');
    }
  };

  return (
    <Card className="max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Music className="h-6 w-6" />
          Upload Music Track
        </CardTitle>
        <CardDescription>Share your music with listeners around the world</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="artist">Select Artist *</Label>
            <Select value={selectedArtistId} onValueChange={setSelectedArtistId} disabled={uploadTrack.isPending}>
              <SelectTrigger id="artist">
                <SelectValue placeholder="Choose an artist" />
              </SelectTrigger>
              <SelectContent>
                {artists.map((artist) => (
                  <SelectItem key={artist.id.toString()} value={artist.id.toString()}>
                    {artist.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {artists.length === 0 && (
              <p className="text-sm text-muted-foreground">No artists found. Please create an artist profile first.</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="title">Track Title *</Label>
            <Input
              id="title"
              type="text"
              placeholder="Enter track title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              disabled={uploadTrack.isPending}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="genre">Genre *</Label>
            <Input
              id="genre"
              type="text"
              placeholder="e.g., Jazz, Rock, Hip-Hop, Classical"
              value={genre}
              onChange={(e) => setGenre(e.target.value)}
              disabled={uploadTrack.isPending}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description *</Label>
            <Textarea
              id="description"
              placeholder="Describe your track..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              disabled={uploadTrack.isPending}
              rows={4}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="audio">Audio File *</Label>
            <div className="flex items-center gap-2">
              <Input
                id="audio"
                type="file"
                accept="audio/*"
                onChange={handleAudioChange}
                disabled={uploadTrack.isPending}
                className="cursor-pointer"
              />
              <Upload className="h-5 w-5 text-muted-foreground" />
            </div>
            {audioFile && <p className="text-sm text-muted-foreground">{audioFile.name}</p>}
          </div>

          {uploadProgress > 0 && uploadProgress < 100 && (
            <div className="space-y-2">
              <Label>Upload Progress</Label>
              <Progress value={uploadProgress} className="w-full" />
              <p className="text-sm text-muted-foreground">{uploadProgress}%</p>
            </div>
          )}

          <Button
            type="submit"
            disabled={uploadTrack.isPending || artists.length === 0}
            className="w-full bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-700 hover:to-orange-700"
          >
            {uploadTrack.isPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Uploading Track...
              </>
            ) : (
              'Upload Track'
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
