// services/DataService.ts
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Album } from "../types/album";

interface Card {
  id: string;
  imageUrl: string;
  route: string;
  title: string;
  description: string;
  cardHeight: number;
}

const ALBUMS_URL =
  "https://storage.googleapis.com/sudantunes-songs/albums.json";
const CARDS_URL = "https://storage.googleapis.com/sudantunes-cards/cards.json";
const CACHE_VERSION = "2";

class DataService {
  private static instance: DataService;

  static getInstance() {
    if (!DataService.instance) {
      DataService.instance = new DataService();
    }
    return DataService.instance;
  }

  async fetchAlbums(): Promise<Album[]> {
    try {
      // Check cache first
      const cached = await AsyncStorage.getItem(`albums_v${CACHE_VERSION}`);
      if (cached) {
        console.log("📦 Albums from cache");
        return JSON.parse(cached);
      }

      // Download from CDN (very fast!)
      console.log("🌐 Downloading albums from CDN...");
      const response = await fetch(ALBUMS_URL);
      const data = await response.json();

      // Save to cache
      await AsyncStorage.setItem(
        `albums_v${CACHE_VERSION}`,
        JSON.stringify(data),
      );

      return data;
    } catch (error) {
      console.error("Error fetching albums:", error);
      return [];
    }
  }

  async fetchCards(): Promise<Card[]> {
    try {
      const cached = await AsyncStorage.getItem(`cards_v${CACHE_VERSION}`);
      if (cached) {
        return JSON.parse(cached);
      }

      const response = await fetch(CARDS_URL);
      const data = await response.json();
      await AsyncStorage.setItem(
        `cards_v${CACHE_VERSION}`,
        JSON.stringify(data),
      );

      return data;
    } catch (error) {
      console.error("Error fetching cards:", error);
      return [];
    }
  }

  // Preload all data (call on app start)
  async preloadAll(): Promise<{ albums: Album[]; cards: Card[] }> {
    const [albums, cards] = await Promise.all([
      this.fetchAlbums(),
      this.fetchCards(),
    ]);
    return { albums, cards };
  }
}

export const dataService = DataService.getInstance();
