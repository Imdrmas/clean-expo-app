import { Album } from "../types/album";

// services/CloudDataService.ts
const BASE_URL = "https://storage.googleapis.com/sudantunes-songs";
const ALBUMS_URL = `${BASE_URL}/albums.json`;
const CARDS_URL = `${BASE_URL}/cards.json`;

class CloudDataService {
  private static instance: CloudDataService;
  
  static getInstance() {
    if (!CloudDataService.instance) {
      CloudDataService.instance = new CloudDataService();
    }
    return CloudDataService.instance;
  }

  async fetchAlbums(): Promise<Album[]> {
    try {
      console.log("🌐 Fetching albums from Cloud Storage...");
      const response = await fetch(ALBUMS_URL);
      const data = await response.json();
      
      const albumsObj = data.albums || data;
   const albumsList = Object.values(albumsObj) as Album[];
      
      console.log(`✅ Loaded ${albumsList.length} albums`);
      return albumsList;
    } catch (error) {
      console.error("Error fetching albums:", error);
      return [];
    }
  }


}

export const cloudData = CloudDataService.getInstance();