// Helper to convert AlbumContext Track to Song

// Utility to flatten nested albums structure
// src/context/AudioContext.tsx
/**
 * AudioContext - Global audio state management using react-native-track-player
 *
 * This context provides:
 * - Current song playback state
 * - Queue management with shuffle/repeat
 * - Playlist and liked songs management
 * - Volume and playback control
 * - Background playback integration
 *
 *
 */

import AsyncStorage from "@react-native-async-storage/async-storage";
import NetInfo from "@react-native-community/netinfo";
import * as FileSystem from "expo-file-system/legacy";
import * as MediaLibrary from "expo-media-library";
import React, {
  createContext,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { AppState, Linking, Platform, ToastAndroid } from "react-native";
import Colors from "../constants/Colors";
import { playlistManager } from "../js/playlistManager";
import { NotificationService } from "../services/notificationService";
import {
  Event,
  RepeatMode,
  setupPlayer,
  State,
  TrackPlayerAPI,
  useTrackPlayerEvents,
} from "../services/trackPlayerService";
import { Album } from "../types/album";

/* -------------------------------------------------------------------------- */
/*                                   Types                                    */
/* -------------------------------------------------------------------------- */

type Song = {
  path?: string;
  id?: string;
  title?: string;
  artist?: string;
  album?: string;
  url?: string;
  artwork?: string;
  poem?: string;
  poet?: string;
  composition?: string;
  isLiked?: boolean;
  isDownloaded?: boolean;
  duration?: number;
  image?: string; // For backward compatibility with older data
  imageUrl?: string; // For backward compatibility with older data
  albumId?: string; // Add albumId to track which album this song belongs to
  backgroundColor?: any; // Add backgroundColor for dynamic theming
};

type Playlist = {
  id: string;
  name: string;
  description?: string;
  songs: string[];
  created: Date;
};

type AudioContextType = {
  currentSong: Song | null;
  isPlaying: boolean;
  playbackPosition: number;
  duration: number;
  playlist: Song[];
  currentPlaylistId: string | null;
  likedSongs: string[];
  albums: Album[];
  playSong: (
    song: Song,
    playlistId?: string,
    songList?: Song[],
  ) => Promise<void>;
  togglePlayPause: () => Promise<void>;
  seekTo: (seconds: number) => Promise<void>;
  skipToNext: () => Promise<void>;
  skipToPrevious: () => Promise<void>;
  playNext: () => Promise<void>;
  playPrevious: () => Promise<void>;
  toggleLike: (songId: string) => Promise<void>;
  toggleLikeSong: (songId: string) => Promise<boolean>;
  toggleLikeAll: (songIds: string[]) => Promise<void>;
  removeFromPlaylist: (playlistId: string, songId: string) => Promise<void>;
  deletePlaylist: (playlistId: string) => Promise<void>;
  downloadSong: (song: Song) => Promise<void>;
  deleteDownload: (songId: string) => Promise<void>;
  volume: number;
  setVolume: (v: number) => void;
  repeatMode: "none" | "one" | "all";
  setRepeatMode: (m: "none" | "one" | "all") => void;
  shuffle: boolean;
  setShuffle: (s: boolean) => void;
  lastSelectedAlbumId: string | null;
  setLastSelectedAlbumId: (id: string | null) => void;
  showMiniPlayer: boolean;
  toggleMiniPlayer: () => void;
  clearCurrentSong: () => Promise<void>;
  isLoading: boolean;
  allPlaylists: Playlist[];
  // ✅ AJOUTER CETTE LIGNE
  updateAlbums: (newAlbums: Album[]) => void;
};

const AudioContext = createContext<AudioContextType | undefined>(undefined);

export const useAudio = () => {
  const ctx = React.useContext(AudioContext);
  if (!ctx) throw new Error("useAudio must be used within AudioProvider");
  return ctx;
};

/* -------------------------------------------------------------------------- */
/*                               Provider                                     */
/* -------------------------------------------------------------------------- */

export const AudioProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [currentSong, setCurrentSong] = useState<Song | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playbackPosition, setPlaybackPosition] = useState(0);
  const [duration, setDuration] = useState(0);
  const [playlist, setPlaylist] = useState<Song[]>([]);
  const [currentPlaylistId, setCurrentPlaylistId] = useState<string | null>(
    null,
  );
  const [likedSongs, setLikedSongs] = useState<string[]>([]);
  const [playlists, setPlaylists] = useState<Playlist[]>([]);
  const [volume, setVolume] = useState(1);
  const [repeatMode, setRepeatMode] = useState<"none" | "one" | "all">("all");
  const [shuffle, setShuffle] = useState(false);
  const [lastSelectedAlbumId, setLastSelectedAlbumId] = useState<string | null>(
    null,
  );
  const [showMiniPlayer, setShowMiniPlayer] = useState(false);
  const [isPlayerReady, setIsPlayerReady] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [albums, setAlbums] = useState<Album[]>([]);
  const [albumsLoading, setAlbumsLoading] = useState(true);

  const [externalAlbums, setExternalAlbums] = useState<Album[]>([]);

  const updateAlbums = useCallback((newAlbums: Album[]) => {
    setAlbums(newAlbums);
    setAlbumsLoading(false);
  }, []);

  // Refs for current state access
  const playlistRef = useRef<Song[]>([]);
  const currentPlaylistIdRef = useRef<string | null>(null);
  const shuffleRef = useRef(shuffle);
  const repeatModeRef = useRef<"none" | "one" | "all">("all");
  const volumeRef = useRef(volume);
  const currentSongRef = useRef<Song | null>(null);
  const currentSongIdRef = useRef<string | null>(null);

  // Map our repeat mode to TrackPlayer RepeatMode
  const getTrackPlayerRepeatMode = (mode: "none" | "one" | "all") => {
    switch (mode) {
      case "none":
        return RepeatMode.Off;
      case "one":
        return RepeatMode.Track;
      case "all":
        return RepeatMode.Queue;
      default:
        return RepeatMode.Off;
    }
  };

  const parseDuration = (value: string | number | undefined | null): number => {
    if (typeof value === "number") return value;
    if (!value) return 0;
    const parts = String(value).split(":").map(Number);
    if (parts.length === 2) return parts[0] * 60 + parts[1];
    if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
    return Number(value) || 0;
  };

  // Fixed normalize function for your data structure
  // Replace your normalizeNestedAlbums function with this more flexible version
  const normalizeNestedAlbums = (albumsArr: any[]): Album[] => {
    // Helper to convert AlbumContext Track to Song
    // trackToSong replaced by explicit object as requested
    let result: Album[] = [];

    if (!Array.isArray(albumsArr)) {
      console.log("[AudioContext] albumsArr is not an array");
      return result;
    }

    // Loop through each item in the albums array
    for (const item of albumsArr) {
      if (item && typeof item === "object") {
        // Check if this item directly has an 'albums' property (Firestore structure)
        if (item.albums && Array.isArray(item.albums)) {
          for (const album of item.albums) {
            if (album && album.id) {
              result.push(normalizeSingleAlbum(album, "direct"));
            }
          }
          continue;
        }

        // Get all keys in this object (like "young-artists", "elhoot", etc.)
        const categoryKeys = Object.keys(item);
        let hasProcessedCategories = false;

        for (const categoryKey of categoryKeys) {
          const categoryData = item[categoryKey];

          // Check if this category contains an array of albums
          if (Array.isArray(categoryData)) {
            // Process each album in this category
            for (const album of categoryData) {
              if (album && album.id) {
                result.push(normalizeSingleAlbum(album, categoryKey));
              }
            }
            hasProcessedCategories = true;
          }
        }

        // If no categories found but item has id and tracks, it might be a direct album object
        if (!hasProcessedCategories && item.id && item.tracks) {
          console.log(
            `[AudioContext] Processing direct album: ${item.title || item.id}`,
          );
          result.push(normalizeSingleAlbum(item, "direct"));
        }
      }
    }

    console.log(
      `[AudioContext] Normalization complete. Found ${result.length} albums`,
    );
    return result;
  };

  // Helper function to normalize a single album
  const normalizeSingleAlbum = (album: any, source: string): Album => {
    const normalizedAlbum: Album = {
      id: album.id,
      title: album.title || "بدون عنوان",
      artist: album.artist || "",
      image: album.image || null,
      backgroundColor: album.backgroundColor || Colors.dark.highlight,
      released: album.released || 0,
      source: source,
      tracks: [],
      description: album.description || "",
    };

    // Process tracks
    if (Array.isArray(album.tracks)) {
      normalizedAlbum.tracks = album.tracks.map((track: any, idx: number) => ({
        id: track.id || `${album.id}-track-${idx + 1}`,
        title: track.title || "بدون عنوان",
        artist: track.artist || album.artist || "",
        album: normalizedAlbum.title,
        duration: parseDuration(track.duration || track.time || "0:00"),
        path: track.path || track.url,
        poet: track.poet || track.poem,
        composition: track.composition,
        image: track.image || album.image,
      }));
    }

    return normalizedAlbum;
  };

  // Update refs when state changes
  useEffect(() => {
    playlistRef.current = playlist;
  }, [playlist]);

  useEffect(() => {
    currentPlaylistIdRef.current = currentPlaylistId;
  }, [currentPlaylistId]);

  useEffect(() => {
    shuffleRef.current = shuffle;

    const applyShuffle = async () => {
      if (!isPlayerReady) return;

      try {
        // Check if there's a queue before setting shuffle
        const queue = await TrackPlayerAPI.getQueue();
        if (queue.length === 0) {
          return;
        }

        await TrackPlayerAPI.setShuffleMode(shuffle);
      } catch (error) {
        console.log(
          "[AudioContext] Shuffle mode not supported or error:",
          error,
        );
        // Non-critical error, don't show to user
      }
    };

    applyShuffle();
  }, [shuffle, isPlayerReady]); // Remove playlist dependency

  useEffect(() => {
    repeatModeRef.current = repeatMode;
    if (isPlayerReady) {
      TrackPlayerAPI.setRepeatMode(getTrackPlayerRepeatMode(repeatMode)).catch(
        (err) => console.error("[AudioContext] setRepeatMode error:", err),
      );
    }
  }, [repeatMode, isPlayerReady]);

  useEffect(() => {
    volumeRef.current = volume;
    if (isPlayerReady) {
      TrackPlayerAPI.setVolume(volume).catch((err) =>
        console.error("[AudioContext] setVolume error:", err),
      );
    }
  }, [volume, isPlayerReady]);

  useEffect(() => {
    currentSongRef.current = currentSong;
    currentSongIdRef.current = currentSong?.id || null;
  }, [currentSong]);

  // Track Player Events
  const handleTrackPlayerEvents = useCallback(
    async (event: any) => {
      try {
        if (!isPlayerReady) {
          // Ignore events before player is ready
          return;
        }

        switch (event.type) {
          case Event.PlaybackState:
            setIsPlaying(event.state === State.Playing);
            break;

          case Event.PlaybackProgressUpdated:
            setPlaybackPosition(event.position);
            setDuration(event.duration);
            break;

          case Event.PlaybackQueueEnded:
            // TrackPlayer handles auto-play natively
            break;

          case Event.PlaybackActiveTrackChanged:
            // Update current song when track changes
            try {
              // Try to use track from event first, otherwise fetch it
              let track = event.track;
              if (!track) {
                track = await TrackPlayerAPI.getCurrentTrack();
              }
              if (track) {
                setCurrentSong({
                  id: track.id,
                  title: track.title,
                  artist: track.artist,
                  album: track.album,
                  artwork: track.artwork || track.image,
                  duration: track.duration,
                  path: track.url,
                });
              }
            } catch (error) {
              console.error("Error updating current track:", error);
            }
            break;
        }
      } catch (error) {
        console.error("[AudioContext] Event handler error:", error);
      }
    },
    [isPlayerReady],
  );

  // ⚠️ IMPORTANT: useTrackPlayerEvents must be called unconditionally (React hooks rule)
  // But handlers are safe because they check event types and have try-catch
  useTrackPlayerEvents(
    [
      Event.PlaybackState,
      Event.PlaybackProgressUpdated,
      Event.PlaybackQueueEnded,
      Event.PlaybackActiveTrackChanged,
    ],
    handleTrackPlayerEvents,
  );

  // Initialize Track Player
  useEffect(() => {
    let isMounted = true;

    const setup = async () => {
      // Only proceed if we're still mounted and app is active
      if (!isMounted || AppState.currentState !== "active") {
        return;
      }

      try {
        // Setup player (won't reinitialize if already setup)
        try {
          await setupPlayer();
        } catch (error: any) {
          // Ignore "already initialized" error and activity errors
          const msg = error?.message || "";
          if (
            msg.includes("already been initialized") ||
            msg.includes("activity is no longer available") ||
            msg.includes("ExpoKeepAwake")
          ) {
            // Silently ignore
          } else {
            throw error;
          }
        }

        if (!isMounted) return;

        await NotificationService.requestPermissions();

        if (!isMounted) return;

        // Check and reschedule notifications if needed
        await NotificationService.checkAndReschedule();

        if (!isMounted) return;

        await loadStorage();
        await playlistManager.initialize();
        setLikedSongs(playlistManager.getLikedSongs());
        setPlaylists(playlistManager.getAllPlaylists());

        // Mark player as ready
        setIsPlayerReady(true);

        // ✅ RESTORE CURRENT STATE from TrackPlayer (with error handling)
        try {
          const currentTrack = await TrackPlayerAPI.getCurrentTrack();
          if (currentTrack && isMounted) {
            const queue = await TrackPlayerAPI.getQueue();
            const state = await TrackPlayerAPI.getState();
            const position = await TrackPlayerAPI.getPosition();
            const trackDuration = await TrackPlayerAPI.getDuration();

            if (queue.length > 0 && isMounted) {
              setCurrentSong({
                id: currentTrack.id,
                title: currentTrack.title,
                artist: currentTrack.artist,
                album: currentTrack.album,
                artwork:
                  typeof currentTrack.image === "string"
                    ? currentTrack.image
                    : undefined,
                duration: currentTrack.duration,
                path: currentTrack.url,
              });
              setPlaylist(
                queue.map((t) => ({
                  id: t.id,
                  title: t.title,
                  artist: t.artist,
                  album: t.album,
                  image: typeof t.image === "string" ? t.image : undefined,
                  duration: t.duration,
                  path: t.url,
                })),
              );
              setIsPlaying(state === State.Playing);
              setPlaybackPosition(position);
              setDuration(trackDuration);
              setShowMiniPlayer(true);
            }
          }
        } catch (error: any) {
          // No track currently playing, this is fine
          console.log(
            "[AudioContext] No active track to restore:",
            error?.message || error,
          );
        }
      } catch (error: any) {
        // Silently handle activity-related errors
        if (
          error?.message?.includes("activity is no longer available") ||
          error?.message?.includes("ExpoKeepAwake")
        ) {
          console.log(
            "[AudioContext] Activity not available, will retry later",
          );
        } else {
          console.error("[AudioContext] Setup error:", error);
        }
      }
    };

    // Delay setup slightly to ensure activity is ready
    const timer = setTimeout(() => {
      setup();
    }, 100);

    return () => {
      isMounted = false;
      clearTimeout(timer);
    };
  }, []);

  // Check and reschedule notifications when app comes to foreground
  useEffect(() => {
    const subscription = AppState.addEventListener("change", (nextAppState) => {
      if (nextAppState === "active") {
        // App has come to the foreground, check notifications
        NotificationService.checkAndReschedule().catch((err) =>
          console.error("[AudioContext] Failed to check notifications:", err),
        );
      }
    });

    return () => {
      subscription.remove();
    };
  }, []);

  const loadStorage = async () => {
    const [liked, storedPlaylists] = await Promise.all([
      AsyncStorage.getItem("likedSongs"),
      AsyncStorage.getItem("playlists"),
    ]);
    if (liked) setLikedSongs(JSON.parse(liked));
    if (storedPlaylists) setPlaylists(JSON.parse(storedPlaylists));
  };

  const toggleMiniPlayer = () => {
    setShowMiniPlayer((prev) => !prev);
  };

  const clearCurrentSong = async () => {
    await TrackPlayerAPI.reset();
    setCurrentSong(null);
    setIsPlaying(false);
    setPlaybackPosition(0);
    setShowMiniPlayer(false);
  };

  /* -------------------------------------------------------------------------- */
  /*                          URL Encoding Fixes                                */
  /* -------------------------------------------------------------------------- */

  // AudioContext.tsx - Version simplifiée
  const fixArabicUrlEncoding = (url: string): string => {
    if (!url) return url;

    let fixed = url;

    // Remplacer les espaces
    fixed = fixed.replace(/ /g, "%20");

    // Encoder les caractères spéciaux
    try {
      // Décoder d'abord pour éviter le double encodage
      const decoded = decodeURIComponent(fixed);
      fixed = encodeURI(decoded);
    } catch (e) {
      console.warn("Error encoding URL, using fallback encoding:", e);
      // Si erreur,
      //  encoder directement
      fixed = encodeURI(fixed);
    }

    return fixed;
  };

  const getSongAudioUrl = (song: Song): string => {
    let source = song.path || song.url || "";

    if (!source) return "";

    if (
      !source.startsWith("http") &&
      !source.startsWith("file://") &&
      source.startsWith("/")
    ) {
      source = `file://${source}`;
    }

    return fixArabicUrlEncoding(source);
  };

  // Only allow downloads from trusted domains
  const TRUSTED_DOMAINS = [
    "sudantunes.com",
    "firebasestorage.googleapis.com",
    "storage.googleapis.com",
    "songs.alrakoba.net",
    // Add more trusted domains as needed
  ];

  const validateAudioUrl = (url: string): boolean => {
    if (!url || !url.includes("://")) return false;
    // Allow local file URLs
    if (url.startsWith("file://")) return true;
    if (url.startsWith("http")) {
      try {
        const { hostname } = new URL(url);
        return TRUSTED_DOMAINS.some(
          (domain) => hostname === domain || hostname.endsWith("." + domain),
        );
      } catch {
        return false;
      }
    }
    return false;
  };

  /* -------------------------------------------------------------------------- */
  /*                             Core Playback Logic                            */
  /* -------------------------------------------------------------------------- */

  const saveRecentTrack = async (song: Song) => {
    try {
      const recentRaw = await AsyncStorage.getItem("recentTracks");
      let recentTracks = recentRaw ? JSON.parse(recentRaw) : [];

      // Create a track object with all necessary info
      const trackToSave = {
        id: song.id,
        title: song.title,
        artist: song.artist,
        album: song.album,
        path: song.path,
        url: song.url,
        artwork: typeof song.artwork === "string" ? song.artwork : undefined,
        duration: song.duration,
        poet: song.poet,
        composition: song.composition,
        timestamp: new Date().toISOString(),
      };

      // Remove duplicates (if song already exists)
      recentTracks = recentTracks.filter((track: any) => track.id !== song.id);

      // Add to beginning of array
      recentTracks.unshift(trackToSave);

      // Keep only last 50 tracks
      if (recentTracks.length > 50) {
        recentTracks = recentTracks.slice(0, 50);
      }

      await AsyncStorage.setItem("recentTracks", JSON.stringify(recentTracks));
    } catch (error) {
      console.error("[saveRecentTrack] Error:", error);
    }
  };

  const convertToTrackPlayerTrack = (
    song: Song,
    isDownloaded: boolean = false,
  ): any => {
    return {
      id: song.id,
      url: isDownloaded ? song.path || song.url : getSongAudioUrl(song),
      title: song.title || "Unknown Title",
      artist: song.artist || "Unknown Artist",
      album: song.album,
      image: typeof song.artwork === "string" ? song.artwork : undefined,
      duration: song.duration,
      headers: {},
    };
  };

  const playSong = async (
    song: Song,
    playlistId?: string,
    songList?: Song[],
    albumId?: string, // Add albumId parameter
  ) => {
    setIsLoading(true);
    try {
      // Ensure player is ready before attempting playback
      if (!isPlayerReady) {
        console.warn("[playSong] Player not ready yet");
        ToastAndroid.show("جاري تحميل المشغل...", ToastAndroid.SHORT);
        return;
      }
      console.log("PATH:", song.path);
      console.log("URL:", song.url);

      // Hide mini player initially
      setShowMiniPlayer(false);

      let finalSongList: Song[] = [];
      let targetSong = song;
      let isDownloaded = false;
      let localUri: string | null = null;

      // Recover source URL/path for old recent items that were saved without it.
      if (!targetSong.path && !targetSong.url) {
        let fallbackSong: Song | undefined;
        for (const album of albums) {
          const found = album.tracks.find(
            (track: any) => track.id === targetSong.id,
          );
          if (found) {
            fallbackSong = {
              id: found.id,
              title: found.title,
              artist: album.artist || found.artist,
              album: album.title,
              duration: parseDuration(found.duration),
              path: found.path,
              url: found.path,
              artwork: album.image,
              poet: found.poet,
              composition: found.composition,
              backgroundColor: album.backgroundColor,
            };
            break;
          }
        }
        if (fallbackSong) {
          targetSong = {
            ...fallbackSong,
            ...targetSong,
            path: targetSong.path || fallbackSong.path,
            url: targetSong.url || fallbackSong.url,
            artwork:
              typeof targetSong.artwork === "string"
                ? targetSong.artwork
                : typeof fallbackSong.artwork === "string"
                  ? fallbackSong.artwork
                  : undefined,
            backgroundColor: fallbackSong.backgroundColor,
            poet: fallbackSong.poet,
            composition: fallbackSong.composition,
          };
        }
      }

      /* ---------------- Local download check ---------------- */
      if (targetSong.id) {
        try {
          const downloads = JSON.parse(
            (await AsyncStorage.getItem("downloads")) || "{}",
          );
          const fileInfo = downloads[targetSong.id];
          if (fileInfo?.uri) {
            const file = await FileSystem.getInfoAsync(fileInfo.uri);
            if (file.exists && file.size && file.size > 10000) {
              localUri = fileInfo.uri;
              isDownloaded = true;
              targetSong = {
                ...targetSong,
                path: localUri ?? undefined,
                isDownloaded: true,
              };
            } else {
              try {
                await FileSystem.deleteAsync(fileInfo.uri, {
                  idempotent: true,
                });
                delete downloads[targetSong.id];
                await AsyncStorage.setItem(
                  "downloads",
                  JSON.stringify(downloads),
                );
              } catch {}
            }
          }
        } catch (e) {
          console.error("[playSong] Local file check error:", e);
        }
      }

      /* ---------------- URL handling ---------------- */
      const audioUri = getSongAudioUrl(targetSong);

      if (!audioUri) {
        console.error("[playSong] Missing audio URL", targetSong);
        ToastAndroid.show("رابط الأغنية مفقود", ToastAndroid.SHORT);
        throw new Error("INVALID_URL");
      }

      if (!isDownloaded && !validateAudioUrl(audioUri)) {
        console.error("[playSong] INVALID_URL:", {
          song: targetSong,
          audioUri,
        });
        let errorMsg = "رابط الأغنية غير صالح";
        if (!targetSong.path && !targetSong.url) {
          errorMsg = "لا يوجد رابط أو مسار للأغنية (بيانات ناقصة)";
        }
        ToastAndroid.show(errorMsg, ToastAndroid.LONG);
        throw new Error("INVALID_URL");
      }

      /* ---------------- SMART NETWORK FALLBACK ---------------- */
      if (!isDownloaded) {
        try {
          const netState = await NetInfo.fetch();
          if (!netState.isConnected || netState.isInternetReachable === false) {
            throw new Error("NO_NET");
          }
        } catch {
          const downloads = JSON.parse(
            (await AsyncStorage.getItem("downloads")) || "{}",
          );
          const local = downloads[targetSong.id!];
          if (local?.uri) {
            localUri = local.uri;
            isDownloaded = true;
            targetSong = {
              ...targetSong,
              path: localUri ?? undefined,
              isDownloaded: true,
            };
          } else {
            ToastAndroid.show(
              "لا يوجد إنترنت ولا نسخة محلية",
              ToastAndroid.LONG,
            );
            throw new Error("NO_NET_NO_LOCAL");
          }
        }
      }

      /* ---------------- Prepare playlist ---------------- */
      if (songList) {
        finalSongList = songList.map((s) => {
          if (typeof s === "string") {
            for (const album of albums) {
              const found = album.tracks.find((track: any) => track.id === s);
              if (found) {
                return {
                  id: found.id,
                  title: found.title,
                  artist: album.artist || found.artist,
                  album: album.title,
                  duration: parseDuration(found.duration),
                  path: found.path,
                  url: found.path,
                  artwork: album.image,
                  poet: found.poet,
                  composition: found.composition,
                };
              }
            }
            return { id: s } as Song;
          }
          return s;
        });
      } else {
        finalSongList = [targetSong];
      }

      // Keep only tracks that have a valid source; TrackPlayer rejects empty URLs.
      const playableSongList = finalSongList.filter((s) => {
        if (!s) return false;

        // If current target is downloaded, local file path can be used directly.
        if (isDownloaded && s.id === targetSong.id) {
          return !!(targetSong.path || targetSong.url);
        }

        return validateAudioUrl(getSongAudioUrl(s));
      });

      // If selected song itself is not playable, abort with a clear error path.
      const isTargetPlayable = playableSongList.some(
        (s) => s.id === targetSong.id,
      );
      if (!isTargetPlayable) {
        ToastAndroid.show("رابط الأغنية غير صالح", ToastAndroid.SHORT);
        throw new Error("INVALID_URL");
      }

      setPlaylist(playableSongList);
      playlistRef.current = playableSongList;

      if (playlistId) {
        setCurrentPlaylistId(playlistId);
        currentPlaylistIdRef.current = playlistId;
      }

      /* ---------------- Convert to Track Player tracks ---------------- */
      const tracks = playableSongList.map((s) =>
        convertToTrackPlayerTrack(
          s,
          s.id === targetSong.id ? isDownloaded : false,
        ),
      );

      // Find the index of the target song
      const startIndex = playableSongList.findIndex(
        (s) => s.id === targetSong.id,
      );

      /* ---------------- Reset and add tracks ---------------- */
      await TrackPlayerAPI.reset();
      await TrackPlayerAPI.add(tracks);

      /* ---------------- Start playing ---------------- */
      await TrackPlayerAPI.skip(startIndex >= 0 ? startIndex : 0);
      await TrackPlayerAPI.play();

      /* ---------------- Update current song ---------------- */
      // Find the album ID if not provided
      let finalAlbumId = albumId;
      if (!finalAlbumId && targetSong.id) {
        // Try to find which album this song belongs to
        const foundAlbum = albums.find(
          (album) =>
            Array.isArray(album.tracks) &&
            album.tracks.some((track: any) => track.id === targetSong.id),
        );
        if (foundAlbum) {
          finalAlbumId = foundAlbum.id;
        }
      }

      const updatedSong = {
        ...targetSong,
        isDownloaded,
        albumId: finalAlbumId, // Store the album ID
      };
      setCurrentSong(updatedSong);
      currentSongRef.current = updatedSong;
      currentSongIdRef.current = targetSong.id ?? null;

      // Save to recent tracks
      await saveRecentTrack(updatedSong);

      // Show mini player after successful playback start
      setShowMiniPlayer(true);

      /* ---------------- UI feedback ---------------- */
      ToastAndroid.show(
        isDownloaded ? "تشغيل محلي 🎵" : "جاري البث 🎵",
        ToastAndroid.SHORT,
      );
    } catch (error: any) {
      console.error("[playSong] Error:", error);

      // Don't show mini player on error
      setShowMiniPlayer(false);

      let errorMessage = "فشل التشغيل";
      if (error.message?.includes("404"))
        errorMessage = "الأغنية غير موجودة على السيرفر";
      else if (error.message?.includes("400"))
        errorMessage = "رابط الأغنية غير صالح";
      else if (error.message?.includes("NO_NET"))
        errorMessage = "لا يوجد اتصال بالإنترنت";
      else if (error.message?.includes("NO_NET_NO_LOCAL"))
        errorMessage = "لا يوجد إنترنت ولا نسخة محلية";
      else if (error.message?.includes("Unable to resolve host"))
        errorMessage = "مشكلة DNS أو شبكة";
      else if (error.message?.includes("timeout"))
        errorMessage = "انتهت مهلة الاتصال";

      ToastAndroid.show(errorMessage, ToastAndroid.LONG);
    } finally {
      setIsLoading(false);
    }
  };
  const togglePlayPause = async () => {
    if (!isPlayerReady) return;
    try {
      const state = await TrackPlayerAPI.getState();
      if (state === State.Playing) {
        await TrackPlayerAPI.pause();
      } else {
        await TrackPlayerAPI.play();
      }
    } catch (error) {
      console.error("togglePlayPause error:", error);
    }
  };

  const seekTo = async (seconds: number) => {
    if (!isPlayerReady) return;
    try {
      await TrackPlayerAPI.seekTo(seconds);
    } catch (error) {
      console.error("seekTo error:", error);
    }
  };

  const skipToNext = async () => {
    if (!isPlayerReady) return;
    try {
      await TrackPlayerAPI.skipToNext();
      // Update current song after skip
      const track = await TrackPlayerAPI.getCurrentTrack();
      if (track) {
        setCurrentSong({
          id: track.id,
          title: track.title,
          artist: track.artist,
          album: track.album,
          artwork:
            typeof track.artwork === "string" ? track.artwork : undefined,
          duration: track.duration,
          path: track.url,
          backgroundColor: track?.backgroundColor, // Preserve background color if available
        });
      }
    } catch (error) {
      console.error("skipToNext error:", error);
    }
  };

  const skipToPrevious = async () => {
    if (!isPlayerReady) return;
    try {
      const position = await TrackPlayerAPI.getPosition();

      if (position > 5) {
        await TrackPlayerAPI.seekTo(0);
      } else {
        await TrackPlayerAPI.skipToPrevious();
        // Update current song after skip
        const track = await TrackPlayerAPI.getCurrentTrack();
        if (track) {
          setCurrentSong({
            id: track.id,
            title: track.title,
            artist: track.artist,
            album: track.album,
            artwork: typeof track.image === "string" ? track.image : undefined,
            backgroundColor: track?.backgroundColor, // Preserve background color if available
            duration: track.duration,
            path: track.url,
          });
        }
      }
    } catch (error) {
      console.error("skipToPrevious error:", error);
    }
  };

  /* -------------------------------------------------------------------------- */
  /*                          Playlist Management                               */
  /* -------------------------------------------------------------------------- */

  const toggleLike = async (songId: string) => {
    const updated = likedSongs.includes(songId)
      ? likedSongs.filter((id) => id !== songId)
      : [...likedSongs, songId];

    setLikedSongs(updated);
    await AsyncStorage.setItem("likedSongs", JSON.stringify(updated));
  };

  const toggleLikeSong = async (songId: string) => {
    const isLiked = await playlistManager.toggleLikeSong(songId);
    setLikedSongs([...playlistManager.getLikedSongs()]);
    return isLiked;
  };

  const toggleLikeAll = async (songIds: string[]) => {
    const allLiked = songIds.every((id) => likedSongs.includes(id));
    let updated = [...likedSongs];

    if (allLiked) {
      updated = updated.filter((id) => !songIds.includes(id));
    } else {
      songIds.forEach((id) => {
        if (!updated.includes(id)) updated.push(id);
      });
    }

    setLikedSongs(updated);
    await AsyncStorage.setItem("likedSongs", JSON.stringify(updated));
  };

  const removeFromPlaylist = async (playlistId: string, songId: string) => {
    const updated = playlists.map((p) =>
      p.id === playlistId
        ? { ...p, songs: p.songs.filter((id) => id !== songId) }
        : p,
    );
    setPlaylists(updated);
    await AsyncStorage.setItem("playlists", JSON.stringify(updated));
  };

  const deletePlaylist = async (playlistId: string) => {
    const updated = playlists.filter((p) => p.id !== playlistId);
    setPlaylists(updated);
    await AsyncStorage.setItem("playlists", JSON.stringify(updated));
  };

  /* -------------------------------------------------------------------------- */
  /*                          Download Management                               */
  /* -------------------------------------------------------------------------- */

  const sanitizeFileName = (name: string) => {
    // Remove/replace characters not allowed in filenames
    return name
      .replace(/[/\\?%*:|"<>]/g, "_")
      .replace(/\s+/g, "_")
      .replace(/_+/g, "_")
      .substring(0, 50); // Limit length
  };

  const downloadSong = async (song: Song) => {
    if (Platform.OS === "web" || !song?.id) {
      ToastAndroid.show("التحميل غير متاح على هذا الجهاز", ToastAndroid.SHORT);
      return;
    }

    try {
      const audioUrl = getSongAudioUrl(song);
      if (!validateAudioUrl(audioUrl)) {
        ToastAndroid.show("رابط الأغنية غير صالح", ToastAndroid.SHORT);
        return;
      }

      const permission = await MediaLibrary.requestPermissionsAsync(true);
      if (!permission.granted) {
        ToastAndroid.show("يجب السماح بالوصول للوسائط!", ToastAndroid.LONG);
        if (!permission.canAskAgain) {
          setTimeout(() => Linking.openSettings(), 1500);
        }
        return;
      }

      // Use song title for filename, fallback to id if missing
      const safeTitle = song.title ? sanitizeFileName(song.title) : song.id;
      const fileUri = FileSystem.documentDirectory + `${safeTitle}.mp3`;
      ToastAndroid.show("جاري تحميل الأغنية...", ToastAndroid.SHORT);

      const download = await FileSystem.downloadAsync(audioUrl, fileUri);

      const stored = JSON.parse(
        (await AsyncStorage.getItem("downloads")) || "{}",
      );
      stored[song.id] = {
        uri: fileUri,
        title: song.title,
        artist: song.artist,
        downloadedAt: Date.now(),
      };
      await AsyncStorage.setItem("downloads", JSON.stringify(stored));

      try {
        const asset = await MediaLibrary.createAssetAsync(download.uri);
        await MediaLibrary.createAlbumAsync("MyAppMusic", asset, false);
      } catch (e) {
        console.warn("Could not add to media library:", e);
      }

      ToastAndroid.show("تم تحميل الأغنية بنجاح 🎵", ToastAndroid.SHORT);

      if (currentSongRef.current?.id === song.id) {
        setCurrentSong((prev) =>
          prev ? { ...prev, isDownloaded: true } : null,
        );
      }
    } catch (error: any) {
      console.error("Download failed:", error);
      ToastAndroid.show(
        `فشل التحميل: ${error.message || "خطأ غير معروف"}`,
        ToastAndroid.LONG,
      );
    }
  };

  const deleteDownload = async (songId: string) => {
    try {
      const stored = JSON.parse(
        (await AsyncStorage.getItem("downloads")) || "{}",
      );
      if (stored[songId]) {
        await FileSystem.deleteAsync(stored[songId].uri, { idempotent: true });
        delete stored[songId];
        await AsyncStorage.setItem("downloads", JSON.stringify(stored));
        ToastAndroid.show("تم حذف الأغنية المحملة", ToastAndroid.SHORT);

        if (currentSongRef.current?.id === songId) {
          setCurrentSong((prev) =>
            prev ? { ...prev, isDownloaded: false } : null,
          );
        }
      }
    } catch (error) {
      console.error("Delete download failed:", error);
      ToastAndroid.show("فشل حذف الأغنية", ToastAndroid.SHORT);
    }
  };

  /* -------------------------------------------------------------------------- */
  /*                                 Context                                    */
  /* -------------------------------------------------------------------------- */

  const contextValue: AudioContextType = {
    currentSong,
    isPlaying,
    playbackPosition,
    duration,
    playlist,
    currentPlaylistId,
    likedSongs,
    albums,
    playSong,
    togglePlayPause,
    seekTo,
    skipToNext,
    skipToPrevious,
    playNext: skipToNext,
    playPrevious: skipToPrevious,
    toggleLike,
    toggleLikeSong,
    toggleLikeAll,
    removeFromPlaylist,
    deletePlaylist,
    downloadSong,
    deleteDownload,
    volume,
    setVolume: async (v: number) => {
      setVolume(v);
      await TrackPlayerAPI.setVolume(v);
    },
    repeatMode,
    setRepeatMode,
    shuffle,
    setShuffle,
    lastSelectedAlbumId,
    setLastSelectedAlbumId,
    showMiniPlayer,
    toggleMiniPlayer,
    clearCurrentSong,
    isLoading: isLoading || albumsLoading,
    allPlaylists: playlists,
    updateAlbums, // ✅ AJOUTER CETTE LIGNE
  };

  return (
    <AudioContext.Provider value={contextValue}>
      {children}
    </AudioContext.Provider>
  );
};
