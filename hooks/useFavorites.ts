import { useState, useEffect, useCallback } from "react";
import { favoritesService } from "../services/favoritesService";
import AsyncStorage from "@react-native-async-storage/async-storage";

export type Song = {
  id: string;
  title?: string;
  artist?: string;
  isFavorite?: boolean;
  dateAdded?: number;
  [key: string]: any;
};

export function useFavorites() {
  const [favorites, setFavorites] = useState<Song[]>([]);
  const [loading, setLoading] = useState(true);

  // Load favorites on mount
  useEffect(() => {
    refreshFavorites();

    const unsubscribe = favoritesService.subscribe(
      (updatedFavorites: Song[]) => {
        setFavorites(updatedFavorites || []);
      },
    );

    return () => {
      unsubscribe();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const refreshFavorites = useCallback(async () => {
    try {
      setLoading(true);
      const allFavorites = await favoritesService.getAll();
      setFavorites(allFavorites || []);
    } catch (error) {
      console.error("Error loading favorites:", error);
      setFavorites([]);
    } finally {
      setLoading(false);
    }
  }, []);

  const toggleFavorite = useCallback(
    async (song: Song) => {
      try {
        const result = await favoritesService.toggle(song);
        setFavorites(result || []);
        return result;
      } catch (error) {
        console.error("Error toggling favorite:", error);
        return favorites;
      }
    },
    [favorites],
  );

  const addFavorite = useCallback(
    async (song: Song) => {
      try {
        const result = await favoritesService.add(song);
        setFavorites(result || []);
        return result;
      } catch (error) {
        console.error("Error adding favorite:", error);
        return favorites;
      }
    },
    [favorites],
  );

  const removeFavorite = useCallback(
    async (songId: string) => {
      try {
        const result = await favoritesService.remove(songId);
        setFavorites(result || []);
        return result;
      } catch (error) {
        console.error("Error removing favorite:", error);
        return favorites;
      }
    },
    [favorites],
  );

  const addMultipleFavorites = useCallback(
    async (songs: Song[]) => {
      try {
        let added = 0;
        const updatedFavorites = [...favorites];

        songs.forEach((song) => {
          if (!updatedFavorites.some((fav) => fav.id === song.id)) {
            const songWithDate = {
              ...song,
              dateAdded: Date.now(),
              isFavorite: true,
            };
            updatedFavorites.push(songWithDate);
            added++;
          }
        });

        if (added > 0) {
          try {
            await AsyncStorage.setItem(
              "music_favorites",
              JSON.stringify(updatedFavorites),
            );
          } catch (e) {
            console.warn("Could not persist favorites:", e);
          }
          setFavorites(updatedFavorites);
        }

        return added;
      } catch (error) {
        console.error("Error adding multiple favorites:", error);
        return 0;
      }
    },
    [favorites],
  );

  const isFavorited = useCallback(
    (songId: string) => {
      return favorites.some((fav) => fav.id === songId);
    },
    [favorites],
  );

  const clearAllFavorites = useCallback(async () => {
    try {
      const result = await favoritesService.clear();
      setFavorites(result || []);
      return result;
    } catch (error) {
      console.error("Error clearing favorites:", error);
      return favorites;
    }
  }, [favorites]);

  return {
    favorites,
    loading,
    toggleFavorite,
    addFavorite,
    removeFavorite,
    addMultipleFavorites,
    isFavorited,
    refreshFavorites,
    clearAllFavorites,
  };
}
