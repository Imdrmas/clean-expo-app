// screens/YoungArtistsScreen.tsx

import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Dimensions,
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Colors from "../../constants/Colors";
import { useAlbums } from "../../context/AlbumContext";
import { useAudio } from "../../context/AudioContext";
import {
  BOTTOM_NAV_HEIGHT,
  fontSize,
  scale,
  spacing,
} from "../../utils/responsive";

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

interface YoungArtist {
  id: string;
  artist: string;
  backgroundColor: string;
  image: string;
  tracks: Track[];
}

// ✅ Simple working image component with fallback
const ArtistImage = ({
  imageUrl,
  artistName,
}: {
  imageUrl: string;
  artistName: string;
}) => {
  const [hasError] = useState(false);

  // Get valid image URL
  const getValidUrl = () => {
    if (hasError) {
      return `https://via.placeholder.com/400x400/1a1a1a/ffffff?text=${encodeURIComponent(artistName || "Artist")}`;
    }

    if (!imageUrl || imageUrl.trim() === "") {
      return `https://via.placeholder.com/400x400/1a1a1a/ffffff?text=${encodeURIComponent(artistName || "Artist")}`;
    }

    return imageUrl;
  };

  return (
    <View style={styles.imageContainer}>
      <Image
        source={{ uri: getValidUrl() }}
        style={styles.artistImage}
        contentFit="cover"
        cachePolicy="memory-disk"
        transition={200}
      />
    </View>
  );
};

