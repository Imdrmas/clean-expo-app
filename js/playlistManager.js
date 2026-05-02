// src/js/playlistManager.js
import AsyncStorage from "@react-native-async-storage/async-storage";

/**
 * Playlist Manager
 * Handles playlist and liked songs management with persistent storage
 */

class PlaylistManager {
  constructor() {
    this.playlists = [];
    this.likedSongs = [];
    this.initialized = false;
  }

  /**
   * Initialize the playlist manager
   * Load data from AsyncStorage
   */
  async initialize() {
    try {
      const [storedPlaylists, storedLikedSongs] = await Promise.all([
        AsyncStorage.getItem("playlists"),
        AsyncStorage.getItem("likedSongs"),
      ]);

      this.playlists = storedPlaylists ? JSON.parse(storedPlaylists) : [];
      this.likedSongs = storedLikedSongs ? JSON.parse(storedLikedSongs) : [];
      this.initialized = true;

      console.log("[PlaylistManager] Initialized with:", {
        playlists: this.playlists.length,
        likedSongs: this.likedSongs.length,
      });
    } catch (error) {
      console.error("[PlaylistManager] Initialization error:", error);
      this.playlists = [];
      this.likedSongs = [];
      this.initialized = true;
    }
  }

  /**
   * Ensure manager is initialized before operations
   * @private
   */
  async ensureInitialized() {
    if (!this.initialized) {
      await this.initialize();
    }
  }

  /**
   * Save playlists to AsyncStorage
   * @private
   */
  async savePlaylists() {
    try {
      await AsyncStorage.setItem("playlists", JSON.stringify(this.playlists));
    } catch (error) {
      console.error("[PlaylistManager] Error saving playlists:", error);
    }
  }

  /**
   * Save liked songs to AsyncStorage
   * @private
   */
  async saveLikedSongs() {
    try {
      await AsyncStorage.setItem("likedSongs", JSON.stringify(this.likedSongs));
    } catch (error) {
      console.error("[PlaylistManager] Error saving liked songs:", error);
    }
  }

  /* -------------------------------------------------------------------------- */
  /*                              Playlist Operations                           */
  /* -------------------------------------------------------------------------- */

  /**
   * Get all playlists
   * @returns {Array} Array of playlists
   */
  getAllPlaylists() {
    return [...this.playlists];
  }

  /**
   * Get a playlist by ID
   * @param {string} playlistId
   * @returns {Object|undefined} Playlist object or undefined
   */
  getPlaylist(playlistId) {
    return this.playlists.find((p) => p.id === playlistId);
  }

  /**
   * Create a new playlist
   * @param {string} name - Playlist name
   * @param {string} [description] - Optional description
   * @returns {Promise<Object>} Created playlist
   */
  async createPlaylist(name, description = "") {
    await this.ensureInitialized();

    const newPlaylist = {
      id: Date.now().toString(),
      name,
      description,
      songs: [],
      created: new Date().toISOString(),
      updated: new Date().toISOString(),
    };

    this.playlists.push(newPlaylist);
    await this.savePlaylists();

    console.log("[PlaylistManager] Created playlist:", name);
    return newPlaylist;
  }

  /**
   * Add a song to a playlist
   * @param {string} playlistId
   * @param {string} songId
   * @returns {Promise<boolean>} Success status
   */
  async addSongToPlaylist(playlistId, songId) {
    await this.ensureInitialized();

    const playlist = this.playlists.find((p) => p.id === playlistId);
    if (!playlist) {
      console.error("[PlaylistManager] Playlist not found:", playlistId);
      return false;
    }

    // Check if song already exists
    if (playlist.songs.includes(songId)) {
      console.log("[PlaylistManager] Song already in playlist:", songId);
      return true;
    }

    playlist.songs.push(songId);
    playlist.updated = new Date().toISOString();
    await this.savePlaylists();

    console.log("[PlaylistManager] Added song to playlist:", playlistId);
    return true;
  }

