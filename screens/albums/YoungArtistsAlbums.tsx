// screens/YoungArtistsAlbums.tsx
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import React, { useCallback, useMemo, useState } from "react";
import {
  Dimensions,
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { LoadingSkeleton } from "@/src/components/LoadingSkeleton";
import { fontSize, scale } from "@/src/utils/responsive";
import { Image } from "expo-image";
import Colors from "../../constants/Colors";
import { useAlbums } from "../../context/AlbumContext";
import { useAudio } from "../../context/AudioContext";
import QuickActions from "../QuickActions";
import AppBanner from "../ads/AppBanner";

const { width: WIDTH } = Dimensions.get("window");

const spacing = {
  xs: 6,
  sm: 10,
  md: 16,
  lg: 20,
};

const YoungArtistsAlbums = () => {
  const audio = useAudio();
  const router = useRouter();
  const { albums: allAlbums, loading: albumsLoading } = useAlbums();

  const [visibleCount, setVisibleCount] = useState(10);

  // ---------------------------
  // DERIVED DATA (NO STATE)
  // ---------------------------
  const artists = useMemo(() => {
    if (!allAlbums?.length) return [];

    const filtered = allAlbums
      .filter((a) => a.source === "youngartists")
      .filter((a) => a.artist && a.tracks?.length > 0)
      .map((a) => ({
        id: a.id,
        artist: a.artist,
        title: a.title,
        image: a.image,
        released: a.released,
        backgroundColor: a.backgroundColor || Colors.dark.accent,
        source: "youngartists",
        tracks: a.tracks || [],
      }));

    return [...filtered].sort(() => Math.random() - 0.5);
  }, [allAlbums]);

  const visibleArtists = useMemo(
    () => artists.slice(0, visibleCount),
    [artists, visibleCount],
  );

  const cardWidth = useMemo(() => (WIDTH - spacing.md * 3) / 2, []);

  const quickSongs = useMemo(() => {
    return artists.flatMap((artist) =>
      (artist.tracks || []).map((t: any) => ({
        id: t.id,
        title: t.title,
        artist: artist.artist,
        url: t.path,
        artwork: artist.image,
        duration: t.duration,
        backgroundColor: artist.backgroundColor,
      })),
    );
  }, [artists]);

  // Convert duration to seconds
  const durationToSeconds = (duration?: number | string): number => {
    if (!duration) return 180;

    if (typeof duration === "string" && duration.includes(":")) {
      const parts = duration.split(":");
      const minutes = parseInt(parts[0]) || 0;
      const seconds = parseInt(parts[1]) || 0;
      return minutes * 60 + seconds;
    }

    if (typeof duration === "number") return duration;

    const seconds = parseInt(duration);
    return isNaN(seconds) ? 180 : seconds;
  };

  // Calculate total stats
  const totalArtists = artists.length;
  const totalTracks = artists.reduce(
    (acc, artist) => acc + (artist.tracks?.length || 0),
    0,
  );
  // If you want to count albums, use a different property or just count all
  const totalAlbums = artists.length;

  // Handle shuffle all tracks
  const handleShuffleAll = () => {
    const allTracks = artists.flatMap((album) => album.tracks || []);
    if (allTracks.length === 0) return;

    const shuffled = allTracks
      .map((track) => ({ track, sort: Math.random() }))
      .sort((a, b) => a.sort - b.sort)
      .map(({ track }) => track);

    const firstTrack = shuffled[0];
    if (firstTrack) {
      const artist = artists.find((a) =>
        a.tracks.some((t) => t.id === firstTrack.id),
      );
      if (artist) {
        const song = {
          id: firstTrack.id,
          title: firstTrack.title,
          artist: artist.artist,
          path: firstTrack.path,
          url: firstTrack.path,
          artwork: artist.image,
          duration: durationToSeconds(firstTrack.duration),
          backgroundColor: artist.backgroundColor,
        };
        const songList = shuffled.map((t) => {
          const trackArtist = artists.find((a) =>
            a.tracks.some((track) => track.id === t.id),
          );
          return {
            id: t.id,
            title: t.title,
            artist: trackArtist?.artist || "Unknown Artist",
            path: t.path,
            url: t.path,
            artwork: trackArtist?.image,
            duration: durationToSeconds(t.duration),
            backgroundColor: trackArtist?.backgroundColor,
          };
        });
        playSong(song, "all-shuffle", songList);
      }
    }
  };

  // Handle play all tracks
  const handlePlayAllTracks = () => {
    const allTracks = artists.flatMap((album) => album.tracks || []);
    if (allTracks.length === 0) return;

    const firstTrack = allTracks[0];
    if (firstTrack) {
      const artist = artists.find((a) =>
        a.tracks.some((t) => t.id === firstTrack.id),
      );
      if (artist) {
        const song = {
          id: firstTrack.id,
          title: firstTrack.title,
          artist: artist.artist,
          path: firstTrack.path,
          url: firstTrack.path,
          artwork: artist.image,
          duration: durationToSeconds(firstTrack.duration),
          backgroundColor: artist.backgroundColor,
        };
        const songList = allTracks.map((t) => {
          const trackArtist = artists.find((a) =>
            a.tracks.some((track) => track.id === t.id),
          );
          return {
            id: t.id,
            title: t.title,
            artist: trackArtist?.artist || "Unknown Artist",
            path: t.path,
            url: t.path,
            artwork: trackArtist?.image,
            duration: durationToSeconds(t.duration),
            backgroundColor: trackArtist?.backgroundColor,
          };
        });
        playSong(song, "all", songList);
      }
    }
  };

  // ---------------------------
  // PLAY
  // ---------------------------
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const playSong = async (song: any, playlistId: string, list: any[]) => {
    await audio.playSong(song, playlistId, list);
  };

  const handleAlbumPress = useCallback(
    async (item: any) => {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

      router.push({
        pathname: "/album-details/[albumId]",
        params: { albumId: item.id, source: item.source },
      });

      if (item.tracks?.length) {
        const first = item.tracks[0];

        const song = {
          id: first.id,
          title: first.title,
          artist: item.artist,
          url: first.path,
          artwork: item.image,
        };

        const list = item.tracks.map((t: any) => ({
          id: t.id,
          title: t.title,
          artist: item.artist,
          url: t.path,
          artwork: item.image,
        }));

        playSong(song, item.id, list);
      }
    },
    [router, playSong],
  );

  // ---------------------------
  // CARD
  // ---------------------------
  const renderCard = useCallback(
    ({ item }: any) => (
      <TouchableOpacity
        style={[styles.card, { width: cardWidth }]}
        onPress={() => handleAlbumPress(item)}
        activeOpacity={0.85}
      >
        <View style={[styles.imageContainer, { height: cardWidth }]}>
          <Image
            source={item.image}
            style={styles.image}
            contentFit="cover"
            cachePolicy="memory-disk"
            transition={200}
          />

          <LinearGradient
            colors={["transparent", "rgba(0,0,0,0.8)"]}
            style={styles.gradient}
          />

          <View style={styles.iconOverlay}>
            <Ionicons name="musical-notes" size={22} color="#fff" />
          </View>
        </View>

        <View style={styles.info}>
          <Text style={styles.title} numberOfLines={1}>
            {item.artist}
          </Text>
          <Text style={styles.subtitle} numberOfLines={1}>
            {item.title}
          </Text>
        </View>
      </TouchableOpacity>
    ),
    [cardWidth, handleAlbumPress],
  );

  // ---------------------------
  // LOAD MORE
  // ---------------------------
  const loadMore = () => {
    if (visibleCount < artists.length) {
      setVisibleCount((v) => v + 10);
    }
  };

  // ---------------------------
  // LOADING
  // ---------------------------
  if (albumsLoading && !artists.length) {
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

  const HeaderComponent = () => {
    const safeColors = Colors?.dark ?? {};

    const safeScale = (n: number) => n;

    return (
      <View style={styles.headerContainer}>
        <LinearGradient
          colors={[safeColors.cardBackground || "#111", "transparent"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 0, y: 1 }}
          style={styles.headerGradient}
        >
          <View style={styles.header}>
            {/* ICON + TITLE */}
            <View style={styles.headerTop}>
              <View style={styles.headerIconContainer}>
                <Ionicons
                  name="albums"
                  size={safeScale(28)}
                  color={safeColors.accent || "#fff"}
                />
              </View>

              <Text style={styles.headerTitle}>ألبومات الفنانين الشباب</Text>
            </View>

            {/* SUBTITLE */}
            <Text style={styles.headerSubtitle}>
              استمتع بأحدث الأغاني من المواهب الشابة في السودان
            </Text>

            {/* STATS */}
            <View style={styles.statsRow}>
              <View style={styles.statCard}>
                <Text style={styles.statNumber}>{totalArtists ?? 0}</Text>
                <Text style={styles.statLabel}>فنان</Text>
              </View>

              <View style={styles.statDivider} />

              <View style={styles.statCard}>
                <Text style={styles.statNumber}>{totalTracks ?? 0}</Text>
                <Text style={styles.statLabel}>أغنية</Text>
              </View>

              <View style={styles.statDivider} />

              <View style={styles.statCard}>
                <Text style={styles.statNumber}>{totalAlbums ?? 0}</Text>
                <Text style={styles.statLabel}>ألبوم</Text>
              </View>
            </View>
          </View>
        </LinearGradient>
      </View>
    );
  };

  // ---------------------------
  // UI
  // ---------------------------
  return (
    <SafeAreaView style={styles.container}>
      <FlatList
        data={visibleArtists}
        renderItem={renderCard}
        keyExtractor={(item) => item.id}
        numColumns={2}
        columnWrapperStyle={styles.row}
        onEndReached={loadMore}
        onEndReachedThreshold={0.5}
        ListHeaderComponent={
          <>
            <HeaderComponent />
            <QuickActions
              songs={quickSongs}
              colors={Colors.dark}
              spacing={spacing}
              scaleFont={(s: any) => s} // or your real scaleFont function
              isCurrentSongInFilteredList={!!audio.currentSong}
              isPlaying={audio.isPlaying}
              onShuffle={(songs: any) => handleShuffleAll()}
              onPlayAll={(songs: any) => handlePlayAllTracks()}
            />
          </>
        }
      />

      <View style={{ alignItems: "center", marginVertical: 0 }}>
        <AppBanner />
      </View>
    </SafeAreaView>
  );
};

export default YoungArtistsAlbums;

// ---------------------------
// STYLES
// ---------------------------
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.dark.background,
  },
  centerContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#121212",
    paddingHorizontal: spacing.lg,
  },
  loadingText: {
    marginTop: spacing.md,
    fontSize: fontSize.md,
    color: "#888",
  },
  headerContainer: { marginBottom: spacing.sm },
  headerGradient: {
    borderBottomLeftRadius: scale(30),
    borderBottomRightRadius: scale(30),
  },
  header: { paddingTop: spacing.md, paddingHorizontal: spacing.lg },
  headerTop: { flexDirection: "row", alignItems: "center", gap: spacing.sm },
  headerIconContainer: {
    width: scale(48),
    height: scale(48),
    borderRadius: scale(24),
    backgroundColor: Colors.dark.surfaceVariant,
    justifyContent: "center",
    alignItems: "center",
  },
  headerTitle: {
    fontSize: fontSize.xxl,
    fontWeight: "bold",
    color: Colors.dark.text,
  },
  headerSubtitle: {
    fontSize: fontSize.sm,
    color: Colors.dark.textSecondary,
    marginBottom: spacing.md,
  },
  statsRow: {
    flexDirection: "row",
    backgroundColor: Colors.dark.surfaceVariant,
    borderRadius: scale(4),
    padding: spacing.md,
    alignItems: "center",
  },
  statCard: { flex: 1, alignItems: "center" },
  statNumber: {
    fontSize: fontSize.lg,
    fontWeight: "bold",
    color: Colors.dark.accent,
    marginBottom: spacing.xs,
  },
  statLabel: { fontSize: fontSize.xs, color: Colors.dark.textSecondary },
  statDivider: {
    width: 1,
    height: scale(30),
    backgroundColor: Colors.dark.border,
  },
  row: {
    justifyContent: "space-between",
    paddingHorizontal: 16,
  },
  card: {
    marginBottom: spacing.md,
    borderRadius: 4,
    overflow: "hidden",
    backgroundColor: Colors.dark.surface,
  },
  imageContainer: {
    position: "relative",
  },
  image: {
    width: "100%",
    height: "100%",
  },
  gradient: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: "50%",
  },
  iconOverlay: {
    position: "absolute",
    top: 10,
    right: 10,
  },
  info: {
    padding: spacing.sm,
  },
  title: {
    color: "#fff",
    fontWeight: "600",
  },
  subtitle: {
    color: "#aaa",
    fontSize: 12,
  },
  loading: {
    color: "#fff",
    textAlign: "center",
    marginTop: 40,
  },
});
