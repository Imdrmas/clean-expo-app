// context/AlbumContext.tsx
import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { cloudData } from "../services/CloudDataService";
import { Album } from "../types/album";

export interface Card {
  id: string;
  imageUrl: string;
  route: string;
  title: string;
  description: string;
  cardHeight: number;
}

interface AlbumContextType {
  albums: Album[];
  cards: Card[];
  loading: boolean;
  error: string | null;
  lastUpdated: Date | null;
  refresh: () => Promise<void>;
  getAlbumById: (id: string) => Album | undefined;
  getAlbumsBySource: (source: string) => Album[];
  getRandomAlbums: (count: number) => Album[];
}

const AlbumContext = createContext<AlbumContextType | undefined>(undefined);

export const useAlbums = () => {
  const context = useContext(AlbumContext);
  if (!context) {
    throw new Error("useAlbums must be used within an AlbumProvider");
  }
  return context;
};

// Cache keys
const CACHE_KEY_ALBUMS = "@music_app_albums";
const CACHE_KEY_CARDS = "@music_app_cards";
const CACHE_KEY_DATE = "@music_app_date";

export const AlbumProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [albums, setAlbums] = useState<Album[]>([]);
  const [cards, setCards] = useState<Card[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  const isMounted = useRef(true);

  useEffect(() => {
    isMounted.current = true;
    return () => {
      isMounted.current = false;
    };
  }, []);

  // Load from cache
  const loadFromCache = useCallback(async () => {
    try {
      const [cachedAlbums, cachedCards, cachedDate] = await Promise.all([
        AsyncStorage.getItem(CACHE_KEY_ALBUMS),
        AsyncStorage.getItem(CACHE_KEY_CARDS),
        AsyncStorage.getItem(CACHE_KEY_DATE),
      ]);

      let hasData = false;

      if (cachedAlbums) {
        const parsed = JSON.parse(cachedAlbums);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setAlbums(parsed);
          hasData = true;
          console.log(`📦 Loaded ${parsed.length} albums from cache`);
        }
      }

      if (cachedCards) {
        const parsed = JSON.parse(cachedCards);
        if (Array.isArray(parsed)) {
          setCards(parsed);
          hasData = true;
          console.log(`📦 Loaded ${parsed.length} cards from cache`);
        }
      }

      if (cachedDate) {
        setLastUpdated(new Date(cachedDate));
      }

      return hasData;
    } catch (err) {
      console.log("⚠️ Failed to load from cache:", err);
      return false;
    }
  }, []);

  // Save to cache
  const saveToCache = useCallback(async (albumsData: Album[]) => {
    try {
      await Promise.all([
        AsyncStorage.setItem(CACHE_KEY_ALBUMS, JSON.stringify(albumsData)),
        AsyncStorage.setItem(CACHE_KEY_DATE, new Date().toISOString()),
      ]);
      console.log("💾 Saved to cache");
    } catch (err: any) {
      console.log("⚠️ Failed to save cache:", err);
    }
  }, []);

  // Main load function
  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      
      // Check cache first
      const hasCache = await loadFromCache();
      
      if (hasCache) {
        setLoading(false);
        // Refresh albums in the background
        cloudData.fetchAlbums().then(freshAlbums => {
          if (isMounted.current && freshAlbums.length > 0) {
            setAlbums(freshAlbums);
            setLastUpdated(new Date());
            saveToCache(freshAlbums);
            console.log(`✅ Background refreshed ${freshAlbums.length} albums`);
          }
        });
      }
      
      // Fetch fresh data from Cloud Storage
      console.log("🌐 Fetching fresh data from Cloud Storage...");
      
      const freshAlbums = await cloudData.fetchAlbums();
      
      if (isMounted.current && freshAlbums.length > 0) {
        setAlbums(freshAlbums);
        setLastUpdated(new Date());
        await saveToCache(freshAlbums);
        console.log(`✅ Loaded ${freshAlbums.length} fresh albums`);
      }
      
      setLoading(false);
    } catch (err: any) {
      console.error("❌ Error loading data:", err);
      setError(err.message || "Failed to load data");
      setLoading(false);
    }
  }, [loadFromCache, saveToCache]);

  // Refresh function
  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      await AsyncStorage.multiRemove([CACHE_KEY_ALBUMS, CACHE_KEY_CARDS, CACHE_KEY_DATE]);
      
      const freshAlbums = await cloudData.fetchAlbums();
      
      if (isMounted.current) {
        setAlbums(freshAlbums);
        setLastUpdated(new Date());
        await saveToCache(freshAlbums);
      }
    } catch (err: any) {
      console.error("Refresh error:", err);
      setError(err.message || "Failed to refresh");
    } finally {
      setLoading(false);
    }
  }, [saveToCache]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const getAlbumById = useCallback(
    (id: string) => albums.find(album => album.id === id),
    [albums]
  );

  const getAlbumsBySource = useCallback(
    (source: string) => albums.filter(album => album.source === source),
    [albums]
  );

  const getRandomAlbums = useCallback(
    (count: number) => {
      const shuffled = [...albums];
      for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
      }
      return shuffled.slice(0, count);
    },
    [albums]
  );

  return (
    <AlbumContext.Provider
      value={{
        albums,
        cards,
        loading,
        error,
        lastUpdated,
        refresh,
        getAlbumById,
        getAlbumsBySource,
        getRandomAlbums,
      }}
    >
      {children}
    </AlbumContext.Provider>
  );
};