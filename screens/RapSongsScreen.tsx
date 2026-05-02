// RapSongsScreen.tsx
import SongOptionsPopup from "@/src/components/SongOptionsPopup";
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect } from "@react-navigation/native";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import React, { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  ToastAndroid,
  TouchableOpacity,
  View,
} from "react-native";
import Colors from "../constants/Colors";
import { useAlbums } from "../context/AlbumContext"; // ✅ NOUVEL IMPORT
import { useAudio } from "../context/AudioContext";
import { fontSize, spacing } from "../utils/responsive";
import AppBanner from "./ads/AppBanner";

interface RapSong {
  id: string;
  title: string;
  artist: string;
  albumId: string;
  albumTitle: string;
  imageUrl?: string;
  duration: number;
  url?: string;
  backgroundColor?: string | null;
}

const RapSongsScreen = () => {
  const { albums, loading: albumsLoading } = useAlbums(); // ✅ Utiliser le contexte
  const [songs, setSongs] = useState<RapSong[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [imageErrors] = useState<Record<string, boolean>>({});
  const [isShuffling, setIsShuffling] = useState(false);
  const [currentPlayingArtwork, setCurrentPlayingArtwork] = useState<
    string | null
  >(null);

  const [popupVisible, setPopupVisible] = useState(false);
  const [selectedSong, setSelectedSong] = useState<RapSong | null>(null);
  const [localFavorites] = useState<Set<string>>(new Set());

  // Handlers for SongOptionsPopup
  const handleMorePress = (song: RapSong) => {
    setSelectedSong(song);
    setPopupVisible(true);
  };
  const handlePopupClose = () => {
    setPopupVisible(false);
    setSelectedSong(null);
  };
  const handlePopupDownload = async () => {
    if (!selectedSong) return;
    ToastAndroid.show("تحميل الأغنية غير مفعل هنا", ToastAndroid.SHORT);
  };
  const handlePopupToggleFavorite = async () => {
    if (!selectedSong) return;
    ToastAndroid.show("المفضلة غير مفعلة هنا", ToastAndroid.SHORT);
  };
  const handleWatchAdForDownload = async (): Promise<boolean> => {
    ToastAndroid.show("مشاهدة الإعلان غير مفعلة هنا", ToastAndroid.SHORT);
    return false;
  };

  const [, setHasError] = useState(false);
  const [, setIsLoading] = useState(true);

  const placeholderImage = "https://i.postimg.cc/QxWMzf4j/icon.png";

  // Get audio context
  const { playSong, currentSong } = useAudio();

  // Helper to parse duration
  const parseDuration = (duration: string | number | undefined): number => {
    if (!duration) return 180;
    if (typeof duration === "number") return duration;
    if (typeof duration === "string" && duration.includes(":")) {
      const parts = duration.split(":");
      if (parts.length === 2) {
        const mins = parseInt(parts[0], 10);
        const secs = parseInt(parts[1], 10);
        if (!isNaN(mins) && !isNaN(secs)) {
          return mins * 60 + secs;
        }
      }
    }
    const parsed = Number(duration);
    return !isNaN(parsed) && parsed > 0 ? Math.round(parsed) : 180;
  };

  // Debug and extract artwork from currentSong
  useEffect(() => {
    console.log(
      "🔍 RapSongsScreen - currentSong changed:",
      JSON.stringify(currentSong, null, 2),
    );

    if (currentSong) {
      const artwork =
        currentSong.artwork ||
        currentSong.imageUrl ||
        currentSong.image ||
        null;
      console.log("🎨 Extracted artwork:", artwork);
      setCurrentPlayingArtwork(artwork);
    } else {
      setCurrentPlayingArtwork(null);
    }
  }, [currentSong]);

  // ✅ Fonction modifiée - extrait les chansons rap des albums du contexte
  const extractRapSongs = useCallback((albumsData: any[]): RapSong[] => {
    const rapSongsArray: RapSong[] = [];

    albumsData.forEach((album: any) => {
      // Vérifier si l'album a la source "rap-sudan"
      if (album.source === "rap-sudan") {
        if (album.tracks && Array.isArray(album.tracks)) {
          album.tracks.forEach((track: any, trackIdx: number) => {
            if (track) {
              rapSongsArray.push({
                id: track.id || `${album.id}-track-${trackIdx}`,
                title: track.title || "بدون عنوان",
                artist: album.artist || album.title || "فنان راب",
                albumId: album.id,
                albumTitle: album.title || "ألبوم راب",
                imageUrl: album.image,
                duration: parseDuration(track.duration),
                url: track.path,
                backgroundColor:
                  track.backgroundColor || album.backgroundColor || null,
              });
            }
          });
        }
      }
    });

    console.log(`📊 Found ${rapSongsArray.length} rap songs from context`);
    return rapSongsArray;
  }, []);

  // ✅ Fonction modifiée - plus d'appel Firebase
  const fetchRapSongs = useCallback(() => {
    try {
      setLoading(true);
      setError(null);
      console.log("🔍 Fetching rap songs from AlbumContext...");

      // ✅ Utiliser les albums du contexte
      if (!albums || albums.length === 0) {
        console.log("❌ No albums data available");
        setError("لا توجد بيانات");
        setSongs([]);
        setLoading(false);
        return;
      }

      const rapSongsArray = extractRapSongs(albums);

      if (rapSongsArray.length === 0) {
        setError("لا توجد أغاني راب");
        setSongs([]);
        setLoading(false);
        return;
      }

      setSongs(rapSongsArray);
    } catch (err: any) {
      console.error("❌ Error:", err);
      setError(err.message || "فشل تحميل البيانات");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [albums, extractRapSongs]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchRapSongs();
  }, [fetchRapSongs]);

  useFocusEffect(
    useCallback(() => {
      // ✅ Attendre que les albums soient chargés
      if (!albumsLoading && albums.length > 0) {
        fetchRapSongs();
      } else if (!albumsLoading && albums.length === 0) {
        setLoading(false);
      }
    }, [fetchRapSongs, albumsLoading, albums.length]),
  );

  const handlePlaySong = (song: RapSong) => {
    ToastAndroid.show(`تشغيل: ${song.title}`, ToastAndroid.SHORT);

    playSong(
      {
        id: song.id,
        title: song.title,
        artist: song.artist,
        album: song.albumTitle,
        artwork: song.imageUrl,
        duration: typeof song.duration === "number" ? song.duration : 300,
        url: song.url,
        backgroundColor: song.backgroundColor || null,
      },
      undefined,
      songs.map((s) => ({
        id: s.id,
        title: s.title,
        artist: s.artist,
        album: s.albumTitle,
        artwork: s.imageUrl,
        duration: typeof s.duration === "number" ? s.duration : 300,
        url: s.url,
        backgroundColor: s.backgroundColor || null,
      })),
    );
  };

  const handleShuffleAll = () => {
    if (songs.length === 0) return;

    setIsShuffling(true);
    const shuffled = [...songs];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }

    ToastAndroid.show(
      `تشغيل عشوائي لـ ${songs.length} أغنية`,
      ToastAndroid.SHORT,
    );

    if (shuffled.length > 0) {
      playSong(
        {
          id: shuffled[0].id,
          title: shuffled[0].title,
          artist: shuffled[0].artist,
          album: shuffled[0].albumTitle,
          artwork: shuffled[0].imageUrl,
          duration:
            typeof shuffled[0].duration === "number"
              ? shuffled[0].duration
              : 300,
          url: shuffled[0].url,
          backgroundColor: shuffled[0].backgroundColor || null,
        },
        undefined,
        shuffled.map((s) => ({
          id: s.id,
          title: s.title,
          artist: s.artist,
          album: s.albumTitle,
          artwork: s.imageUrl,
          duration: typeof s.duration === "number" ? s.duration : 300,
          url: s.url,
          backgroundColor: s.backgroundColor || null,
        })),
      );
    }
    setTimeout(() => setIsShuffling(false), 500);
  };

  const getImageUrl = (song: RapSong): string => {
    if (imageErrors[song.id]) {
      return placeholderImage;
    }

    const imageUrl = song.imageUrl;
    if (imageUrl && typeof imageUrl === "string" && imageUrl.trim() !== "") {
      if (imageUrl.startsWith("http://") || imageUrl.startsWith("https://")) {
        return imageUrl;
      }
    }

    const encodedArtist = encodeURIComponent(song.artist);
    return `https://ui-avatars.com/api/?name=${encodedArtist}&background=1DB954&color=fff&size=200&bold=true&length=2`;
  };

  const formatDuration = (seconds: number): string => {
    if (typeof seconds !== "number" || isNaN(seconds) || seconds <= 0)
      return "0:00";
    const safeSeconds = seconds < 1 ? 1 : Math.round(seconds);
    const mins = Math.floor(safeSeconds / 60);
    const secs = safeSeconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  // Loading state - attendre que les albums du contexte soient chargés
  if ((albumsLoading || loading) && songs.length === 0) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#FFD700" />
        <Text style={styles.loadingText}>جاري تحميل أغاني الراب...</Text>
      </View>
    );
  }

  if (error && songs.length === 0) {
    return (
      <View style={styles.centerContainer}>
        <Ionicons name="alert-circle-outline" size={48} color="#FF4444" />
        <Text style={styles.errorText}>{error}</Text>
        <TouchableOpacity style={styles.retryButton} onPress={fetchRapSongs}>
          <Text style={styles.retryButtonText}>حاول مرة أخرى</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const HeaderComponent = () => {
    const isPlaying = currentSong && currentSong.id;

    return (
      <LinearGradient
        colors={["#1a1a2e", "#16213e", "#0f3460"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.header}
      >
        <View style={styles.headerContent}>
          {/* Current Playing Song Image - Same logic as other working screens */}
          {isPlaying && currentPlayingArtwork ? (
            <View style={styles.currentSongContainer}>
              <Image
                source={{
                  uri: currentPlayingArtwork,
                }}
                style={[styles.currentSongImage]}
                contentFit="cover"
                cachePolicy="memory-disk"
                transition={200}
                onLoadStart={() => setIsLoading(true)}
                onLoadEnd={() => setIsLoading(false)}
                onError={() => {
                  console.log(
                    `❌ Failed to load image for: ${currentPlayingArtwork}`,
                  );
                  setHasError(true);
                  setIsLoading(false);
                }}
              />

              <LinearGradient
                colors={["transparent", "rgba(0,0,0,0.7)"]}
                style={styles.currentSongGradient}
              />
              <View style={styles.currentSongOverlay}>
                <Ionicons name="play-circle" size={30} color="#FFD700" />
                <Text style={styles.currentSongText}>جاري التشغيل</Text>
              </View>
            </View>
          ) : (
            <View style={styles.headerIcon}>
              <Ionicons name="musical-notes" size={40} color="#FFD700" />
            </View>
          )}

          {/* Show current song title if playing */}
          {isPlaying && currentSong?.title && (
            <Text style={styles.currentSongTitle} numberOfLines={1}>
              {currentSong.title}
            </Text>
          )}

          <Text style={styles.headerTitle}>أغاني الراب</Text>
          <Text style={styles.headerSubtitle}>
            {songs.length} أغنية • راب سوداني
          </Text>

          {/* Shuffle All Button */}
          <TouchableOpacity
            style={styles.shuffleButton}
            onPress={handleShuffleAll}
            disabled={isShuffling}
          >
            <Ionicons name="shuffle" size={20} color="#1a1a2e" />
            <Text style={styles.shuffleButtonText}>
              {isShuffling ? "جاري التشغيل..." : "تشغيل عشوائي"}
            </Text>
          </TouchableOpacity>
        </View>
      </LinearGradient>
    );
  };

  const renderSongItem = ({
    item,
    index,
  }: {
    item: RapSong;
    index: number;
  }) => (
    <View style={styles.songItem}>
      <TouchableOpacity
        style={{ flex: 1, flexDirection: "row", alignItems: "center" }}
        onPress={() => handlePlaySong(item)}
        activeOpacity={0.7}
      >
        <View style={styles.songNumberContainer}>
          <Text style={styles.songNumber}>{index + 1}</Text>
        </View>

        <Image
          source={{
            uri: getImageUrl(item),
          }}
          style={[styles.thumbnail]}
          contentFit="cover"
          cachePolicy="memory-disk"
          transition={200}
          onLoadStart={() => setIsLoading(true)}
          onLoadEnd={() => setIsLoading(false)}
          onError={() => {
            console.log(`❌ Failed to load image for: ${getImageUrl(item)}`);
            setHasError(true);
            setIsLoading(false);
          }}
        />

        <View style={styles.songInfo}>
          <Text style={styles.songTitle} numberOfLines={1}>
            {item.title}
          </Text>
          <Text style={styles.songArtist} numberOfLines={1}>
            {item.artist}
          </Text>
        </View>

        <View style={styles.songActions}>
          <Text style={styles.duration}>{formatDuration(item.duration)}</Text>
          <TouchableOpacity
            style={styles.playButton}
            onPress={() => handlePlaySong(item)}
          >
            <Ionicons name="play-circle" size={28} color="#FFD700" />
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
      <TouchableOpacity
        style={{ marginLeft: 8 }}
        onPress={() => handleMorePress(item)}
      >
        <Ionicons name="ellipsis-vertical" size={22} color="#FFD700" />
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={styles.container}>
      <FlatList
        data={songs}
        keyExtractor={(item, index) => `${item.id}-${index}`}
        renderItem={renderSongItem}
        ListHeaderComponent={HeaderComponent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor="#FFD700"
          />
        }
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
      />
      {/* Song Options Popup */}
      <SongOptionsPopup
        visible={popupVisible}
        onClose={handlePopupClose}
        song={selectedSong}
        isFavorite={selectedSong ? localFavorites.has(selectedSong.id) : false}
        onToggleFavorite={handlePopupToggleFavorite}
        onDownload={handlePopupDownload}
        isDownloaded={false}
        showAdForDownload={true}
        onWatchAdForDownload={handleWatchAdForDownload}
      />

        <View style={{ alignItems: "center", marginVertical: 0 }}>
          <AppBanner />
        </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.dark.background,
    marginBottom: 50,
  },
  listContent: {
    paddingBottom: spacing.xl + 50,
  },
  centerContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: Colors.dark.background,
    paddingHorizontal: spacing.lg,
  },
  loadingText: {
    marginTop: spacing.md,
    fontSize: fontSize.md,
    color: "#888",
  },
  errorText: {
    fontSize: fontSize.md,
    color: "#FF4444",
    textAlign: "center",
  },
  retryButton: {
    backgroundColor: "#FFD700",
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: 25,
    marginTop: spacing.md,
  },
  retryButtonText: {
    color: "#1a1a2e",
    fontSize: fontSize.md,
    fontWeight: "bold",
  },
  header: {
    marginBottom: spacing.lg,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
    paddingTop: spacing.xl,
    paddingBottom: spacing.lg,
  },
  headerContent: {
    alignItems: "center",
    paddingHorizontal: spacing.lg,
  },
  headerIcon: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: "rgba(255,215,0,0.15)",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: "rgba(255,215,0,0.3)",
  },
  currentSongContainer: {
    position: "relative",
    marginBottom: spacing.sm,
  },
  currentSongImage: {
    width: 100,
    height: 100,
    borderRadius: 16,
    backgroundColor: "#16213e",
  },
  currentSongGradient: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderRadius: 16,
  },
  currentSongOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0,0,0,0.4)",
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
  },
  currentSongText: {
    fontSize: 11,
    color: "#FFD700",
    marginTop: 4,
  },
  currentSongTitle: {
    fontSize: fontSize.sm,
    color: "#FFD700",
    textAlign: "center",
    marginBottom: spacing.xs,
    paddingHorizontal: spacing.md,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#FFD700",
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: fontSize.sm,
    color: "rgba(255,255,255,0.6)",
    marginBottom: spacing.md,
  },
  shuffleButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFD700",
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: 30,
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  shuffleButtonText: {
    fontSize: fontSize.md,
    fontWeight: "bold",
    color: "#1a1a2e",
  },
  songItem: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#1a1a2e",
    marginHorizontal: spacing.md,
    marginVertical: spacing.xs,
    padding: spacing.sm,
    borderRadius: 12,
  },
  songNumberContainer: {
    width: 40,
    alignItems: "center",
  },
  songNumber: {
    fontSize: fontSize.md,
    fontWeight: "bold",
    color: "#FFD700",
  },
  thumbnail: {
    width: 50,
    height: 50,
    borderRadius: 8,
    marginRight: spacing.md,
    backgroundColor: "#16213e",
  },
  songInfo: {
    flex: 1,
  },
  songTitle: {
    fontSize: fontSize.md,
    fontWeight: "600",
    color: "#fff",
    marginBottom: 2,
  },
  songArtist: {
    fontSize: fontSize.xs,
    color: "rgba(255,255,255,0.6)",
  },
  songActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
  },
  duration: {
    fontSize: fontSize.xs,
    color: "#888",
  },
  playButton: {
    padding: 4,
  },
});

export default RapSongsScreen;
