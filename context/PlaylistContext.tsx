// src/context/PlaylistContext.tsx
import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { createContext, useContext, useEffect, useState } from "react";

export interface Playlist {
  id: string;
  name: string;
  description?: string;
  coverImage?: string;
  backgroundColor?: string;
  gradientColors?: string[];
  backgroundType: "normal" | "gradient";
  songs: any[];
  createdAt: string;
}

interface PlaylistContextType {
  playlists: Playlist[];
  loading: boolean;
  createPlaylist: (
    playlist: Omit<Playlist, "id" | "createdAt">,
  ) => Promise<void>;
  updatePlaylist: (id: string, updates: Partial<Playlist>) => Promise<void>;
  deletePlaylist: (id: string) => Promise<void>;
  addSongToPlaylist: (playlistId: string, song: any) => Promise<void>;
  removeSongFromPlaylist: (playlistId: string, songId: string) => Promise<void>;
  getPlaylist: (id: string) => Playlist | undefined;
}

const PlaylistContext = createContext<PlaylistContextType | undefined>(
  undefined,
);

const STORAGE_KEY = "@playlists";

export const PlaylistProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [playlists, setPlaylists] = useState<Playlist[]>([]);
  const [loading, setLoading] = useState(true);

  // Load playlists from storage on mount
  useEffect(() => {
    loadPlaylists();
  }, []);

  const loadPlaylists = async () => {
    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEY);
      if (stored) {
        setPlaylists(JSON.parse(stored));
      } else {
        // Set demo data as default
        const demoPlaylists: Playlist[] = [
          {
            id: "1",
            name: "أغاني رومانسية",
            description: "أجمل الأغاني الرومانسية",
            backgroundType: "gradient",
            gradientColors: ["#FF3B30", "#AF52DE"],
            songs: [],
            createdAt: new Date().toISOString(),
          },
          {
            id: "2",
            name: "طاقة إيجابية",
            description: "أغاني تمنحك الطاقة والإيجابية",
            backgroundType: "normal",
            backgroundColor: "#34C759",
            songs: [],
            createdAt: new Date().toISOString(),
          },
          {
            id: "3",
            name: "تأمل وهدوء",
            description: "موسيقى هادئة للتأمل",
            backgroundType: "gradient",
            gradientColors: ["#007AFF", "#5AC8FA"],
            songs: [],
            createdAt: new Date().toISOString(),
          },
        ];
        setPlaylists(demoPlaylists);
        await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(demoPlaylists));
      }
    } catch (error) {
      console.error("Error loading playlists:", error);
    } finally {
      setLoading(false);
    }
  };

  const savePlaylists = async (newPlaylists: Playlist[]) => {
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(newPlaylists));
      setPlaylists(newPlaylists);
    } catch (error) {
      console.error("Error saving playlists:", error);
    }
  };

  const createPlaylist = async (
    playlistData: Omit<Playlist, "id" | "createdAt">,
  ) => {
    const newPlaylist: Playlist = {
      ...playlistData,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
    };

    const updatedPlaylists = [...playlists, newPlaylist];
    await savePlaylists(updatedPlaylists);
  };

  const updatePlaylist = async (id: string, updates: Partial<Playlist>) => {
    const updatedPlaylists = playlists.map((playlist) =>
      playlist.id === id ? { ...playlist, ...updates } : playlist,
    );
    await savePlaylists(updatedPlaylists);
  };

  const deletePlaylist = async (id: string) => {
    const updatedPlaylists = playlists.filter((playlist) => playlist.id !== id);
    await savePlaylists(updatedPlaylists);
  };

  const addSongToPlaylist = async (playlistId: string, song: any) => {
    const updatedPlaylists = playlists.map((playlist) =>
      playlist.id === playlistId
        ? {
            ...playlist,
            songs: [...playlist.songs, { ...song, addedAt: Date.now() }],
          }
        : playlist,
    );
    await savePlaylists(updatedPlaylists);
  };

  const removeSongFromPlaylist = async (playlistId: string, songId: string) => {
    const updatedPlaylists = playlists.map((playlist) =>
      playlist.id === playlistId
        ? {
            ...playlist,
            songs: playlist.songs.filter((song) => song.id !== songId),
          }
        : playlist,
    );
    await savePlaylists(updatedPlaylists);
  };

  const getPlaylist = (id: string) => {
    return playlists.find((playlist) => playlist.id === id);
  };

  return (
    <PlaylistContext.Provider
      value={{
        playlists,
        loading,
        createPlaylist,
        updatePlaylist,
        deletePlaylist,
        addSongToPlaylist,
        removeSongFromPlaylist,
        getPlaylist,
      }}
    >
      {children}
    </PlaylistContext.Provider>
  );
};

export const usePlaylists = () => {
  const context = useContext(PlaylistContext);
  if (context === undefined) {
    throw new Error("usePlaylists must be used within a PlaylistProvider");
  }
  return context;
};