  /**
   * Remove a song from a playlist
   * @param {string} playlistId
   * @param {string} songId
   * @returns {Promise<boolean>} Success status
   */
  async removeSongFromPlaylist(playlistId, songId) {
    await this.ensureInitialized();

    const playlist = this.playlists.find((p) => p.id === playlistId);
    if (!playlist) {
      console.error("[PlaylistManager] Playlist not found:", playlistId);
      return false;
    }

    playlist.songs = playlist.songs.filter((id) => id !== songId);
    playlist.updated = new Date().toISOString();
    await this.savePlaylists();

    console.log("[PlaylistManager] Removed song from playlist:", playlistId);
    return true;
  }

  /**
   * Update playlist details
   * @param {string} playlistId
   * @param {Object} updates - { name?, description? }
   * @returns {Promise<boolean>} Success status
   */
  async updatePlaylist(playlistId, updates) {
    await this.ensureInitialized();

    const playlist = this.playlists.find((p) => p.id === playlistId);
    if (!playlist) {
      console.error("[PlaylistManager] Playlist not found:", playlistId);
      return false;
    }

    if (updates.name !== undefined) playlist.name = updates.name;
    if (updates.description !== undefined)
      playlist.description = updates.description;

    playlist.updated = new Date().toISOString();
    await this.savePlaylists();

    console.log("[PlaylistManager] Updated playlist:", playlistId);
    return true;
  }

  /**
   * Delete a playlist
   * @param {string} playlistId
   * @returns {Promise<boolean>} Success status
   */
  async deletePlaylist(playlistId) {
    await this.ensureInitialized();

    const initialLength = this.playlists.length;
    this.playlists = this.playlists.filter((p) => p.id !== playlistId);

    if (this.playlists.length !== initialLength) {
      await this.savePlaylists();
      console.log("[PlaylistManager] Deleted playlist:", playlistId);
      return true;
    }

    console.log(
      "[PlaylistManager] Playlist not found for deletion:",
      playlistId,
    );
    return false;
  }

  /**
   * Reorder songs in a playlist
   * @param {string} playlistId
   * @param {string[]} songIds - New song order
   * @returns {Promise<boolean>} Success status
   */
  async reorderPlaylist(playlistId, songIds) {
    await this.ensureInitialized();

    const playlist = this.playlists.find((p) => p.id === playlistId);
    if (!playlist) {
      console.error("[PlaylistManager] Playlist not found:", playlistId);
      return false;
    }

    playlist.songs = songIds;
    playlist.updated = new Date().toISOString();
    await this.savePlaylists();

    console.log("[PlaylistManager] Reordered playlist:", playlistId);
    return true;
  }

  /**
   * Get all songs in a playlist with full details
   * @param {string} playlistId
   * @param {Array} allSongs - All available songs for lookup
   * @returns {Array} Array of song objects
   */
  getPlaylistSongs(playlistId, allSongs = []) {
    const playlist = this.getPlaylist(playlistId);
    if (!playlist) return [];

    if (!allSongs || allSongs.length === 0) {
      return playlist.songs.map((id) => ({ id }));
    }

    const songMap = new Map(allSongs.map((song) => [song.id, song]));
    return playlist.songs
      .map((id) => songMap.get(id))
      .filter((song) => song !== undefined);
  }

  /* -------------------------------------------------------------------------- */
  /*                              Liked Songs Operations                        */
  /* -------------------------------------------------------------------------- */

  /**
   * Get all liked song IDs
   * @returns {Array} Array of liked song IDs
   */
  getLikedSongs() {
    return [...this.likedSongs];
  }

  /**
   * Check if a song is liked
   * @param {string} songId
   * @returns {boolean} True if liked
   */
  isLiked(songId) {
    return this.likedSongs.includes(songId);
  }

