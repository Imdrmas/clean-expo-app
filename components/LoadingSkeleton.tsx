import React, { useEffect, useRef } from "react";
import {
  Animated,
  Dimensions,
  ScrollView,
  StyleSheet,
  View,
} from "react-native";
import LinearGradient from "react-native-linear-gradient";

const { width: SCREEN_WIDTH } = Dimensions.get("window");

/* =========================================================
   🔹 Core Shimmer Skeleton Item
========================================================= */
const SkeletonItem = ({ style }: { style?: any }) => {
  const shimmerAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.timing(shimmerAnim, {
        toValue: 1,
        duration: 1200,
        useNativeDriver: true,
      }),
    );

    animation.start();
    return () => animation.stop();
  }, []);

  const translateX = shimmerAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [-300, 300],
  });

  return (
    <View style={[style, styles.skeletonContainer]}>
      <Animated.View
        style={[StyleSheet.absoluteFill, { transform: [{ translateX }] }]}
      >
        <LinearGradient
          colors={["#e0e0e0", "#f5f5f5", "#e0e0e0"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.gradient}
        />
      </Animated.View>
    </View>
  );
};

/* =========================================================
   🔹 Reusable Skeleton Blocks
========================================================= */

const SectionHeaderSkeleton = () => (
  <View style={styles.sectionHeader}>
    <SkeletonItem style={styles.sectionTitle} />
    <SkeletonItem style={styles.sectionSeeAll} />
  </View>
);

const AlbumCardSkeleton = () => (
  <View style={styles.albumCard}>
    <SkeletonItem style={styles.albumImage} />
    <SkeletonItem style={styles.albumTitle} />
    <SkeletonItem style={styles.albumArtist} />
  </View>
);

const TrackItemSkeleton = () => (
  <View style={styles.trackItem}>
    <SkeletonItem style={styles.trackNumber} />
    <View style={styles.trackInfo}>
      <SkeletonItem style={styles.trackTitle} />
      <SkeletonItem style={styles.trackArtist} />
    </View>
    <SkeletonItem style={styles.trackDuration} />
  </View>
);

const HeroSkeleton = () => (
  <View style={styles.heroContainer}>
    <SkeletonItem style={styles.heroImage} />
    <View style={styles.heroOverlay}>
      <SkeletonItem style={styles.heroTitle} />
      <SkeletonItem style={styles.heroSubtitle} />
    </View>
  </View>
);

/* =========================================================
   🔹 Screen Skeletons
========================================================= */

export const HomeLoadingSkeleton = () => (
  <ScrollView style={styles.container}>
    <HeroSkeleton />

    <SectionHeaderSkeleton />
    <ScrollView horizontal showsHorizontalScrollIndicator={false}>
      {[...Array(5)].map((_, i) => (
        <AlbumCardSkeleton key={i} />
      ))}
    </ScrollView>

    <SectionHeaderSkeleton />
    <ScrollView horizontal showsHorizontalScrollIndicator={false}>
      {[...Array(5)].map((_, i) => (
        <AlbumCardSkeleton key={i} />
      ))}
    </ScrollView>

    <SectionHeaderSkeleton />
    {[...Array(5)].map((_, i) => (
      <TrackItemSkeleton key={i} />
    ))}
  </ScrollView>
);

export const AlbumDetailLoadingSkeleton = () => (
  <ScrollView style={styles.container}>
    <View style={styles.albumHeader}>
      <SkeletonItem style={styles.albumDetailImage} />
      <View style={{ flex: 1 }}>
        <SkeletonItem style={styles.albumDetailTitle} />
        <SkeletonItem style={styles.albumDetailArtist} />
        <SkeletonItem style={styles.albumDetailYear} />
      </View>
    </View>

    <View style={styles.actionButtons}>
      <SkeletonItem style={styles.playButton} />
      <SkeletonItem style={styles.shuffleButton} />
    </View>

    {[...Array(10)].map((_, i) => (
      <TrackItemSkeleton key={i} />
    ))}
  </ScrollView>
);

export const SearchLoadingSkeleton = () => (
  <View style={styles.container}>
    <View style={styles.searchBarContainer}>
      <SkeletonItem style={styles.searchBar} />
    </View>

    <ScrollView horizontal>
      {[...Array(6)].map((_, i) => (
        <SkeletonItem key={i} style={styles.categoryChip} />
      ))}
    </ScrollView>

    <SectionHeaderSkeleton />

    {[...Array(6)].map((_, i) => (
      <TrackItemSkeleton key={i} />
    ))}
  </View>
);

