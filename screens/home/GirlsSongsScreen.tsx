// screens/GirlsSongsScreen.tsx
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import React, { useCallback, useEffect, useState } from "react";
import {
  Animated,
  Dimensions,
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { OptimizedImage } from "@/src/components/home/OptimizedImage";
import { router } from "expo-router";
import Colors from "../../constants/Colors";
import { useAlbums } from "../../context/AlbumContext"; // ✅ NOUVEL IMPORT
import { useAudio } from "../../context/AudioContext";
import {
  BOTTOM_NAV_HEIGHT,
  fontSize,
  scale,
  spacing,
} from "../../utils/responsive";

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get("window");

// Types
interface Track {
  id: string;
  title: string;
  path: string;
  duration?: number | string;
  poet?: string;
  lyrics?: string;
  composition?: string;
}

interface GirlsSongsArtist {
  id: string;
  artist: string;
  backgroundColor: string;
  image: string;
  released: string | number;
  type: string;
  title: string;
  description?: string;
  product?: string;
  tracks: Track[];
}

const GirlsSongsScreen = () => {
  const { playSong } = useAudio();
  const { albums, loading: albumsLoading } = useAlbums(); // ✅ Utiliser le contexte

  const [shuffledArtists, setShuffledArtists] = useState<GirlsSongsArtist[]>(
    [],
  );
  const [artists, setArtists] = useState<GirlsSongsArtist[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // ✅ Fonction modifiée - extrait les artistes GirlsSongs des albums du contexte
  const extractGirlsSongsArtists = useCallback(
    (albumsData: any[]): GirlsSongsArtist[] => {
      const girlsSongsArtists: GirlsSongsArtist[] = [];

      // Parcourir tous les albums
      albumsData.forEach((albumItem: any) => {
        // Vérifier si cet album a la source "girlssongs"
        if (albumItem.source === "girlssongs") {
          // Cet album est un artiste de GirlsSongs
          if (
            albumItem.artist &&
            albumItem.tracks &&
            albumItem.tracks.length > 0
          ) {
            girlsSongsArtists.push({
              id: albumItem.id,
              artist: albumItem.artist,
              backgroundColor: albumItem.backgroundColor || Colors.dark.accent,
              image: albumItem.image || "",
              released: albumItem.released || "",
              type: albumItem.type || "girls-songs",
              title: albumItem.title,
              description: albumItem.description,
              product: albumItem.product,
              tracks: (albumItem.tracks || []).map((track: any) => ({
                id: track.id,
                title: track.title,
                path: track.path,
                duration: track.duration,
                poet: track.poet,
                lyrics: track.lyrics,
                composition: track.composition,
              })),
            });
          }
        }
      });

      console.log(
        `📊 Found ${girlsSongsArtists.length} GirlsSongs artists from context`,
      );
      return girlsSongsArtists;
    },
    [],
  );

  // ✅ Fonction modifiée - plus d'appel Firebase
  const fetchGirlsSongs = useCallback(() => {
    try {
      setLoading(true);
      setError(null);
      console.log("🔍 Fetching GirlsSongs artists from AlbumContext...");

      // ✅ Utiliser les albums du contexte
      if (!albums || albums.length === 0) {
        console.log("❌ No albums data available");
        setError("لا توجد بيانات");
        setArtists([]);
        setShuffledArtists([]);
        setLoading(false);
        return;
      }

      // Extraire les artistes GirlsSongs
      const girlsSongsArtists = extractGirlsSongsArtists(albums);
      console.log(`✅ Found ${girlsSongsArtists.length} GirlsSongs artists`);

      if (girlsSongsArtists.length === 0) {
        setError("لا يوجد فنانين");
        setArtists([]);
        setShuffledArtists([]);
        setLoading(false);
        return;
      }

      // Filtrer les artistes valides
      const validArtists = girlsSongsArtists.filter(
        (artist) =>
          artist.artist &&
          artist.artist.trim() !== "" &&
          artist.tracks &&
          artist.tracks.length > 0,
      );

      console.log(`✅ ${validArtists.length} valid artists with content`);

      if (validArtists.length === 0) {
        setError("لا توجد بيانات كاملة للفنانين");
        setArtists([]);
        setShuffledArtists([]);
        setLoading(false);
        return;
      }

      // Mélanger les artistes
      const shuffled = [...validArtists];
      for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
      }

      setArtists(validArtists);
      setShuffledArtists(shuffled.slice(0, 8));
    } catch (err: any) {
      console.error("❌ Error fetching GirlsSongs artists:", err);
      setError(err.message || "فشل تحميل البيانات");
      setArtists([]);
      setShuffledArtists([]);
    } finally {
      setLoading(false);
    }
  }, [albums, extractGirlsSongsArtists]);

  // ✅ Charger quand les albums sont prêts
  useEffect(() => {
    if (!albumsLoading && albums.length > 0) {
      fetchGirlsSongs();
    }
  }, [albumsLoading, albums.length, fetchGirlsSongs]);

  // Convert duration to seconds
  const durationToSeconds = (duration?: number | string): number => {
    if (!duration) return 180;

    // If duration is a string like "07:45"
    if (typeof duration === "string" && duration.includes(":")) {
      const parts = duration.split(":");
      const minutes = parseInt(parts[0]) || 0;
      const seconds = parseInt(parts[1]) || 0;
      return minutes * 60 + seconds;
    }

    // If duration is a number (seconds)
    if (typeof duration === "number") return duration;

    const seconds = parseInt(duration);
    return isNaN(seconds) ? 180 : seconds;
  };

  // Generate random rotation for card tilt effect
  const getRandomRotation = useCallback(() => {
    const rotations = [-3, -1.5, 0, 1.5, 3];
    return rotations[Math.floor(Math.random() * rotations.length)];
  }, []);

  // Render artist card
  const renderArtistCard = ({
    item,
  }: {
    item: GirlsSongsArtist;
    index: number;
  }) => {
    const rotation = getRandomRotation();
    const overlayColor = item.backgroundColor || Colors.dark.accent;
    const trackCount = item.tracks?.length || 0;

    return (
      <TouchableOpacity
        style={styles.cardContainer}
        onPress={async () => {
          await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          handleAlbumPress(item);
        }}
        activeOpacity={0.7}
      >
        <Animated.View
          style={[
            styles.artistCard,
            {
              transform: [{ rotateZ: `${rotation}deg` }],
              backgroundColor: overlayColor,
            },
          ]}
        >
          <OptimizedImage
            uri={item.image || "https://via.placeholder.com/300"}
            style={styles.artistImage}
            resizeMode="cover"
          />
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
                {item.artist || "فنان غير معروف"}
              </Text>
              <View style={styles.cardFooter}>
                <View style={styles.playIconContainer}>
                  <Ionicons
                    name="play-circle"
                    size={scale(32)}
                    color={Colors.dark.accent}
                  />
                </View>
              </View>
            </View>
          </LinearGradient>
        </Animated.View>
      </TouchableOpacity>
    );
  };

  // Handle album press with haptics and navigation
  const handleAlbumPress = async (item: GirlsSongsArtist) => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    // Navigate to album details
    router.push({
      pathname: "/album-details/[albumId]",
      params: { albumId: item.id },
    });

    // Play the first track from the album
    if (item.tracks && item.tracks.length > 0) {
      const firstTrack = {
        ...item.tracks[0],
        title: item.tracks[0].title || item.title,
        artist: item.artist,
        artwork: item.image,
        duration: durationToSeconds(item.tracks[0].duration),
        backgroundColor: item?.backgroundColor || null,
      };
      const mappedTracks = item.tracks.map((t: any) => ({
        ...t,
        title: t.title || item.title,
        artist: item.artist,
        artwork: item.image,
        duration: durationToSeconds(t.duration),
        backgroundColor: t?.backgroundColor || item?.backgroundColor || null,
      }));
      playSong(firstTrack, item.id, mappedTracks);
    }
  };

  // Shuffle button handler
  const handleShuffle = () => {
    const shuffled = [...artists];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    setShuffledArtists(shuffled.slice(0, 8));
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  // Stats
  const totalArtists = artists.length;
  const totalTracks = artists.reduce(
    (acc, artist) => acc + (artist.tracks?.length || 0),
    0,
  );

  // Loading state - attendre que les albums du contexte soient chargés
  if ((albumsLoading || loading) && artists.length === 0) {
    return (
      <SafeAreaView
        style={{
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
          backgroundColor: Colors.dark.background,
        }}
      >
        <Text style={{ color: Colors.dark.text }}>جاري التحميل...</Text>
      </SafeAreaView>
    );
  }

  // Error state
  if (error && artists.length === 0) {
    return (
      <SafeAreaView
        style={{
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
          backgroundColor: Colors.dark.background,
          paddingHorizontal: spacing.lg,
        }}
      >
        <Ionicons
          name="alert-circle"
          size={scale(48)}
          color={Colors.dark.error}
        />
        <Text
          style={{
            color: Colors.dark.text,
            marginTop: spacing.md,
            textAlign: "center",
          }}
        >
          {error}
        </Text>
        <TouchableOpacity
          style={{
            marginTop: spacing.lg,
            backgroundColor: Colors.dark.accent,
            paddingHorizontal: spacing.lg,
            paddingVertical: spacing.md,
            borderRadius: scale(12),
          }}
          onPress={fetchGirlsSongs}
        >
          <Text style={{ color: Colors.dark.text, fontWeight: "bold" }}>
            إعادة المحاولة
          </Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { borderRadius: scale(4) }]}>
      <LinearGradient
        colors={[Colors.dark.cardBackground, Colors.dark.background]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.background]}
      />

      <View style={styles.header}>
        <View style={styles.titleRow}>
          <Text style={styles.headerTitle}>أغاني البنات</Text>
          <TouchableOpacity
            style={styles.viewAllButton}
            onPress={async () => {
              await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              router.push("/girls-songs-albums" as any);
            }}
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

        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{totalArtists}</Text>
            <Text style={styles.statLabel}>فنانة</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{totalTracks}</Text>
            <Text style={styles.statLabel}>أغنية</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>8</Text>
            <Text style={styles.statLabel}>مختارة</Text>
          </View>
        </View>

        <TouchableOpacity
          style={styles.shuffleButton}
          onPress={async () => {
            await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            handleShuffle();
          }}
        >
          <Ionicons
            name="shuffle"
            size={scale(18)}
            color={Colors.dark.accent}
          />
          <Text style={styles.shuffleButtonText}>تغيير المجموعة</Text>
        </TouchableOpacity>
      </View>

      {shuffledArtists.length > 0 ? (
        <FlatList
          data={shuffledArtists}
          renderItem={renderArtistCard}
          keyExtractor={(item) => item.id}
          numColumns={2}
          columnWrapperStyle={styles.artistsRow}
          contentContainerStyle={styles.artistsGrid}
          showsVerticalScrollIndicator={false}
        />
      ) : (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>لا يوجد فنانين للعرض</Text>
        </View>
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    marginTop: -spacing.lg - spacing.lg - spacing.lg,
  },
  background: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderRadius: scale(10),
  },
  header: {
    paddingHorizontal: spacing.lg,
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
  artistImage: {
    width: "100%",
    height: "100%",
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
  playIconContainer: {
    opacity: 0.9,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.8)",
    justifyContent: "flex-end",
  },
  modalContent: {
    height: SCREEN_HEIGHT * 0.85,
    backgroundColor: Colors.dark.background,
    borderTopLeftRadius: scale(30),
    borderTopRightRadius: scale(30),
    overflow: "hidden",
  },
  modalScrollContent: {
    paddingBottom: spacing.xl,
  },
  modalHeader: {
    alignItems: "center",
    paddingTop: spacing.sm,
    paddingBottom: spacing.xs,
    position: "relative",
  },
  modalDragIndicator: {
    width: scale(40),
    height: scale(4),
    backgroundColor: Colors.dark.textTertiary,
    borderRadius: scale(2),
    marginBottom: spacing.sm,
  },
  modalCloseButton: {
    position: "absolute",
    right: spacing.lg,
    top: spacing.md,
    zIndex: 10,
  },
  modalArtistHeader: {
    marginBottom: spacing.lg,
  },
  modalImageContainer: {
    height: scale(280),
    position: "relative",
  },
  modalArtistImage: {
    width: "100%",
    height: "100%",
  },
  modalImageOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  modalArtistInfo: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    padding: spacing.lg,
    backgroundColor: "rgba(0,0,0,0.6)",
  },
  modalArtistName: {
    fontSize: fontSize.xxl,
    fontWeight: "bold",
    color: Colors.dark.text,
    marginBottom: spacing.sm,
  },
  modalArtistStats: {
    flexDirection: "row",
    gap: spacing.md,
  },
  modalStat: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
    backgroundColor: "rgba(0,0,0,0.5)",
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: scale(12),
  },
  modalStatText: {
    fontSize: fontSize.xs,
    color: Colors.dark.textSecondary,
  },
  modalTracksHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.md,
  },
  modalTracksTitle: {
    fontSize: fontSize.lg,
    fontWeight: "bold",
    color: Colors.dark.text,
  },
  modalTracksCountBadge: {
    backgroundColor: Colors.dark.accent + "20",
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: scale(12),
  },
  modalTracksCount: {
    fontSize: fontSize.sm,
    fontWeight: "bold",
    color: Colors.dark.accent,
  },
  modalTrackList: {
    paddingHorizontal: spacing.lg,
  },
  trackItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md,
    borderRadius: scale(16),
    marginBottom: spacing.sm,
    backgroundColor: Colors.dark.surface,
    gap: spacing.sm,
  },
  activeTrackItem: {
    backgroundColor: Colors.dark.highlight,
    borderWidth: 1,
    borderColor: Colors.dark.accent,
  },
  trackNumberContainer: {
    width: scale(32),
    height: scale(32),
    borderRadius: scale(16),
    backgroundColor: Colors.dark.surfaceVariant,
    justifyContent: "center",
    alignItems: "center",
  },
  trackNumber: {
    fontSize: fontSize.sm,
    color: Colors.dark.textSecondary,
  },
  playingAnimation: {
    width: scale(32),
    height: scale(32),
    borderRadius: scale(16),
    backgroundColor: Colors.dark.accent + "20",
    justifyContent: "center",
    alignItems: "center",
  },
  trackInfo: {
    flex: 1,
  },
  trackTitle: {
    fontSize: fontSize.md,
    color: Colors.dark.text,
    textAlign: "right",
  },
  activeTrackTitle: {
    color: Colors.dark.accent,
    fontWeight: "600",
  },
  trackPoet: {
    fontSize: fontSize.xs,
    color: Colors.dark.textTertiary,
    textAlign: "right",
  },
  trackDuration: {
    fontSize: fontSize.sm,
    color: Colors.dark.textTertiary,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingTop: SCREEN_HEIGHT * 0.3,
  },
  emptyText: {
    fontSize: fontSize.md,
    color: Colors.dark.textSecondary,
  },
});

export default GirlsSongsScreen;
