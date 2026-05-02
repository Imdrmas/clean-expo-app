// services/firebaseService.ts - Add more logging
import { collection, getDocs, orderBy, query, where } from "firebase/firestore";
import { db } from "../config/firebase";
import { CardData } from "../types/card.types";

export class FirebaseService {
  static async getCardByRoute(route: string): Promise<CardData | null> {
    try {
      console.log("Fetching card with route:", route);

      const cardsCollection = collection(db, "cards");
      const q = query(cardsCollection, where("route", "==", route));
      const querySnapshot = await getDocs(q);

      console.log("Query snapshot size:", querySnapshot.size);

      if (!querySnapshot.empty) {
        const doc = querySnapshot.docs[0];
        console.log("Card found:", doc.id, doc.data());
        return {
          id: doc.id,
          ...(doc.data() as Omit<CardData, "id">),
        };
      } else {
        console.log("No card found with route:", route);
        return null;
      }
    } catch (error) {
      console.error("Error fetching card by route:", error);
      throw error;
    }
  }

  static async getAllCards(): Promise<CardData[]> {
    try {
      console.log("Fetching all cards...");
      const cardsCollection = collection(db, "cards");
      const q = query(
        cardsCollection,
        where("active", "==", true),
        orderBy("order", "asc"),
      );

      const querySnapshot = await getDocs(q);
      console.log("Total cards found:", querySnapshot.size);

      const cards: CardData[] = [];
      querySnapshot.forEach((doc) => {
        console.log("Card data:", doc.id, doc.data());
        cards.push({
          id: doc.id,
          ...(doc.data() as Omit<CardData, "id">),
        });
      });

      return cards;
    } catch (error) {
      console.error("Error fetching all cards:", error);
      throw error;
    }
  }

 static fetchAllAlbums = async () => {
  try {
    const albumsRef = collection(db, "albums");
    const snapshot = await getDocs(albumsRef);
    
    const albums = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));
    
    return albums;
  } catch (error) {
    console.error(error);
    return [];
  }
};
}
