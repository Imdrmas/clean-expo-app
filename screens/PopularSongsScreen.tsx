// PopularSongsScreen.tsx - Fixed data loading with AlbumContext
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect } from "@react-navigation/native";
import * as Haptics from "expo-haptics";

import { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Image,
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

interface Song {
  id: string;
  title: string;
  artist: string;
  albumId: string;
  albumTitle: string;
  backgroundColor?: string;
  imageUrl?: string;
  duration: number;
  playCount: number;
  source: string;
}

const ITEMS_PER_PAGE = 100;

const PopularSongsScreen = () => {
  const { albums, loading: albumsLoading } = useAlbums(); // ✅ Utiliser le contexte
  const [allSongs, setAllSongs] = useState<Song[]>([]);
  const [displayedSongs, setDisplayedSongs] = useState<Song[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [, setCurrentPage] = useState(1);
  const [, setHasMore] = useState(true);
  const [imageErrors, setImageErrors] = useState<Record<string, boolean>>({});
  const [sortBy, setSortBy] = useState<"plays" | "title" | "artist">("plays");

  // ✅ Fonction modifiée - extrait les chansons des albums du contexte
  const extractAllSongs = useCallback((albumsData: any[]): Song[] => {
    const allSongsList: Song[] = [];

    for (const album of albumsData) {
      if (!album) continue;

      const tracks = album.tracks;
      if (!tracks || !Array.isArray(tracks) || tracks.length === 0) {
        continue;
      }

      for (let i = 0; i < tracks.length; i++) {
        const track = tracks[i];
        if (!track) continue;

        // Generate random play count for popularity
        const playCount = Math.floor(Math.random() * 100000) + 1000;

        const song: Song = {
          id: track.id || `${album.id}-track-${i}`,
          title: track.title || "بدون عنوان",
          artist: album.artist || album.source || "فنان",
          albumId: album.id,
          albumTitle: album.title || "ألبوم",
          imageUrl: album.image,
          duration:
            typeof track.duration === "number"
              ? track.duration
              : parseDuration(track.duration),
          playCount: playCount,
          source: album.source || "",
          backgroundColor: album.backgroundColor || Colors.dark.accent,
        };

        allSongsList.push(song);
      }
    }

    return allSongsList;
  }, []);

  // Helper to parse duration string to seconds
  const parseDuration = (duration: string | undefined): number => {
    if (!duration) return 180;
    if (typeof duration === "number") return duration;
    const parts = duration.split(":");
    if (parts.length === 2) {
      return parseInt(parts[0]) * 60 + parseInt(parts[1]);
    }
    return 180;
  };

  // ✅ Fonction modifiée - plus d'appel Firebase
  const loadPopularSongs = useCallback(() => {
    try {
      setLoading(true);
      setError(null);

      // ✅ Utiliser les albums du contexte
      if (!albums || albums.length === 0) {
        console.log("❌ No albums data available");
        setAllSongs([]);
        setDisplayedSongs([]);
        setLoading(false);
        return;
      }

      const allSongsList = extractAllSongs(albums);

      if (allSongsList.length === 0) {
        setAllSongs([]);
        setDisplayedSongs([]);
        setLoading(false);
        return;
      }

      // Shuffle songs (Fisher-Yates)
      const shuffledSongs = [...allSongsList];
      for (let i = shuffledSongs.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffledSongs[i], shuffledSongs[j]] = [
          shuffledSongs[j],
          shuffledSongs[i],
        ];
      }

      // Only keep the first 100 random songs for this session
      const randomSongs = shuffledSongs.slice(0, ITEMS_PER_PAGE);
      setAllSongs(randomSongs);
      setDisplayedSongs(randomSongs);
      setHasMore(false); // No more songs to load
      setCurrentPage(1);
    } catch (err) {
      console.error("❌ Error loading popular songs:", err);
      setError("حدث خطأ في تحميل الأغاني");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [albums, extractAllSongs]);

  // Load when albums are ready
  useEffect(() => {
    if (!albumsLoading && albums.length > 0) {
      loadPopularSongs();
    } else if (!albumsLoading && albums.length === 0) {
      setLoading(false);
    }
  }, [albumsLoading, albums.length, loadPopularSongs]);

  // Debug: Log when displayedSongs changes
  useEffect(() => {
    console.log(`📊 Displayed songs: ${displayedSongs.length}`);
  }, [displayedSongs]);

  // Disable loadMoreSongs since we only want 100 random songs
  const loadMoreSongs = () => {};

  const onRefresh = () => {
    setRefreshing(true);
    setCurrentPage(1);
    loadPopularSongs();
  };

  const handleSort = () => {
    const sortOptions: ("plays" | "title" | "artist")[] = [
      "plays",
      "title",
      "artist",
    ];
    const currentIndex = sortOptions.indexOf(sortBy);
    const nextSort = sortOptions[(currentIndex + 1) % sortOptions.length];
    setSortBy(nextSort);

    let sorted = [...displayedSongs];
    if (nextSort === "plays") {
      sorted.sort((a, b) => b.playCount - a.playCount);
    } else if (nextSort === "title") {
      sorted.sort((a, b) => a.title.localeCompare(b.title));
    } else if (nextSort === "artist") {
      sorted.sort((a, b) => a.artist.localeCompare(b.artist));
    }
    setDisplayedSongs(sorted);
  };

  useFocusEffect(
    useCallback(() => {
      if (allSongs.length === 0 && !albumsLoading && albums.length > 0) {
        loadPopularSongs();
      }
    }, [allSongs.length, albumsLoading, albums.length, loadPopularSongs]),
  );

  const { playSong } = useAudio();

  const handleSongPress = async (song: Song) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    // Find the album for the selected song from the context
    const album = albums.find((a: any) => a.id === song.albumId);

    if (album && album.tracks && album.tracks.length > 0) {
      // Find the track index in the album
      const trackIndex = album.tracks.findIndex((t: any) => t.id === song.id);
      const track = album.tracks[trackIndex] || album.tracks[0];

      const mappedTracks = album.tracks.map((t: any) => ({
        id: t.id,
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

      await playSong(playTrack, album.id, mappedTracks);
    } else {
      // Fallback: just play the song directly
      await playSong(song);
    }
  };

  const formatDuration = (seconds: number): string => {
    if (!seconds) return "0:00";
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  const formatPlayCount = (count: number): string => {
    if (count >= 1000000) return `${(count / 1000000).toFixed(1)}M`;
    if (count >= 1000) return `${(count / 1000).toFixed(1)}K`;
    return count.toString();
  };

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

  const getImageUrl = (song: Song) => {
    if (!song) return "https://via.placeholder.com/300/cccccc/ffffff?text=?";
    if (imageErrors[song.id]) {
      const color = getColorFromString(song.title).substring(1);
      return `https://via.placeholder.com/300/${color}/ffffff?text=${encodeURIComponent(song.title.charAt(0) || "?")}`;
    }
    if (
      song.imageUrl &&
      typeof song.imageUrl === "string" &&
      song.imageUrl.trim() !== "" &&
      song.imageUrl.startsWith("http")
    ) {
      return song.imageUrl;
    }
    const encodedTitle = encodeURIComponent(song.title || "?");
    const color = getColorFromString(song.title || "?").substring(1);
    return `https://ui-avatars.com/api/?name=${encodedTitle}&background=${color}&color=fff&size=200&bold=true&length=2`;
  };

  const handleImageError = (songId: string) => {
    setImageErrors((prev: any) => ({ ...prev, [songId]: true }));
  };

  // Show loading state
  if ((albumsLoading || loading) && displayedSongs.length === 0) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color={Colors.dark.accent} />
        <Text style={styles.loadingText}>
          جاري تحميل الأغاني الأكثر استماعاً...
        </Text>
      </View>
    );
  }

  // Show error state
  if (error && displayedSongs.length === 0) {
    return (
      <View style={styles.centerContainer}>
        <Ionicons
          name="alert-circle-outline"
          size={48}
          color={Colors.dark.error}
        />
        <Text style={styles.errorText}>{error}</Text>
        <TouchableOpacity style={styles.retryButton} onPress={loadPopularSongs}>
          <Text style={styles.retryButtonText}>حاول مرة أخرى</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // Show empty state
  if (displayedSongs.length === 0 && !loading && !albumsLoading) {
    return (
      <View style={styles.centerContainer}>
        <Ionicons
          name="musical-notes-outline"
          size={48}
          color={Colors.dark.textSecondary}
        />
        <Text style={styles.emptyText}>لا توجد أغاني</Text>
        <TouchableOpacity style={styles.retryButton} onPress={loadPopularSongs}>
          <Text style={styles.retryButtonText}>تحديث</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const HeaderComponent = () => (
    <View style={styles.header}>
      <View style={styles.headerTop}>
        <Text style={styles.headerTitle}>الأكثر استماعاً</Text>
        <TouchableOpacity style={styles.sortButton} onPress={handleSort}>
          <Ionicons
            name="funnel-outline"
            size={16}
            color={Colors.dark.accent}
          />
          <Text style={styles.sortButtonText}>
            {sortBy === "plays"
              ? "حسب المشاهدات"
              : sortBy === "title"
                ? "حسب الاسم"
                : "حسب الفنان"}
          </Text>
        </TouchableOpacity>
      </View>
      <Text style={styles.headerSubtitle}>
        {allSongs.length} أغنية • الأكثر استماعاً الآن
      </Text>
    </View>
  );

  const FooterComponent = () => {
    if (!loadingMore) return null;
    return (
      <View style={styles.footerLoader}>
        <ActivityIndicator size="small" color={Colors.dark.accent} />
        <Text style={styles.footerText}>جاري تحميل المزيد...</Text>
      </View>
    );
  };

  const renderSongItem = ({ item, index }: { item: Song; index: number }) => (
    <TouchableOpacity
      style={styles.songItem}
      onPress={() => handleSongPress(item)}
      activeOpacity={0.7}
    >
      <View style={styles.rankContainer}>
        <Text
          style={[
            styles.rankNumber,
            index === 0 && styles.rankNumberGold,
            index === 1 && styles.rankNumberSilver,
            index === 2 && styles.rankNumberBronze,
          ]}
        >
          {index + 1}
        </Text>
      </View>

      <Image
        source={{ uri: getImageUrl(item) }}
        style={styles.thumbnail}
        onError={() => handleImageError(item.id)}
      />

      <View style={styles.songInfo}>
        <Text style={styles.songTitle} numberOfLines={1}>
          {item.title}
        </Text>
        <Text style={styles.songArtist} numberOfLines={1}>
          {item.artist}
        </Text>
      </View>

      <View style={styles.songStats}>
        <View style={styles.playCountContainer}>
          <Ionicons name="play-circle" size={12} color={Colors.dark.accent} />
          <Text style={styles.playCount}>
            {formatPlayCount(item.playCount)}
          </Text>
        </View>
        <Text style={styles.duration}>{formatDuration(item.duration)}</Text>
        <Ionicons
          name="chevron-forward"
          size={18}
          color={Colors.dark.textSecondary}
        />
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <FlatList
        data={displayedSongs}
        keyExtractor={(item, index) => `${item.id}-${index}`}
        renderItem={renderSongItem}
        ListHeaderComponent={HeaderComponent}
        ListFooterComponent={FooterComponent}
        onEndReached={loadMoreSongs}
        onEndReachedThreshold={0.3}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={Colors.dark.accent}
            colors={[Colors.dark.accent]}
          />
        }
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
      />
      {Platform.OS !== "web" && (
        <SafeAreaView
          edges={["bottom"]}
          style={[
            styles.adContainer,
            { backgroundColor: Colors.dark.background },
          ]}
        >
           <View style={{ alignItems: "center", marginVertical: 0 }}>
             <AppBanner />
           </View>
        </SafeAreaView>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.dark.background,
  },
  listContent: {
    paddingBottom: 160,
  },
  centerContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: Colors.dark.background,
    paddingHorizontal: spacing.lg,
    gap: spacing.md,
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
  header: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xl + spacing.md,
    paddingBottom: spacing.md,
  },
  headerTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: spacing.xs,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: "bold",
    color: Colors.dark.text,
  },
  sortButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.dark.surface,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: 20,
    gap: spacing.xs,
  },
  sortButtonText: {
    fontSize: fontSize.xs,
    color: Colors.dark.accent,
  },
  headerSubtitle: {
    fontSize: fontSize.sm,
    color: Colors.dark.textSecondary,
  },
  footerLoader: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: spacing.lg,
    gap: spacing.sm,
  },
  footerText: {
    fontSize: fontSize.sm,
    color: Colors.dark.textSecondary,
  },
  songItem: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.dark.surface,
    marginHorizontal: spacing.md,
    marginVertical: spacing.xs,
    padding: spacing.sm,
    borderRadius: 12,
  },
  rankContainer: {
    width: 40,
    alignItems: "center",
  },
  rankNumber: {
    fontSize: fontSize.lg,
    fontWeight: "bold",
    color: Colors.dark.textSecondary,
  },
  rankNumberGold: {
    color: "#FFD700",
    fontSize: 24,
  },
  rankNumberSilver: {
    color: "#C0C0C0",
    fontSize: 22,
  },
  rankNumberBronze: {
    color: "#CD7F32",
    fontSize: 20,
  },
  thumbnail: {
    width: 50,
    height: 50,
    borderRadius: 8,
    marginRight: spacing.md,
    backgroundColor: Colors.dark.surfaceVariant,
  },
  songInfo: {
    flex: 1,
  },
  songTitle: {
    fontSize: fontSize.md,
    fontWeight: "600",
    color: Colors.dark.text,
    marginBottom: 2,
  },
  songArtist: {
    fontSize: fontSize.xs,
    color: Colors.dark.textSecondary,
  },
  songStats: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
  },
  playCountContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  playCount: {
    fontSize: fontSize.xs,
    color: Colors.dark.accent,
  },
  duration: {
    fontSize: fontSize.xs,
    color: Colors.dark.textSecondary,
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

export default PopularSongsScreen;