export const LibraryLoadingSkeleton = () => (
  <View style={styles.container}>
    <View style={styles.tabsContainer}>
      {[...Array(3)].map((_, i) => (
        <SkeletonItem key={i} style={styles.tab} />
      ))}
    </View>

    {[...Array(6)].map((_, i) => (
      <View key={i} style={styles.libraryItem}>
        <SkeletonItem style={styles.libraryImage} />
        <View style={{ flex: 1 }}>
          <SkeletonItem style={styles.libraryTitle} />
          <SkeletonItem style={styles.librarySubtitle} />
        </View>
      </View>
    ))}
  </View>
);

export const PlayerLoadingSkeleton = () => (
  <View style={styles.playerContainer}>
    <SkeletonItem style={styles.playerArtwork} />

    <SkeletonItem style={styles.playerTitle} />
    <SkeletonItem style={styles.playerArtist} />

    <SkeletonItem style={styles.progressBar} />

    <View style={styles.controlsContainer}>
      <SkeletonItem style={styles.controlButton} />
      <SkeletonItem style={styles.playButtonLarge} />
      <SkeletonItem style={styles.controlButton} />
    </View>
  </View>
);

/* =========================================================
   🔹 Generic Loader Switch
========================================================= */

export const LoadingSkeleton = ({
  type = "home",
}: {
  type?: "home" | "album" | "search" | "library" | "player";
}) => {
  switch (type) {
    case "album":
      return <AlbumDetailLoadingSkeleton />;
    case "search":
      return <SearchLoadingSkeleton />;
    case "library":
      return <LibraryLoadingSkeleton />;
    case "player":
      return <PlayerLoadingSkeleton />;
    default:
      return <HomeLoadingSkeleton />;
  }
};

/* =========================================================
   🔹 Styles
========================================================= */

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f5f5f5" },

  skeletonContainer: {
    backgroundColor: "#e0e0e0",
    overflow: "hidden",
    borderRadius: 6,
  },
  gradient: { flex: 1 },

  heroContainer: { marginBottom: 20 },
  heroImage: { width: SCREEN_WIDTH, height: 200 },
  heroOverlay: { position: "absolute", bottom: 20, left: 20 },
  heroTitle: { height: 30, width: 200, marginBottom: 8 },
  heroSubtitle: { height: 20, width: 120 },

  albumCard: { width: 140, margin: 10 },
  albumImage: { width: 140, height: 140, marginBottom: 8 },
  albumTitle: { height: 18, marginBottom: 4 },
  albumArtist: { height: 14, width: "70%" },

  trackItem: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
  },
  trackNumber: { width: 30, height: 20, marginRight: 10 },
  trackInfo: { flex: 1 },
  trackTitle: { height: 16, marginBottom: 6 },
  trackArtist: { height: 14, width: "60%" },
  trackDuration: { width: 40, height: 14 },

  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    padding: 16,
  },
  sectionTitle: { height: 20, width: 120 },
  sectionSeeAll: { height: 16, width: 60 },

  albumHeader: { flexDirection: "row", padding: 16 },
  albumDetailImage: { width: 120, height: 120, marginRight: 16 },
  albumDetailTitle: { height: 22, marginBottom: 8 },
  albumDetailArtist: { height: 18, marginBottom: 6 },
  albumDetailYear: { height: 16, width: "50%" },

  actionButtons: { flexDirection: "row", padding: 16, gap: 10 },
  playButton: { flex: 1, height: 44 },
  shuffleButton: { width: 44, height: 44 },

  searchBarContainer: { padding: 16 },
  searchBar: { height: 44 },

  categoryChip: {
    height: 36,
    width: 80,
    marginHorizontal: 8,
  },

  tabsContainer: { flexDirection: "row", padding: 16, gap: 10 },
  tab: { flex: 1, height: 40 },

  libraryItem: { flexDirection: "row", padding: 16 },
  libraryImage: { width: 60, height: 60, marginRight: 10 },
  libraryTitle: { height: 16, marginBottom: 6 },
  librarySubtitle: { height: 14, width: "60%" },

  playerContainer: {
    flex: 1,
    alignItems: "center",
    paddingTop: 60,
  },
  playerArtwork: {
    width: SCREEN_WIDTH - 80,
    height: SCREEN_WIDTH - 80,
    marginBottom: 30,
  },
  playerTitle: { height: 22, width: "70%", marginBottom: 8 },
  playerArtist: { height: 18, width: "50%", marginBottom: 20 },

  progressBar: { width: "80%", height: 4, marginBottom: 20 },

  controlsContainer: {
    flexDirection: "row",
    gap: 30,
  },
  controlButton: { width: 44, height: 44 },
  playButtonLarge: { width: 64, height: 64 },
});
