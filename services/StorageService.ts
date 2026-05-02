// services/StorageService.ts - Using AsyncStorage only
import AsyncStorage from "@react-native-async-storage/async-storage";

class StorageService {
  private static instance: StorageService;

  static getInstance() {
    if (!StorageService.instance) {
      StorageService.instance = new StorageService();
    }
    return StorageService.instance;
  }

  async saveAlbums(albums: any[]): Promise<void> {
    try {
      const data = JSON.stringify(albums);
      await AsyncStorage.setItem("music_app_albums", data);
      console.log(`💾 Saved ${albums.length} albums to cache`);
    } catch (error) {
      console.error("Error saving albums:", error);
    }
  }

  async loadAlbums(): Promise<any[] | null> {
    try {
      const data = await AsyncStorage.getItem("music_app_albums");
      if (data) {
        return JSON.parse(data);
      }
    } catch (error) {
      console.error("Error loading albums:", error);
    }
    return null;
  }

  async saveCards(cards: any[]): Promise<void> {
    try {
      await AsyncStorage.setItem("music_app_cards", JSON.stringify(cards));
    } catch (error) {
      console.error("Error saving cards:", error);
    }
  }

  async loadCards(): Promise<any[] | null> {
    try {
      const data = await AsyncStorage.getItem("music_app_cards");
      if (data) {
        return JSON.parse(data);
      }
    } catch (error) {
      console.error("Error loading cards:", error);
    }
    return null;
  }

  async saveTimestamp(timestamp: number): Promise<void> {
    try {
      await AsyncStorage.setItem("music_app_timestamp", timestamp.toString());
    } catch (error) {
      console.error("Error saving timestamp:", error);
    }
  }

  async loadTimestamp(): Promise<number | null> {
    try {
      const data = await AsyncStorage.getItem("music_app_timestamp");
      if (data) {
        return parseInt(data, 10);
      }
    } catch (error) {
      console.error("Error loading timestamp:", error);
    }
    return null;
  }

  async clearCache(): Promise<void> {
    try {
      await AsyncStorage.multiRemove([
        "music_app_albums",
        "music_app_cards", 
        "music_app_timestamp"
      ]);
      console.log("🗑️ Cache cleared");
    } catch (error) {
      console.error("Error clearing cache:", error);
    }
  }
}

export const storage = StorageService.getInstance();