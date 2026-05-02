// src/hooks/usePlaylistManager.ts
import { useState, useEffect } from "react";
import { Song } from "../types/song.types";
import { Playlist } from "../types/playlist.types";
import PlaylistService from "../services/playlistManager";

export const usePlaylistManager = () => {
  const [playlists, setPlaylists] = useState<Playlist[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadPlaylists();
  }, []);

  const loadPlaylists = async () => {
    try {
      setLoading(true);
      await PlaylistService.loadPlaylists();
      setPlaylists(PlaylistService.getPlaylists());
    } catch (err) {
      const message = err instanceof Error ? err.message : "Unknown error";
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  const createPlaylist = async (name: string, description?: string) => {
    try {
      const newPlaylist = await PlaylistService.createPlaylist(
        name,
        description,
      );
      setPlaylists([...playlists, newPlaylist]);
      return newPlaylist;
    } catch (err) {
      const message = err instanceof Error ? err.message : "Unknown error";
      setError(message);
      throw err;
    }
  };

  const addSongToPlaylist = async (playlistId: string, song: Song) => {
    try {
      await PlaylistService.addSongToPlaylist(playlistId, song);
      // Refresh playlists
      await loadPlaylists();
    } catch (err) {
      const message = err instanceof Error ? err.message : "Unknown error";
      setError(message);
      throw err;
    }
  };

  return {
    playlists,
    loading,
    error,
    createPlaylist,
    addSongToPlaylist,
    removeSongFromPlaylist: PlaylistService.removeSongFromPlaylist,
    refreshPlaylists: loadPlaylists,
  };
};
