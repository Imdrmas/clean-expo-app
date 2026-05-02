import { useFocusEffect } from "@react-navigation/native";
import { useRouter } from "expo-router";
import React, { useCallback, useRef, useState } from "react";
import {
  ActivityIndicator,
  Animated,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import Colors from "../constants/Colors";
import AppBanner from "../screens/ads/AppBanner";
import { cloudData } from "../services/CloudDataService";
import { Artist } from "../types/artist";
import { fontSize, spacing } from "../utils/responsive";
import ArtistCard from "./ArtistCard";

const ITEMS_PER_PAGE = 20;

const ArtistScreen = ({ navigation }: any) => {
  const router = useRouter();
  const [artists, setArtists] = useState<Artist[]>([]);
  const [allAlbums, setAllAlbums] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [error, setError] = useState<string | null>(null);

  const scrollY = useRef(new Animated.Value(0)).current;
  const flatListRef = useRef<FlatList>(null);

  const FALLBACK_IMAGE = "https://i.postimg.cc/QxWMzf4j/icon.png";

  // Extract genres based on source/category
  const extractGenresFromSource = (source: string): string[] => {
    const genreMap: Record<string, string[]> = {
      abuelsid: ["سوداني", "كلاسيكي"],
      "al-kabli": ["سوداني", "كلاسيكي"],
      elhagiba: ["سوداني", "روحاني"],
      elhoot: ["سوداني", "بوب"],
      elhootawd: ["سوداني", "عود"],
      madih: ["ديني", "روحاني"],
      "moataz-sabahi": ["عربي", "بوب"],
      "muhammad-al-amin": ["سوداني", "كلاسيكي"],
      "mohammed-wardi": ["سوداني", "كلاسيكي"],
      naderkhader: ["عربي", "بوب"],
      youngartists: ["شبابي", "بوب"],
      "taha-suleiman": ["سوداني", "طرب"],
      tambour: ["سوداني", "تقليدي"],
      girlssongs: ["نسائي", "بوب"],
      "insaf-madany": ["سوداني", "كلاسيكي"],
      "nada-qalaa": ["عربي", "بوب"],
      "first-generation": ["سوداني", "قديم"],
      "eighties-generation": ["سوداني", "كلاسيكي"],
    };
    return genreMap[source] || ["سوداني", "موسيقى"];
  };

  // Extract unique artists from albums
  const extractUniqueArtistsFromAlbums = useCallback(
    (albums: any[]): Artist[] => {
      if (!albums || !Array.isArray(albums) || albums.length === 0) {
        return [];
      }

      const artistMap = new Map<string, Artist>();

      albums.forEach((album) => {
        if (!album) return;

        const artistName = album.artist || album.artistName || album.source;

        if (!artistName) return;

        if (!artistMap.has(artistName)) {
          // Get all albums by this artist
          const artistAlbums = albums.filter(
            (a) => (a?.artist || a?.artistName || a?.source) === artistName,
          );

          // Find image from any of the artist's albums
          let artistImage = FALLBACK_IMAGE;
          for (const a of artistAlbums) {
            const img = a.image || a.imageUrl || a.coverImage;
            if (img && typeof img === "string" && img.startsWith("http")) {
              artistImage = img;
              break;
            }
          }

          const totalTracks = artistAlbums.reduce(
            (sum, a) => sum + (a?.tracks?.length || 0),
            0,
          );

          const artist: Artist = {
            id: `artist-${artistName.replace(/\s+/g, "-").toLowerCase()}`,
            name: artistName,
            imageUrl: artistImage,
            coverImage: artistImage,
            followers: Math.floor(Math.random() * 10000000) + 100000,
            monthlyListeners: Math.floor(Math.random() * 5000000) + 50000,
            topTracks: totalTracks,
            isVerified: artistAlbums.length >= 3,
            genres: extractGenresFromSource(album.source),
            bio: `${artistName} هو فنان موهوب يقدم أجمل الأغاني والألبومات.`,
            albumCount: artistAlbums.length,
            trackCount: totalTracks,
          };

          artistMap.set(artistName, artist);
        }
      });

      return Array.from(artistMap.values());
    },
    [],
  );

  // Load artists from Cloud Storage
  const loadArtists = useCallback(
    async (page: number = 1, isRefresh: boolean = false) => {
      if (isRefresh) {
        setRefreshing(true);
      } else if (page === 1) {
        setLoading(true);
      } else {
        setLoadingMore(true);
      }

      setError(null);

      try {
        console.log("🌐 Fetching albums from Cloud Storage...");
        const albumsData = await cloudData.fetchAlbums();

        console.log(
          `📦 Received albums data: ${albumsData?.length || 0} albums`,
        );

        if (
          !albumsData ||
          !Array.isArray(albumsData) ||
          albumsData.length === 0
        ) {
          console.log("❌ No albums data found");
          setError("لا توجد ألبومات");
          setArtists([]);
          setAllAlbums([]);
          setLoading(false);
          setRefreshing(false);
          return;
        }

        setAllAlbums(albumsData);

        const uniqueArtists = extractUniqueArtistsFromAlbums(albumsData);
        console.log(`👨‍🎤 Found ${uniqueArtists.length} unique artists`);

        if (uniqueArtists.length === 0) {
          setError("لا توجد فنانين");
          setArtists([]);
          setLoading(false);
          setRefreshing(false);
          return;
        }

        const start = (page - 1) * ITEMS_PER_PAGE;
        const end = start + ITEMS_PER_PAGE;
        const paginatedArtists = uniqueArtists.slice(start, end);
        const hasMoreData = end < uniqueArtists.length;

        if (isRefresh || page === 1) {
          setArtists(paginatedArtists);
        } else {
          setArtists((prev) => [...prev, ...paginatedArtists]);
        }

        setHasMore(hasMoreData);
        setCurrentPage(page + 1);

        console.log(
          `✅ Loaded ${paginatedArtists.length} artists (total: ${uniqueArtists.length})`,
        );
      } catch (err: any) {
        console.error("❌ Error loading artists:", err);
        setError(err.message || "حدث خطأ في تحميل الفنانين");
      } finally {
        setLoading(false);
        setLoadingMore(false);
        setRefreshing(false);
      }
    },
    [extractUniqueArtistsFromAlbums],
  );

  // Load more when reaching end
  const loadMore = useCallback(() => {
    if (!loadingMore && hasMore && !loading) {
      loadArtists(currentPage);
    }
  }, [loadingMore, hasMore, loading, currentPage, loadArtists]);

  // Refresh list
  const onRefresh = useCallback(() => {
    loadArtists(1, true);
  }, [loadArtists]);

  // Handle artist press
  const handleArtistPress = useCallback(
    (artist: Artist) => {
      const firstAlbum = allAlbums.find(
        (album) =>
          (album.artist || album.artistName || album.source) === artist.name,
      );
      if (firstAlbum) {
        router.push({
          pathname: "/album-details/[albumId]",
          params: {
            albumId: firstAlbum.id,
            albumTitle: firstAlbum.title,
          },
        });
      }
    },
    [allAlbums, router],
  );

  // Reload on focus
  useFocusEffect(
    useCallback(() => {
      if (artists.length === 0 && !loading) {
        loadArtists(1);
      }
    }, [artists.length, loading, loadArtists]),
  );

  // Render loading state
  if (loading && artists.length === 0) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color={Colors.dark.accent} />
        <Text style={styles.loadingText}>جاري تحميل الفنانين...</Text>
      </View>
    );
  }

  // Render error state
  if (error && artists.length === 0) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.errorText}>{error}</Text>
        <TouchableOpacity
          style={styles.retryButton}
          onPress={() => loadArtists(1)}
        >
          <Text style={styles.retryButtonText}>حاول مرة أخرى</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // Empty state
  if (!loading && artists.length === 0 && !error) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.emptyText}>لا يوجد فنانين</Text>
        <TouchableOpacity
          style={styles.retryButton}
          onPress={() => loadArtists(1)}
        >
          <Text style={styles.retryButtonText}>تحديث</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // Header component
  const HeaderComponent = () => (
    <Animated.View
      style={[
        styles.header,
        {
          opacity: scrollY.interpolate({
            inputRange: [0, 100],
            outputRange: [1, 0],
            extrapolate: "clamp",
          }),
        },
      ]}
    >
      <Text style={styles.headerTitle}>الفنانين</Text>
      <Text style={styles.headerSubtitle}>
        {artists.length} فنان • {allAlbums.length} ألبوم
      </Text>
    </Animated.View>
  );

  // Footer loader
  const FooterComponent = () => {
    if (!loadingMore) return null;
    return (
      <View style={styles.footerLoader}>
        <ActivityIndicator size="small" color={Colors.dark.accent} />
        <Text style={styles.footerText}>جاري تحميل المزيد...</Text>
      </View>
    );
  };

  const renderItem = ({ item }: { item: Artist }) => (
    <ArtistCard artist={item} onPress={handleArtistPress} />
  );

  return (
    <View style={styles.container}>
      <FlatList
        ref={flatListRef}
        data={artists}
        keyExtractor={(item, index) => `${item.id}-${index}`}
        renderItem={renderItem}
        ListHeaderComponent={HeaderComponent}
        ListFooterComponent={FooterComponent}
        onEndReached={loadMore}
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
        initialNumToRender={10}
        maxToRenderPerBatch={10}
        windowSize={10}
        removeClippedSubviews={true}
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
  },
  listContent: {
    paddingBottom: spacing.xl,
  },
  header: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xl,
    paddingBottom: spacing.md,
    backgroundColor: Colors.dark.background,
  },
  headerTitle: {
    fontSize: 32,
    fontWeight: "bold",
    color: Colors.dark.text,
    marginBottom: spacing.xs,
  },
  headerSubtitle: {
    fontSize: fontSize.sm,
    color: Colors.dark.textSecondary,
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
    marginTop: spacing.md,
    fontSize: fontSize.md,
    color: Colors.dark.textSecondary,
  },
  errorText: {
    fontSize: fontSize.md,
    color: Colors.dark.error,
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
  emptyText: {
    fontSize: fontSize.md,
    color: Colors.dark.textSecondary,
    textAlign: "center",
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
  adContainer: {
    alignItems: "center",
    marginVertical: 8,
    marginBottom: 20,
  },
});

export default ArtistScreen;
