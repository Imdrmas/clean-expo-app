// hooks/useFirebaseCards.ts
import { useState, useEffect } from 'react';
import { db } from '../config/firebase';
import { collection, query, where, orderBy, getDocs } from 'firebase/firestore';
import { CardData } from '../types/card.types';

export const useFirebaseCards = () => {
  const [cards, setCards] = useState<CardData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchCards();
  }, []);

  const fetchCards = async () => {
    try {
      setLoading(true);
      const cardsCollection = collection(db, 'cards');
      const q = query(
        cardsCollection,
        where('active', '==', true),
        orderBy('order', 'asc')
      );
      
      const querySnapshot = await getDocs(q);
      const cardsData: CardData[] = [];
      
      querySnapshot.forEach((doc) => {
        cardsData.push({
          id: doc.id,
          ...doc.data() as Omit<CardData, 'id'>
        });
      });
      
      setCards(cardsData);
      setError(null);
    } catch (err) {
      setError('Failed to load cards');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return { cards, loading, error, refetch: fetchCards };
};