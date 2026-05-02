// services/favoritesService.js
import AsyncStorage from "@react-native-async-storage/async-storage";

// Dummy default export to satisfy Expo Router route requirements (if this file is in routes)
const Dummy = () => null;
export default Dummy;

const FAVORITES_KEY = "music_favorites";
const listeners = new Set();

const notifyListeners = (favorites) => {
  listeners.forEach((listener) => {
    try {
      listener(favorites);
    } catch (error) {
      console.error("Favorites listener error:", error);
    }
  });
};

export const favoritesService = {
  subscribe: (listener) => {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },

  // Get all favorites from AsyncStorage
  getAll: async () => {
    try {
      const favorites = await AsyncStorage.getItem(FAVORITES_KEY);
      return favorites ? JSON.parse(favorites) : [];
    } catch (error) {
      console.error("Error getting favorites:", error);
      return [];
    }
  },

  // Add a song to favorites with timestamp
  add: async (song) => {
    try {
      const favorites = await favoritesService.getAll();
      if (!favorites.some((fav) => fav.id === song.id)) {
        const songWithDate = {
          ...song,
          dateAdded: Date.now(), // Add timestamp
          isFavorite: true,
        };
        favorites.push(songWithDate);
        await AsyncStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites));
        notifyListeners(favorites);
      }
      return favorites;
    } catch (error) {
      console.error("Error adding favorite:", error);
      return [];
    }
  },

  // Remove a song from favorites
  remove: async (songId) => {
    try {
      const favorites = await favoritesService.getAll();
      const updatedFavorites = favorites.filter((fav) => fav.id !== songId);
      await AsyncStorage.setItem(
        FAVORITES_KEY,
        JSON.stringify(updatedFavorites),
      );
      notifyListeners(updatedFavorites);
      return updatedFavorites;
    } catch (error) {
      console.error("Error removing favorite:", error);
      return [];
    }
  },

  // Check if a song is favorited
  isFavorited: async (songId) => {
    try {
      const favorites = await favoritesService.getAll();
      return favorites.some((fav) => fav.id === songId);
    } catch (error) {
      console.error("Error checking favorite:", error);
      return false;
    }
  },

  // Toggle favorite status
  toggle: async (song) => {
    try {
      const isFav = await favoritesService.isFavorited(song.id);
      if (isFav) {
        return await favoritesService.remove(song.id);
      } else {
        return await favoritesService.add(song);
      }
    } catch (error) {
      console.error("Error toggling favorite:", error);
      return [];
    }
  },

  // Get favorite by ID
  getById: async (songId) => {
    try {
      const favorites = await favoritesService.getAll();
      return favorites.find((fav) => fav.id === songId);
    } catch (error) {
      console.error("Error getting favorite by ID:", error);
      return null;
    }
  },

  // Clear all favorites
  clear: async () => {
    try {
      await AsyncStorage.removeItem(FAVORITES_KEY);
      notifyListeners([]);
      return [];
    } catch (error) {
      console.error("Error clearing favorites:", error);
      return [];
    }
  },

  // Get count of favorites
  getCount: async () => {
    try {
      const favorites = await favoritesService.getAll();
      return favorites.length;
    } catch (error) {
      console.error("Error getting favorites count:", error);
      return 0;
    }
  },

  // Get recently added favorites
  getRecent: async (limit = 10) => {
    try {
      const favorites = await favoritesService.getAll();
      return favorites
        .sort((a, b) => b.dateAdded - a.dateAdded)
        .slice(0, limit);
    } catch (error) {
      console.error("Error getting recent favorites:", error);
      return [];
    }
  },
};