  /**
   * Toggle like status for a song
   * @param {string} songId
   * @returns {Promise<boolean>} New like status (true = liked)
   */
  async toggleLikeSong(songId) {
    await this.ensureInitialized();

    const index = this.likedSongs.indexOf(songId);
    let isNowLiked;

    if (index === -1) {
      this.likedSongs.push(songId);
      isNowLiked = true;
      console.log("[PlaylistManager] Liked song:", songId);
    } else {
      this.likedSongs.splice(index, 1);
      isNowLiked = false;
      console.log("[PlaylistManager] Unliked song:", songId);
    }

    await this.saveLikedSongs();
    return isNowLiked;
  }

  /**
   * Like multiple songs at once
   * @param {string[]} songIds
   * @returns {Promise<void>}
   */
  async likeMultipleSongs(songIds) {
    await this.ensureInitialized();

    let added = 0;
    songIds.forEach((id) => {
      if (!this.likedSongs.includes(id)) {
        this.likedSongs.push(id);
        added++;
      }
    });

    if (added > 0) {
      await this.saveLikedSongs();
      console.log("[PlaylistManager] Added", added, "songs to likes");
    }
  }

  /**
   * Unlike multiple songs at once
   * @param {string[]} songIds
   * @returns {Promise<void>}
   */
  async unlikeMultipleSongs(songIds) {
    await this.ensureInitialized();

    const initialLength = this.likedSongs.length;
    this.likedSongs = this.likedSongs.filter((id) => !songIds.includes(id));

    if (this.likedSongs.length !== initialLength) {
      await this.saveLikedSongs();
      console.log(
        "[PlaylistManager] Removed",
        initialLength - this.likedSongs.length,
        "songs from likes",
      );
    }
  }

  /**
   * Clear all liked songs
   * @returns {Promise<void>}
   */
  async clearAllLikes() {
    await this.ensureInitialized();
    this.likedSongs = [];
    await this.saveLikedSongs();
    console.log("[PlaylistManager] Cleared all liked songs");
  }

  /* -------------------------------------------------------------------------- */
  /*                              Utility Methods                               */
  /* -------------------------------------------------------------------------- */

  /**
   * Get all song IDs across all playlists
   * @returns {Set} Set of all song IDs used in any playlist
   */
  getAllPlaylistSongIds() {
    const songIds = new Set();
    this.playlists.forEach((playlist) => {
      playlist.songs.forEach((id) => songIds.add(id));
    });
    return songIds;
  }

  /**
   * Get playlists containing a specific song
   * @param {string} songId
   * @returns {Array} Array of playlist names/ids
   */
  getPlaylistsContainingSong(songId) {
    return this.playlists
      .filter((playlist) => playlist.songs.includes(songId))
      .map((playlist) => ({
        id: playlist.id,
        name: playlist.name,
      }));
  }

  /**
   * Export all data (for backup)
   * @returns {Object} All playlist data
   */
  exportData() {
    return {
      playlists: this.playlists,
      likedSongs: this.likedSongs,
      exportedAt: new Date().toISOString(),
    };
  }

  /**
   * Import data (restore from backup)
   * @param {Object} data - Data to import
   * @returns {Promise<boolean>} Success status
   */
  async importData(data) {
    try {
      if (data.playlists && Array.isArray(data.playlists)) {
        this.playlists = data.playlists;
        await this.savePlaylists();
      }

      if (data.likedSongs && Array.isArray(data.likedSongs)) {
        this.likedSongs = data.likedSongs;
        await this.saveLikedSongs();
      }

      console.log("[PlaylistManager] Data imported successfully");
      return true;
    } catch (error) {
      console.error("[PlaylistManager] Error importing data:", error);
      return false;
    }
  }

  /**
   * Reset all data (clear everything)
   * @returns {Promise<void>}
   */
  async resetAllData() {
    this.playlists = [];
    this.likedSongs = [];
    await this.savePlaylists();
    await this.saveLikedSongs();
    console.log("[PlaylistManager] All data reset");
  }
}

// Create a singleton instance
export const playlistManager = new PlaylistManager();

// Also export the class for testing/extension
export default playlistManager;
