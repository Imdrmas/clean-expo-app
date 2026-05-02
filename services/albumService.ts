// services/albumService.ts
import { get, getDatabase, ref } from "firebase/database";

export interface Album {
  id: string;
  title: string;
  artist?: string;
  artistName?: string;
  source: string;
  imageUrl?: string;
  coverImage?: string;
  image?: string;
  tracks: any[];
  [key: string]: any;
}

export const fetcheAllAlbums = async (): Promise<Album[]> => {
  try {
    console.log("🔍 fetcheAllAlbums called");
    const db = getDatabase();
    const dbRef = ref(db, "albums");
    const snapshot = await get(dbRef);

    if (!snapshot.exists()) {
      console.log("❌ No data found in 'albums'");
      return [];
    }

    const data = snapshot.val();

    // 🔥 All categories from your Firebase
    const collections = [
      "abuelsid",
      "al-kabli",
      "elhagiba",
      "elhoot",
      "elhootawd",
      "madih",
      "moataz-sabahi",
      "muhammad-al-amin",
      "mohammed-wardi",
      "naderkhader",
      "youngartists",
      "taha-suleiman",
      "tambour",
      "girlssongs",
      "insaf-madany",
      "nada-qalaa",
      "first-generation",
      "eighties-generation",
      "miscellaneous",
      "rap-sudan",
      "kordofan-songs",
      "newsongs",
      "archive",
    ];

    let allAlbumsArray: Album[] = [];

    const extractAlbums = (obj: any) => {
      if (!obj || typeof obj !== "object") return;

      // Extract matching categories
      collections.forEach((key) => {
        if (Array.isArray(obj[key])) {
          console.log(
            `📀 Found collection: ${key} with ${obj[key].length} items`,
          );

          const items = obj[key].map((album: any, idx: number) => {
            const randomAlbumSuffix = Math.random().toString(36).slice(2, 8);
            return {
              ...album,
              id:
                album.id ||
                `${key}-${album.title?.replace(/\s+/g, "-") || "no-title"}-${idx}-${randomAlbumSuffix}`,
              source: key,
              artist: album.artist || album.artistName || key,
              tracks: (album.tracks || []).map((track: any, tIdx: number) => ({
                ...track,
                id:
                  track.id ||
                  `${key}-${idx}-track-${tIdx}-${Math.random().toString(36).slice(2, 8)}`,
              })),
            };
          });
          allAlbumsArray.push(...items);
        }
      });

      // Go deeper (handle nested Firebase)
      Object.values(obj).forEach((val) => {
        if (typeof val === "object") {
          extractAlbums(val);
        }
      });
    };

    // Run extraction
    extractAlbums(data);

    console.log(`📊 Total albums found: ${allAlbumsArray.length}`);

    // Filter valid albums
    const validAlbums = allAlbumsArray.filter(
      (album) =>
        album &&
        album.tracks &&
        Array.isArray(album.tracks) &&
        album.tracks.length > 0,
    );

    console.log(`✅ Valid albums: ${validAlbums.length}`);
    return validAlbums;
  } catch (err) {
    console.error("❌ Error fetching albums:", err);
    return [];
  }
};
