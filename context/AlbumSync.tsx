// context/AlbumSync.tsx
import React, { useEffect, useRef } from 'react';
import { useAlbums } from './AlbumContext';
import { useAudio } from './AudioContext';

export const AlbumSync: React.FC = () => {
  const { albums, loading } = useAlbums();
  const { updateAlbums } = useAudio();
  const hasSynced = useRef(false);

  useEffect(() => {
    // Synchroniser une fois quand les albums sont chargés
    if (!loading && albums.length > 0 && !hasSynced.current) {
      hasSynced.current = true;
      console.log(`[AlbumSync] Syncing ${albums.length} albums to AudioContext`);
      updateAlbums(albums);
    }
  }, [albums, loading, updateAlbums]);

  return null;
};