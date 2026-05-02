// src/services/playlistManager.ts
import { Song } from "../types/song.types";
import { Playlist } from "../types/playlist.types";
import AsyncStorage from "@react-native-async-storage/async-storage";

class PlaylistManager {
  private static instance: PlaylistManager;
  private playlists: Playlist[] = [];

  private constructor() {}

  static getInstance(): PlaylistManager {
    if (!PlaylistManager.instance) {
      PlaylistManager.instance = new PlaylistManager();
    }
    return PlaylistManager.instance;
  }

  async loadPlaylists(): Promise<void> {
    try {
      const data = await AsyncStorage.getItem("playlists");
      this.playlists = data ? JSON.parse(data) : [];
    } catch (error) {
      console.error("Failed to load playlists:", error);
    }
  }

  async createPlaylist(name: string, description?: string): Promise<Playlist> {
    const newPlaylist: Playlist = {
      id: Date.now().toString(),
      name,
      description,
      songs: [],
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };

    this.playlists.push(newPlaylist);
    await this.savePlaylists();
    return newPlaylist;
  }

  async addSongToPlaylist(playlistId: string, song: Song): Promise<void> {
    const playlist = this.playlists.find((p) => p.id === playlistId);
    if (playlist) {
      playlist.songs.push(song);
      playlist.updatedAt = Date.now();
      await this.savePlaylists();
    }
  }

  async removeSongFromPlaylist(
    playlistId: string,
    songId: string,
  ): Promise<void> {
    const playlist = this.playlists.find((p) => p.id === playlistId);
    if (playlist) {
      playlist.songs = playlist.songs.filter((s) => s.id !== songId);
      playlist.updatedAt = Date.now();
      await this.savePlaylists();
    }
  }

  private async savePlaylists(): Promise<void> {
    try {
      await AsyncStorage.setItem("playlists", JSON.stringify(this.playlists));
    } catch (error) {
      console.error("Failed to save playlists:", error);
    }
  }

  getPlaylists(): Playlist[] {
    return this.playlists;
  }

  getPlaylist(id: string): Playlist | undefined {
    return this.playlists.find((p) => p.id === id);
  }
}

export default PlaylistManager.getInstance();
