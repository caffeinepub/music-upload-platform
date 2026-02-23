import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export class ExternalBlob {
    getBytes(): Promise<Uint8Array<ArrayBuffer>>;
    getDirectURL(): string;
    static fromURL(url: string): ExternalBlob;
    static fromBytes(blob: Uint8Array<ArrayBuffer>): ExternalBlob;
    withUploadProgress(onProgress: (percentage: number) => void): ExternalBlob;
}
export interface Artist {
    id: ArtistId;
    bio: string;
    profileImage?: ExternalBlob;
    name: string;
    createdAt: Time;
}
export interface Track {
    id: TrackId;
    title: string;
    duration?: bigint;
    artistId: ArtistId;
    description: string;
    audioFile: ExternalBlob;
    fileSize: bigint;
    fileType: string;
    genre: string;
    uploadedAt: Time;
}
export type Time = bigint;
export type ArtistId = bigint;
export type TrackId = bigint;
export interface backendInterface {
    createArtist(name: string, bio: string, profileImage: ExternalBlob | null): Promise<ArtistId>;
    deleteTrack(artistId: ArtistId, trackId: TrackId): Promise<void>;
    getAllTracks(): Promise<Array<Track>>;
    getArtist(artistId: ArtistId): Promise<Artist>;
    getTrack(trackId: TrackId): Promise<Track>;
    getTracksByArtist(artistId: ArtistId): Promise<Array<Track>>;
    uploadTrack(title: string, genre: string, description: string, artistId: ArtistId, audioFile: ExternalBlob, fileType: string, fileSize: bigint, duration: bigint | null): Promise<TrackId>;
}
