// src/types/playlist.types.ts
import { Song } from "./song.types";

export interface Playlist {
  id: string;
  name: string;
  description?: string;
  songs: Song[];
  createdAt: number;
  updatedAt: number;
}

export interface PlaylistSummary {
  id: string;
  name: string;
  description?: string;
  songCount: number;
  createdAt: number;
}

export interface PlaylistWithSongs extends Playlist {
  songDetails?: any[]; // Full song objects when populated
}

export interface PlaylistManagerData {
  playlists: Playlist[];
  likedSongs: string[];
  exportedAt: number;
}

