// RandomSongsGridScreen.tsx - Using AlbumContext
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect } from "@react-navigation/native";
import * as Haptics from "expo-haptics";
import { Image } from "expo-image";
import { useRouter } from "expo-router";
import React, { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Dimensions,
  FlatList,
  Platform,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Colors from "../constants/Colors";
import { useAlbums } from "../context/AlbumContext"; // ✅ NOUVEL IMPORT
import { useAudio } from "../context/AudioContext";
import { fontSize, spacing } from "../utils/responsive";
import AppBanner from "./ads/AppBanner";

const { width } = Dimensions.get("window");
const NUM_COLUMNS = 2;
const CARD_WIDTH = (width - spacing.lg * 2 - spacing.md) / NUM_COLUMNS;

const RandomSongsGridScreen = () => {
  const router = useRouter();
  const { albums, loading: albumsLoading } = useAlbums(); // ✅ Utiliser le contexte
  const [songs, setSongs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [imageErrors, setImageErrors] = useState<Record<string, boolean>>({});

  // Helper to parse duration
  const parseDuration = (duration: string | number | undefined): number => {
    if (!duration) return 180;
    if (typeof duration === "number") return duration;
    const parts = duration.split(":");
    if (parts.length === 2) {
      return parseInt(parts[0]) * 60 + parseInt(parts[1]);
    }
    return 180;
  };

  // ✅ Fonction modifiée - extrait les chansons des albums du contexte
  const extractAllSongs = useCallback((albumsData: any[]): any[] => {
    const allSongsList: any[] = [];

    albumsData.forEach((album: any, albumIndex: number) => {
      if (album.tracks && Array.isArray(album.tracks)) {
        album.tracks.forEach((track: any, trackIndex: number) => {
          allSongsList.push({
            id: track.id || `${album.id}-track-${trackIndex}`,
            title: track.title || "بدون عنوان",
            artist: album.artist || album.source || "فنان",
            albumId: album.id,
            albumTitle: album.title || "ألبوم",
            imageUrl: album.image,
            duration:
              typeof track.duration === "number"
                ? track.duration
                : parseDuration(track.duration),
            source: album.source,
            path: track.path,
            poet: track.poet,
            composition: track.composition,
            backgroundColor: album.backgroundColor,
          });
        });
      }
    });

    return allSongsList;
  }, []);

  // ✅ Fonction modifiée - plus d'appel Firebase
  const loadRandomSongs = useCallback(() => {
    try {
      setLoading(true);
      setError(null);

      // ✅ Utiliser les albums du contexte
      if (!albums || albums.length === 0) {
        console.log("❌ No albums data available");
        setSongs([]);
        setLoading(false);
        return;
      }

      const allSongsList = extractAllSongs(albums);

      if (allSongsList.length === 0) {
        setSongs([]);
        setLoading(false);
        return;
      }

      // Shuffle songs (Fisher-Yates)
      for (let i = allSongsList.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [allSongsList[i], allSongsList[j]] = [allSongsList[j], allSongsList[i]];
      }

      setSongs(allSongsList.slice(0, 50));
    } catch (err) {
      console.error("Error loading random songs:", err);
      setError("حدث خطأ في تحميل الأغاني");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [albums, extractAllSongs]);

  const onRefresh = () => {
    setRefreshing(true);
    loadRandomSongs();
  };

  useFocusEffect(
    useCallback(() => {
      // ✅ Attendre que les albums soient chargés
      if (!albumsLoading && albums.length > 0) {
        loadRandomSongs();
      } else if (!albumsLoading && albums.length === 0) {
        setLoading(false);
      }
    }, [albumsLoading, albums.length, loadRandomSongs]),
  );

  // Handle song press - play the song from album
  const { playSong } = useAudio();
  const handleSongPress = useCallback(
    async (item: any) => {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

      if (!item || !item.albumId) {
        console.error("Invalid song data");
        return;
      }

      // ✅ Find the album from the context (pas de Firebase)
      const album = albums.find((a: any) => a.id === item.albumId);

      if (album && album.tracks && album.tracks.length > 0) {
        // Find the track in the album
        const trackIndex = album.tracks.findIndex((t: any) => t.id === item.id);
        const track =
          trackIndex !== -1 ? album.tracks[trackIndex] : album.tracks[0];

        // Play the song with full album as playlist
        const playTrack = {
          id: track.id,
          title: track.title || album.title,
          artist: album.artist || album.source || "فنان",
          artwork: album.image,
          duration:
            typeof track.duration === "number"
              ? track.duration
              : parseDuration(track.duration),
          url: track.path,
          poet: track.poet,
          composition: track.composition,
          backgroundColor: album.backgroundColor,
        };

        const mappedTracks = album.tracks.map((t: any, idx: number) => ({
          id: t.id || `${album.id}-track-${idx}`,
          title: t.title || album.title,
          artist: album.artist || album.source || "فنان",
          artwork: album.image,
          duration:
            typeof t.duration === "number"
              ? t.duration
              : parseDuration(t.duration),
          url: t.path,
          poet: t.poet,
          composition: t.composition,
          backgroundColor: album.backgroundColor,
        }));

        await playSong(playTrack, album.id, mappedTracks);
      } else {
        // Fallback: navigate to album details
        router.push({
          pathname: "/album-details/[albumId]",
          params: { albumId: item.albumId },
        });
      }
    },
    [router, playSong, albums],
  );

  // Generate consistent color from string
  const getColorFromString = (str: string): string => {
    const colors = [
      "#6366F1",
      "#14B8A6",
      "#0EA5E9",
      "#22C55E",
      "#F59E0B",
      "#F97316",
      "#EF4444",
      "#EC4899",
      "#8B5CF6",
      "#64748B",
      "#10B981",
      "#3B82F6",
      "#A855F7",
      "#F43F5E",
      "#84CC16",
    ];
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      hash = (hash << 5) - hash + str.charCodeAt(i);
      hash = hash & hash;
    }
    return colors[Math.abs(hash) % colors.length];
  };

  // Get image URL with fallback
  const getImageUrl = (item: any) => {
    if (!item) return "https://via.placeholder.com/300/4a4a4a/ffffff?text=?";

    if (imageErrors[item.id]) {
      const color = getColorFromString(item.title || "Song").substring(1);
      return `https://via.placeholder.com/300/${color}/ffffff?text=${encodeURIComponent(item.title?.charAt(0) || "?")}`;
    }

    if (item.imageUrl && item.imageUrl.startsWith("http")) {
      return item.imageUrl;
    }

    const encodedTitle = encodeURIComponent(item.title || "Song");
    const color = getColorFromString(item.title || "Song").substring(1);
    return `https://ui-avatars.com/api/?name=${encodedTitle}&background=${color}&color=fff&size=200&bold=true&length=2&fontsize=0.33`;
  };

  const handleImageError = (songId: string) => {
    setImageErrors((prev) => ({ ...prev, [songId]: true }));
  };

  // Loading state - attendre que les albums du contexte soient chargés
  if ((albumsLoading || loading) && songs.length === 0) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color={Colors.dark.accent} />
        <Text style={styles.loadingText}>جاري تحميل الأغاني العشوائية...</Text>
      </View>
    );
  }

  if (error && songs.length === 0) {
    return (
      <View style={styles.centerContainer}>
        <Ionicons
          name="alert-circle-outline"
          size={48}
          color={Colors.dark.error}
        />
        <Text style={styles.errorText}>{error}</Text>
        <TouchableOpacity style={styles.retryButton} onPress={loadRandomSongs}>
          <Text style={styles.retryButtonText}>حاول مرة أخرى</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (songs.length === 0 && !loading && !albumsLoading) {
    return (
      <View style={styles.centerContainer}>
        <Ionicons
          name="musical-notes-outline"
          size={48}
          color={Colors.dark.textSecondary}
        />
        <Text style={styles.emptyText}>لا توجد أغاني</Text>
        <TouchableOpacity style={styles.retryButton} onPress={loadRandomSongs}>
          <Text style={styles.retryButtonText}>تحديث</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: Colors.dark.background }}>
      <FlatList
        data={songs}
        numColumns={NUM_COLUMNS}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.card}
            onPress={() => handleSongPress(item)}
            activeOpacity={0.8}
          >
            <View style={styles.imageContainer}>
              <Image
                source={{ uri: getImageUrl(item) }}
                style={styles.image}
                contentFit="cover"
                cachePolicy="memory-disk"
                transition={200}
                onError={() => handleImageError(item.id)}
              />
              <View style={styles.playOverlay}>
                <Ionicons name="play-circle" size={30} color="#fff" />
              </View>
            </View>
            <Text style={styles.title} numberOfLines={1}>
              {item.title}
            </Text>
            <Text style={styles.artist} numberOfLines={1}>
              {item.artist}
            </Text>
          </TouchableOpacity>
        )}
        keyExtractor={(item, index) => `${item.id}-${index}`}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={Colors.dark.accent}
            colors={[Colors.dark.accent]}
          />
        }
        contentContainerStyle={styles.gridContent}
        showsVerticalScrollIndicator={false}
      />
      {Platform.OS !== "web" && (
        <SafeAreaView
          edges={["bottom"]}
          style={[
            styles.adContainer,
            { backgroundColor: Colors.dark.background },
          ]}
        >
          <View style={{ alignItems: "center", marginVertical: 10 }}>
            <AppBanner />
          </View>
        </SafeAreaView>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  centerContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: Colors.dark.background,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    gap: spacing.md,
    marginBottom: spacing.xl + 150,
  },
  loadingText: {
    fontSize: fontSize.md,
    color: Colors.dark.textSecondary,
    marginTop: spacing.md,
  },
  errorText: {
    fontSize: fontSize.md,
    color: Colors.dark.error,
    textAlign: "center",
  },
  emptyText: {
    fontSize: fontSize.md,
    color: Colors.dark.textSecondary,
    textAlign: "center",
  },
  retryButton: {
    backgroundColor: Colors.dark.accent,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: 8,
    marginTop: spacing.md,
  },
  retryButtonText: {
    color: "#fff",
    fontSize: fontSize.md,
    fontWeight: "600",
  },
  gridContent: {
    padding: spacing.md,
    paddingBottom: 200,
  },
  card: {
    width: CARD_WIDTH,
    margin: spacing.xs,
    backgroundColor: Colors.dark.surface,
    borderRadius: 12,
    overflow: "hidden",
  },
  imageContainer: {
    position: "relative",
    width: "100%",
    height: 150,
  },
  image: {
    width: "100%",
    height: "100%",
    backgroundColor: Colors.dark.surfaceVariant,
  },
  playOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0,0,0,0.3)",
    justifyContent: "center",
    alignItems: "center",
    opacity: 0,
  },
  title: {
    fontSize: fontSize.sm,
    fontWeight: "600",
    color: Colors.dark.text,
    marginTop: spacing.sm,
    marginHorizontal: spacing.sm,
    marginBottom: 2,
  },
  artist: {
    fontSize: fontSize.xs,
    color: Colors.dark.textSecondary,
    marginHorizontal: spacing.sm,
    marginBottom: spacing.sm,
  },
  adContainer: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    width: "100%",
    alignItems: "center",
    borderTopWidth: 1,
    borderTopColor: "rgba(255,255,255,0.1)",
    paddingVertical: 8,
  },
});

export default RandomSongsGridScreen;
