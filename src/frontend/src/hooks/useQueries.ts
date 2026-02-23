import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import type { Artist, Track, ArtistId, TrackId } from '../backend';
import { ExternalBlob } from '../backend';

export function useGetAllTracks() {
  const { actor, isFetching } = useActor();

  return useQuery<Track[]>({
    queryKey: ['tracks'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllTracks();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetTracksByArtist(artistId: ArtistId | null) {
  const { actor, isFetching } = useActor();

  return useQuery<Track[]>({
    queryKey: ['tracks', 'artist', artistId?.toString()],
    queryFn: async () => {
      if (!actor || !artistId) return [];
      return actor.getTracksByArtist(artistId);
    },
    enabled: !!actor && !isFetching && !!artistId,
  });
}

export function useGetArtist(artistId: ArtistId | null) {
  const { actor, isFetching } = useActor();

  return useQuery<Artist | null>({
    queryKey: ['artist', artistId?.toString()],
    queryFn: async () => {
      if (!actor || !artistId) return null;
      return actor.getArtist(artistId);
    },
    enabled: !!actor && !isFetching && !!artistId,
  });
}

export function useCreateArtist() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      name,
      bio,
      profileImage,
    }: {
      name: string;
      bio: string;
      profileImage: ExternalBlob | null;
    }) => {
      if (!actor) throw new Error('Actor not initialized');
      return actor.createArtist(name, bio, profileImage);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tracks'] });
    },
  });
}

export function useUploadTrack() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      title,
      genre,
      description,
      artistId,
      audioFile,
      fileType,
      fileSize,
      duration,
    }: {
      title: string;
      genre: string;
      description: string;
      artistId: ArtistId;
      audioFile: ExternalBlob;
      fileType: string;
      fileSize: bigint;
      duration: bigint | null;
    }) => {
      if (!actor) throw new Error('Actor not initialized');
      return actor.uploadTrack(title, genre, description, artistId, audioFile, fileType, fileSize, duration);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tracks'] });
    },
  });
}

export function useDeleteTrack() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ artistId, trackId }: { artistId: ArtistId; trackId: TrackId }) => {
      if (!actor) throw new Error('Actor not initialized');
      return actor.deleteTrack(artistId, trackId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tracks'] });
    },
  });
}
