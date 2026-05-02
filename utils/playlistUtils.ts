// src/utils/playlistUtils.ts
import { Song } from "../types/song.types";

export interface Playlist {
  id: string;
  name: string;
  songs: Song[];
}

export const createEmptyPlaylist = (name: string): Playlist => ({
  id: Date.now().toString(),
  name,
  songs: [],
});

export const addSongToPlaylist = (
  playlist: Playlist,
  song: Song,
): Playlist => ({
  ...playlist,
  songs: [...playlist.songs, song],
});

export const removeSongFromPlaylist = (
  playlist: Playlist,
  songId: string,
): Playlist => ({
  ...playlist,
  songs: playlist.songs.filter((s) => s.id !== songId),
});

export const shufflePlaylist = (playlist: Playlist): Playlist => ({
  ...playlist,
  songs: [...playlist.songs].sort(() => Math.random() - 0.5),
});

export const getPlaylistDuration = (playlist: Playlist): number => {
  return playlist.songs.reduce((total, song) => total + song.duration, 0);
};