const YoungArtistsScreen = () => {
  const { playSong } = useAudio();
  const { albums, loading: albumsLoading } = useAlbums();

  const [shuffledArtists, setShuffledArtists] = useState<YoungArtist[]>([]);
  const [allArtists, setAllArtists] = useState<YoungArtist[]>([]);
  const [loading, setLoading] = useState(true);
  const rotationMap = useRef<Record<string, number>>({});

  // ✅ Get random rotation for each card
  const getRotation = (id: string) => {
    if (!rotationMap.current[id]) {
      const rotations = [-3, -1.5, 0, 1.5, 3];
      rotationMap.current[id] =
        rotations[Math.floor(Math.random() * rotations.length)];
    }
    return rotationMap.current[id];
  };

  // ✅ Extract young artists from albums
  const loadYoungArtists = useCallback(() => {
    if (!albums || !Array.isArray(albums) || albums.length === 0) {
      console.log("No albums found");
      setAllArtists([]);
      setShuffledArtists([]);
      setLoading(false);
      return;
    }

    // Filter young artists albums
    const youngArtistAlbums = albums.filter(
      (album: any) =>
        album.source === "youngartists" || album.source === "young-artists",
    );

    console.log(`Found ${youngArtistAlbums.length} young artist albums`);

    if (youngArtistAlbums.length === 0) {
      setAllArtists([]);
      setShuffledArtists([]);
      setLoading(false);
      return;
    }

    // Process each album
    const processedArtists: YoungArtist[] = youngArtistAlbums
      .map((album: any) => {
        // Validate required fields
        if (!album.artist || !album.tracks || album.tracks.length === 0) {
          console.log(`Skipping invalid album: ${album.title || album.id}`);
          return null;
        }

        return {
          id: album.id || `artist_${Date.now()}`,
          artist: album.artist,
          backgroundColor: album.backgroundColor || Colors.dark.accent,
          image: album.image || album.artwork || "",
          tracks: album.tracks.map((track: any) => ({
            id: track.id || `track_${Date.now()}_${Math.random()}`,
            title: track.title,
            path: track.path,
            duration: track.duration,
            poet: track.poet,
            lyrics: track.lyrics,
            composition: track.composition,
          })),
        };
      })
      .filter((artist): artist is YoungArtist => artist !== null);

    console.log(`✅ Loaded ${processedArtists.length} valid artists`);

    if (processedArtists.length > 0) {
      // Shuffle and take first 8
      const shuffled = [...processedArtists];
      for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
      }

      setAllArtists(processedArtists);
      setShuffledArtists(shuffled.slice(0, 8));
    } else {
      setAllArtists([]);
      setShuffledArtists([]);
    }

    setLoading(false);
  }, [albums]);

  // Load when albums are ready
  useEffect(() => {
    if (!albumsLoading) {
      loadYoungArtists();
    }
  }, [albumsLoading, loadYoungArtists]);

  // ✅ Handle artist press
  const handleArtistPress = async (artist: YoungArtist) => {
    if (!artist || !artist.tracks || artist.tracks.length === 0) {
      console.log("No tracks available");
      return;
    }

    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    // Navigate to album details
    router.push({
      pathname: "/album-details/[albumId]",
      params: { albumId: artist.id },
    });

    // Prepare first track
    const firstTrack = {
      ...artist.tracks[0],
      title: artist.tracks[0].title,
      artist: artist.artist,
      artwork: artist.image,
      duration: artist.tracks[0].duration || 180,
      backgroundColor: artist.backgroundColor || Colors.dark.accent,
    };

    // Prepare all tracks
    const allTracks = artist.tracks.map((track) => ({
      ...track,
      artist: artist.artist,
      artwork: artist.image,
      duration: track.duration || 180,
      backgroundColor: artist.backgroundColor || Colors.dark.accent,
    }));

    playSong(firstTrack, artist.id, allTracks);
  };

  // ✅ Shuffle artists
  const handleShuffle = () => {
    if (allArtists.length === 0) return;

    const shuffled = [...allArtists];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    setShuffledArtists(shuffled.slice(0, 8));
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  // ✅ Render artist card
  const renderArtistCard = ({ item }: { item: YoungArtist }) => {
    const rotation = getRotation(item.id);
    const trackCount = item.tracks?.length || 0;

    return (
      <TouchableOpacity
        style={styles.cardContainer}
        activeOpacity={0.8}
        onPress={() => handleArtistPress(item)}
      >
        <View
          style={[
            styles.artistCard,
            {
              transform: [{ rotateZ: `${rotation}deg` }],
              backgroundColor: item.backgroundColor || Colors.dark.accent,
            },
          ]}
        >
          <ArtistImage imageUrl={item.image} artistName={item.artist} />

          <LinearGradient
            colors={["transparent", "rgba(0,0,0,0.7)", "rgba(0,0,0,0.95)"]}
            style={styles.cardGradient}
          >
            <View style={styles.cardContent}>
              <View style={styles.artistBadge}>
                <Ionicons
                  name="musical-note"
                  size={scale(12)}
                  color={Colors.dark.accent}
                />
                <Text style={styles.trackCount}>{trackCount} أغنية</Text>
              </View>

              <Text style={styles.artistName} numberOfLines={1}>
                {item.artist}
              </Text>

              <View style={styles.cardFooter}>
                <Ionicons
                  name="play-circle"
                  size={scale(34)}
                  color={Colors.dark.accent}
                />
              </View>
            </View>
          </LinearGradient>
        </View>
      </TouchableOpacity>
    );
  };

  // Loading state
  if (albumsLoading || loading) {
    return (
      <SafeAreaView style={styles.centeredContainer}>
        <ActivityIndicator size="large" color={Colors.dark.accent} />
        <Text style={styles.loadingText}>جاري التحميل...</Text>
      </SafeAreaView>
    );
  }

  // Empty state
  if (shuffledArtists.length === 0) {
    return (
      <SafeAreaView style={styles.centeredContainer}>
        <Ionicons
          name="people-outline"
          size={scale(64)}
          color={Colors.dark.textSecondary}
        />
        <Text style={styles.emptyTitle}>لا يوجد فنانين شباب</Text>
        <Text style={styles.emptySubtitle}>سيتم إضافة فنانين جدد قريباً</Text>
      </SafeAreaView>
    );
  }

  // Main render
  const totalTracks = allArtists.reduce(
    (acc, artist) => acc + (artist.tracks?.length || 0),
    0,
  );

  return (
    <SafeAreaView style={styles.container}>
      <LinearGradient
        colors={[Colors.dark.cardBackground, Colors.dark.background]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.background}
      />

      {/* Header Section */}
      <View style={styles.header}>
        <View style={styles.titleRow}>
          <Text style={styles.headerTitle}>الفنانين الشباب</Text>
          <TouchableOpacity
            style={styles.viewAllButton}
            onPress={() => router.push("/young-artists-albums" as any)}
          >
            <Text style={styles.viewAllText}>عرض الكل</Text>
            <Ionicons
              name="arrow-back"
              size={scale(16)}
              color={Colors.dark.accent}
            />
          </TouchableOpacity>
        </View>

        <Text style={styles.headerSubtitle}>
          اكتشف المواهب الجديدة في الموسيقى السودانية
        </Text>

        {/* Stats Row */}
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{allArtists.length}</Text>
            <Text style={styles.statLabel}>فنان</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{totalTracks}</Text>
            <Text style={styles.statLabel}>أغنية</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{shuffledArtists.length}</Text>
            <Text style={styles.statLabel}>مختارة</Text>
          </View>
        </View>

        {/* Shuffle Button */}
        <TouchableOpacity style={styles.shuffleButton} onPress={handleShuffle}>
          <Ionicons
            name="shuffle"
            size={scale(18)}
            color={Colors.dark.accent}
          />
          <Text style={styles.shuffleButtonText}>تغيير المجموعة</Text>
        </TouchableOpacity>
      </View>

      {/* Artists Grid */}
      <FlatList
        data={shuffledArtists}
        renderItem={renderArtistCard}
        keyExtractor={(item) => item.id}
        numColumns={2}
        columnWrapperStyle={styles.artistsRow}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.artistsGrid}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.dark.background,
    marginBottom: -spacing.md, // Pull up to cover bottom nav area
  },
  background: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  centeredContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: Colors.dark.background,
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
  },
  header: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.md,
  },
  titleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: spacing.xs,
  },
  headerTitle: {
    fontSize: fontSize.xxl,
    fontWeight: "bold",
    color: Colors.dark.text,
  },
  viewAllButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
    backgroundColor: Colors.dark.surfaceVariant,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: scale(20),
  },
  viewAllText: {
    fontSize: fontSize.sm,
    color: Colors.dark.accent,
    fontWeight: "500",
  },
  headerSubtitle: {
    fontSize: fontSize.sm,
    color: Colors.dark.textSecondary,
    marginBottom: spacing.md,
  },
  statsRow: {
    flexDirection: "row",
    backgroundColor: Colors.dark.surfaceVariant,
    borderRadius: scale(20),
    padding: spacing.md,
    marginBottom: spacing.md,
    alignItems: "center",
  },
  statCard: {
    flex: 1,
    alignItems: "center",
  },
  statNumber: {
    fontSize: fontSize.lg,
    fontWeight: "bold",
    color: Colors.dark.accent,
    marginBottom: spacing.xs,
  },
  statLabel: {
    fontSize: fontSize.xs,
    color: Colors.dark.textSecondary,
  },
  statDivider: {
    width: 1,
    height: scale(30),
    backgroundColor: Colors.dark.border,
  },
  shuffleButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.sm,
    backgroundColor: Colors.dark.surfaceVariant,
    borderRadius: scale(25),
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    alignSelf: "flex-start",
    borderWidth: 1,
    borderColor: Colors.dark.accent + "40",
  },
  shuffleButtonText: {
    fontSize: fontSize.sm,
    color: Colors.dark.accent,
  },
  artistsGrid: {
    paddingHorizontal: spacing.md,
    paddingBottom: BOTTOM_NAV_HEIGHT + spacing.xl,
  },
  artistsRow: {
    justifyContent: "space-between",
    marginBottom: spacing.md,
  },
  cardContainer: {
    width: (SCREEN_WIDTH - spacing.md * 3) / 2,
    aspectRatio: 0.85,
  },
  artistCard: {
    flex: 1,
    borderRadius: scale(4),
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  imageContainer: {
    width: "100%",
    height: "100%",
    position: "relative",
    backgroundColor: "#2a2a2a",
  },
  artistImage: {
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
  cardGradient: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: "70%",
    justifyContent: "flex-end",
    padding: spacing.md,
  },
  cardContent: {
    gap: spacing.xs,
  },
  artistBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
    backgroundColor: "rgba(0,0,0,0.5)",
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: scale(12),
    alignSelf: "flex-start",
  },
  trackCount: {
    fontSize: fontSize.xs,
    color: Colors.dark.accent,
  },
  artistName: {
    fontSize: fontSize.md,
    fontWeight: "bold",
    color: Colors.dark.text,
    marginTop: spacing.xs,
  },
  cardFooter: {
    flexDirection: "row",
    justifyContent: "flex-end",
    marginTop: spacing.sm,
  },
});

export default YoungArtistsScreen;
