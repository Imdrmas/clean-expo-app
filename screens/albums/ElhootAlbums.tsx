// src/screens/ElhootAlbums.tsx

import { LoadingSkeleton } from "@/src/components/LoadingSkeleton";
import { useAlbums } from "@/src/context/AlbumContext";
import { useAudio } from "@/src/context/AudioContext";
import { admobService } from "@/src/services/AdMobService";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import React, { useCallback, useEffect, useState } from "react";
import {
  Dimensions,
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Colors from "../../constants/Colors";
import { fontSize, spacing } from "../../utils/responsive";
import AppBanner from "../ads/AppBanner";

const { width: SCREEN_WIDTH } = Dimensions.get("window");

// Types
interface Track {
  id: string;
  title: string;
  path: string;
  duration?: number;
  poet?: string;
  lyrics?: string;
  composition?: string;
}

interface Album {
  id: string;
  artist: string;
  backgroundColor: string;
  image: string;
  released: string;
  type: string;
  title: string;
  description?: string;
  product?: string;
  tracks: Track[];
}

// ✅ Simple Image Component with fallback
const AlbumImage = ({
  imageUrl,
  title,
}: {
  imageUrl: string;
  title: string;
}) => {
  const [hasError, setHasError] = useState(false);
  const [, setIsLoading] = useState(true);

  const getValidUrl = () => {
    if (hasError) {
      return `https://via.placeholder.com/400x400/1a1a1a/ffffff?text=${encodeURIComponent(title || "Album")}`;
    }

    if (!imageUrl || imageUrl.trim() === "") {
      return `https://via.placeholder.com/400x400/1a1a1a/ffffff?text=${encodeURIComponent(title || "Album")}`;
    }

    return imageUrl;
  };

  return (
    <View style={styles.imageWrapper}>
      <Image
        source={{ uri: getValidUrl() }}
        style={styles.albumImage}
        contentFit="cover"
        cachePolicy="memory-disk"
        transition={200}
        onLoadStart={() => setIsLoading(true)}
        onLoadEnd={() => setIsLoading(false)}
        onError={() => {
          console.log(`❌ Failed to load image: ${imageUrl} for ${title}`);
          setHasError(true);
          setIsLoading(false);
        }}
      />
    </View>
  );
};

const ElhootAlbums: React.FC = () => {
  const router = useRouter();
  const { albums: allAlbums, loading: albumsLoading } = useAlbums();
  const { playSong } = useAudio();

  const [albums, setAlbums] = useState<Album[]>([]);
  const [displayedAlbums, setDisplayedAlbums] = useState<Album[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const ITEMS_PER_PAGE = 10;

  // ✅ Extract Elhoot albums
  const extractElhootAlbums = useCallback((albumsData: any[]): Album[] => {
    const elhootAlbums: Album[] = [];

    console.log(
      `🔍 Searching for Elhoot albums in ${albumsData.length} albums...`,
    );

    albumsData.forEach((album: any) => {
      // Check if this is an Elhoot album
      const isElhoot =
        album.source === "elhoot" ||
        album.source === "Elhoot" ||
        album.source === "ELHOOT" ||
        album.source?.toLowerCase() === "elhoot";

      if (isElhoot && album.tracks && album.tracks.length > 0) {
        console.log(`✅ Found Elhoot album: ${album.title || album.artist}`);

        elhootAlbums.push({
          id: album.id || `album_${Date.now()}_${Math.random()}`,
          artist: album.artist || "محمود عبد العزيز",
          backgroundColor: album.backgroundColor || Colors.dark.accent,
          image: album.image || album.artwork || "",
          released: album.released || "",
          type: album.type || "elhoot",
          title: album.title || album.artist || "ألبوم",
          description: album.description,
          product: album.product,
          tracks: (album.tracks || []).map((track: any) => ({
            id: track.id || `track_${Date.now()}_${Math.random()}`,
            title: track.title,
            path: track.path,
            duration: track.duration,
            poet: track.poet,
            lyrics: track.lyrics,
            composition: track.composition,
          })),
        });
      }
    });

    console.log(`📊 Found ${elhootAlbums.length} Elhoot albums`);
    return elhootAlbums;
  }, []);

  // ✅ Load Elhoot albums
  const loadElhootAlbums = useCallback(() => {
    if (!allAlbums || allAlbums.length === 0) {
      console.log("No albums available");
      setAlbums([]);
      setDisplayedAlbums([]);
      setLoading(false);
      return;
    }

    const elhootAlbums = extractElhootAlbums(allAlbums);

    if (elhootAlbums.length === 0) {
      console.log("No Elhoot albums found");
      setAlbums([]);
      setDisplayedAlbums([]);
      setLoading(false);
      return;
    }

    // Sort by release date (newest first)
    const sortedAlbums = [...elhootAlbums].sort((a, b) => {
      const releasedB = typeof b.released === "string" ? b.released : "";
      const releasedA = typeof a.released === "string" ? a.released : "";
      return releasedB.localeCompare(releasedA);
    });

    setAlbums(sortedAlbums);
    setDisplayedAlbums(sortedAlbums.slice(0, ITEMS_PER_PAGE));
    setPage(1);
    setLoading(false);
  }, [allAlbums, extractElhootAlbums]);

  // Load when albums are ready
  useEffect(() => {
    if (!albumsLoading) {
      loadElhootAlbums();
    }
  }, [albumsLoading, loadElhootAlbums]);

  // Load more on scroll
  useEffect(() => {
    if (albums.length > 0) {
      setDisplayedAlbums(albums.slice(0, page * ITEMS_PER_PAGE));
    }
  }, [albums, page]);

  // ✅ Handle album press
  const handleAlbumPress = useCallback(
    (album: Album) => {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

      // Navigate to album details
      router.push({
        pathname: "/album-details/[albumId]",
        params: { albumId: album.id },
      });

      // Play first track if available
      if (album.tracks && album.tracks.length > 0) {
        const firstTrack = {
          ...album.tracks[0],
          title: album.tracks[0].title || album.title,
          artist: album.artist,
          artwork: album.image,
          duration: album.tracks[0].duration || 180,
          backgroundColor: album.backgroundColor || Colors.dark.accent,
        };

        const allTracks = album.tracks.map((track) => ({
          ...track,
          artist: album.artist,
          artwork: album.image,
          duration: track.duration || 180,
          backgroundColor: album.backgroundColor || Colors.dark.accent,
        }));

        playSong(firstTrack, album.id, allTracks);
      }
    },
    [playSong, router],
  );

  // ✅ Handle shuffle all
  const handleShuffleAll = useCallback(() => {
    if (albums.length === 0) return;

    const allTracks = albums.flatMap((album) =>
      album.tracks.map((track) => ({
        ...track,
        artist: album.artist,
        artwork: album.image,
        duration: track.duration || 180,
        backgroundColor: album.backgroundColor || Colors.dark.accent,
      })),
    );

    if (allTracks.length === 0) return;

    // Shuffle tracks
    const shuffled = [...allTracks];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }

    const firstTrack = shuffled[0];
    playSong(firstTrack, "all-shuffle", shuffled);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  }, [albums, playSong]);

  // ✅ Handle play all
  const handlePlayAll = useCallback(() => {
    if (albums.length === 0) return;

    const allTracks = albums.flatMap((album) =>
      album.tracks.map((track) => ({
        ...track,
        artist: album.artist,
        artwork: album.image,
        duration: track.duration || 180,
        backgroundColor: album.backgroundColor || Colors.dark.accent,
      })),
    );

    if (allTracks.length === 0) return;

    const firstTrack = allTracks[0];
    playSong(firstTrack, "all", allTracks);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  }, [albums, playSong]);

  // Render album card
  const renderAlbumCard = ({ item }: { item: Album }) => {
    const trackCount = item.tracks?.length || 0;

    return (
      <TouchableOpacity
        style={styles.card}
        onPress={() => handleAlbumPress(item)}
        activeOpacity={0.8}
      >
        <View style={styles.cardInner}>
          <View style={styles.imageContainer}>
            <AlbumImage imageUrl={item.image} title={item.title} />
            <LinearGradient
              colors={["transparent", "rgba(0,0,0,0.8)"]}
              style={styles.gradient}
            />
            {item.released && (
              <View style={styles.yearBadge}>
                <Text style={styles.yearText}>{item.released}</Text>
              </View>
            )}
          </View>

          <View style={styles.cardContent}>
            <Text style={styles.albumTitle} numberOfLines={1}>
              {item.title}
            </Text>
            <Text style={styles.artistName} numberOfLines={1}>
              {item.artist}
            </Text>
            <View style={styles.trackInfo}>
              <Ionicons
                name="musical-note"
                size={12}
                color={Colors.dark.accent}
              />
              <Text style={styles.trackCount}>{trackCount} أغنية</Text>
            </View>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  // Header component
  const ListHeader = () => {
    const totalTracks = albums.reduce(
      (acc, album) => acc + (album.tracks?.length || 0),
      0,
    );

    return (
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <View style={{ maxWidth: "80%" }}>
            <Text style={styles.subtitle}>ألبومات الفنان</Text>
            <Text style={styles.title} numberOfLines={1} ellipsizeMode="tail">
              محمود عبد العزيز
            </Text>
          </View>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => router.back()}
          >
            <Ionicons name="arrow-forward" size={24} color={Colors.dark.text} />
          </TouchableOpacity>
        </View>

        <View style={styles.statsContainer}>
          <View style={styles.stat}>
            <Text style={styles.statNumber}>{albums.length}</Text>
            <Text style={styles.statLabel}>ألبوم</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.stat}>
            <Text style={styles.statNumber}>{totalTracks}</Text>
            <Text style={styles.statLabel}>أغنية</Text>
          </View>
        </View>

        <View style={styles.actionsContainer}>
          <TouchableOpacity
            style={styles.actionButtonPlayAll}
            onPress={handlePlayAll}
          >
            <Ionicons name="play" size={20} color={Colors.dark.text} />
            <Text style={styles.actionText}>تشغيل الكل</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={handleShuffleAll}
          >
            <Ionicons name="shuffle" size={20} color={Colors.dark.text} />
            <Text style={styles.actionText}>عشوائي</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  // Loading state
  if (albumsLoading || loading) {
    return (
      <LinearGradient
        colors={[Colors.dark.background, Colors.dark.surface]}
        style={styles.centerContainer}
      >
        <Text style={styles.loadingText}>جاري تحميل الألبوم...</Text>
        <LoadingSkeleton />
      </LinearGradient>
    );
  }

  // Empty state
  if (albums.length === 0) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.centerContainer}>
          <Ionicons
            name="albums-outline"
            size={64}
            color={Colors.dark.textSecondary}
          />
          <Text style={styles.emptyTitle}>لا توجد ألبومات</Text>
          <Text style={styles.emptySubtitle}>
            لم يتم العثور على ألبومات للحوت
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <FlatList
          data={displayedAlbums}
          renderItem={renderAlbumCard}
          keyExtractor={(item) => item.id}
          numColumns={2}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.listContent}
          columnWrapperStyle={styles.columnWrapper}
          ListHeaderComponent={ListHeader}
          onEndReached={() => {
            if (displayedAlbums.length < albums.length) {
              setPage((prev) => prev + 1);
            }
          }}
          onEndReachedThreshold={0.3}
        />
      </View>
      <View style={{ alignItems: "center", marginVertical: 0 }}>
        <AppBanner />
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.dark.background,
  },
  container: {
    flex: 1,
  },
  centerContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: spacing.lg,
  },
  loadingText: {
    marginTop: spacing.md,
    fontSize: fontSize.md,
    color: Colors.dark.textSecondary,
  },
  emptyTitle: {
    marginTop: spacing.lg,
    fontSize: fontSize.lg,
    fontWeight: "bold",
    color: Colors.dark.text,
  },
  emptySubtitle: {
    marginTop: spacing.sm,
    fontSize: fontSize.sm,
    color: Colors.dark.textSecondary,
    textAlign: "center",
  },
  listContent: {
    padding: spacing.md,
  },
  columnWrapper: {
    justifyContent: "space-between",
    marginBottom: spacing.md,
  },
  card: {
    width: (SCREEN_WIDTH - spacing.md * 3) / 2,
  },
  cardInner: {
    borderRadius: 4,
    overflow: "hidden",
    backgroundColor: Colors.dark.surfaceVariant,
  },
  imageContainer: {
    position: "relative",
    width: "100%",
    aspectRatio: 1,
  },
  imageWrapper: {
    width: "100%",
    height: "100%",
    position: "relative",
    backgroundColor: "#2a2a2a",
  },
  albumImage: {
    width: "100%",
    height: "100%",
  },
  loadingOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.5)",
    zIndex: 1,
  },
  gradient: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: "50%",
  },
  yearBadge: {
    position: "absolute",
    top: 8,
    right: 8,
    backgroundColor: "rgba(0,0,0,0.7)",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  yearText: {
    color: Colors.dark.accent,
    fontSize: fontSize.xs,
    fontWeight: "bold",
  },
  cardContent: {
    padding: spacing.sm,
  },
  albumTitle: {
    fontSize: fontSize.md,
    fontWeight: "bold",
    color: Colors.dark.text,
    marginBottom: 2,
  },
  artistName: {
    fontSize: fontSize.sm,
    color: Colors.dark.textSecondary,
    marginBottom: 4,
  },
  trackInfo: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  trackCount: {
    fontSize: fontSize.xs,
    color: Colors.dark.accent,
  },
  header: {
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: Colors.dark.border,
    marginBottom: spacing.md,
  },
  headerTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: spacing.lg,
  },
  backButton: {
    padding: spacing.sm,
  },
  subtitle: {
    fontSize: fontSize.sm,
    color: Colors.dark.textSecondary,
    marginBottom: 4,
  },
  title: {
    fontSize: fontSize.xxl,
    fontWeight: "bold",
    color: Colors.dark.text,
  },
  statsContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.dark.surfaceVariant,
    borderRadius: 16,
    padding: spacing.md,
    marginBottom: spacing.lg,
  },
  stat: {
    flex: 1,
    alignItems: "center",
  },
  statNumber: {
    fontSize: fontSize.xl,
    fontWeight: "bold",
    color: Colors.dark.accent,
    marginBottom: 2,
  },
  statLabel: {
    fontSize: fontSize.xs,
    color: Colors.dark.textSecondary,
  },
  statDivider: {
    width: 1,
    height: 30,
    backgroundColor: Colors.dark.border,
  },
  actionsContainer: {
    flexDirection: "row",
    gap: spacing.md,
  },
  actionButtonPlayAll: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: Colors.dark.accent,
    paddingVertical: spacing.sm,
    borderRadius: 12,
  },
  actionButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: Colors.dark.cardBackground,
    paddingVertical: spacing.sm,
    borderRadius: 12,
  },
  actionText: {
    fontSize: fontSize.sm,
    fontWeight: "600",
    color: Colors.dark.text,
  },
});

export default ElhootAlbums;
