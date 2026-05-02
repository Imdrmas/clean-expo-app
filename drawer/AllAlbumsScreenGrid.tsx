// screens/AllAlbumsScreenGrid.tsx
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect } from "@react-navigation/native";
import { useRouter } from "expo-router";
import React, { useCallback, useRef, useState } from "react";
import {
  ActivityIndicator,
  Animated,
  Dimensions,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import Colors from "../constants/Colors";
import { useAlbums } from "../context/AlbumContext";

import { admobService } from "../services/AdMobService";
import { Album } from "../types/album";
import { fontSize, spacing } from "../utils/responsive";
import AlbumCard from "./AlbumCard";
import AppBanner from "../screens/ads/AppBanner";

const { width } = Dimensions.get("window");
const NUM_COLUMNS = 2;
const CARD_WIDTH = (width - spacing.lg * 2 - spacing.md) / NUM_COLUMNS;

const AllAlbumsScreenGrid = () => {
  const router = useRouter();
  const { albums: allAlbums, loading: albumsLoading } = useAlbums();
  const [displayedAlbums, setDisplayedAlbums] = useState<Album[]>([]);
  const [albumsToShow, setAlbumsToShow] = useState(10);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<"title" | "year">("title");

  const scrollY = useRef(new Animated.Value(0)).current;
  const flatListRef = useRef<Animated.FlatList>(null);

  // Helper to normalize album data
  const normalizeAlbums = useCallback((albumsData: any[]): Album[] => {
    if (!albumsData || !Array.isArray(albumsData)) return [];

    return albumsData.map((album) => ({
      ...album,
      id: album?.id || `album-${Math.random()}`,
      title: album?.title || "بدون عنوان",
      artist: album?.artist || album?.artistName || "فنان",
      year: album?.released
        ? parseInt(album.released)
        : new Date().getFullYear(),
      image: album?.image || "",
      backgroundColor: album?.backgroundColor || Colors.dark.accent,
      source: album?.source || "",
      tracks: album?.tracks || [],
    }));
  }, []);

  // Filter and sort albums
  const filterAndSortAlbums = useCallback(
    (
      albums: Album[],
      query: string,
      sort: "title" | "year",
      limit?: number,
    ) => {
      if (!albums || !Array.isArray(albums)) return [];

      let filtered = [...albums];

      if (query && query.trim()) {
        const lowerQuery = query.toLowerCase();
        filtered = filtered.filter(
          (album) =>
            (album.title?.toLowerCase() || "").includes(lowerQuery) ||
            (album.artist?.toLowerCase() || "").includes(lowerQuery) ||
            (album.source?.toLowerCase() || "").includes(lowerQuery),
        );
      }

      filtered.sort((a, b) => {
        if (sort === "title") {
          return (a.title || "").localeCompare(b.title || "");
        } else {
          return (b.year || 0) - (a.year || 0);
        }
      });

      const result = limit ? filtered.slice(0, limit) : filtered;
      setDisplayedAlbums(result);
      return result;
    },
    [],
  );

  // Load albums from context
  const loadAlbums = useCallback(() => {
    setLoading(true);
    setError(null);

    try {
      if (!allAlbums || allAlbums.length === 0) {
        console.log("❌ No albums data available");
        setError("لا توجد ألبومات");
        setDisplayedAlbums([]);
        setLoading(false);
        return;
      }

      const normalizedAlbums = normalizeAlbums(allAlbums);
      setAlbumsToShow(10);
      filterAndSortAlbums(normalizedAlbums, searchQuery, sortBy, 10);
    } catch (err) {
      console.error("Error loading albums:", err);
      setError("حدث خطأ في تحميل الألبومات");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [allAlbums, normalizeAlbums, filterAndSortAlbums, searchQuery, sortBy]);

  // Handle search
  const handleSearch = useCallback(
    (query: string) => {
      setSearchQuery(query);
      setAlbumsToShow(10);
      if (allAlbums && allAlbums.length > 0) {
        const normalizedAlbums = normalizeAlbums(allAlbums);
        filterAndSortAlbums(normalizedAlbums, query, sortBy, 10);
      }
    },
    [allAlbums, normalizeAlbums, filterAndSortAlbums, sortBy],
  );

  // Handle sort change
  const handleSortChange = useCallback(() => {
    const newSort = sortBy === "title" ? "year" : "title";
    setSortBy(newSort);
    setAlbumsToShow(10);
    if (allAlbums && allAlbums.length > 0) {
      const normalizedAlbums = normalizeAlbums(allAlbums);
      filterAndSortAlbums(normalizedAlbums, searchQuery, newSort, 10);
    }
  }, [sortBy, allAlbums, normalizeAlbums, filterAndSortAlbums, searchQuery]);

  // Load more albums when reaching end of list
  const handleEndReached = useCallback(() => {
    if (
      allAlbums &&
      allAlbums.length > 0 &&
      displayedAlbums.length < allAlbums.length
    ) {
      const newLimit = Math.min(albumsToShow + 10, allAlbums.length);
      setAlbumsToShow(newLimit);
      const normalizedAlbums = normalizeAlbums(allAlbums);
      filterAndSortAlbums(normalizedAlbums, searchQuery, sortBy, newLimit);
    }
  }, [
    allAlbums,
    displayedAlbums.length,
    albumsToShow,
    normalizeAlbums,
    filterAndSortAlbums,
    searchQuery,
    sortBy,
  ]);

  // Refresh list
  const onRefresh = useCallback(() => {
    setRefreshing(true);
    loadAlbums();
  }, [loadAlbums]);

  // Handle album press
  const handleAlbumPress = useCallback(
    (album: Album) => {
      if (!album?.id) return;
      router.push({
        pathname: "/album-details/[albumId]",
        params: {
          albumId: album.id,
          albumTitle: album.title || "ألبوم",
        },
      });
    },
    [router],
  );

  // Reload on focus when albums are ready
  useFocusEffect(
    useCallback(() => {
      if (
        !albumsLoading &&
        allAlbums &&
        allAlbums.length > 0 &&
        displayedAlbums.length === 0
      ) {
        loadAlbums();
      } else if (!albumsLoading && (!allAlbums || allAlbums.length === 0)) {
        setLoading(false);
      }
    }, [albumsLoading, allAlbums?.length, displayedAlbums.length, loadAlbums]),
  );

  // Render loading state
  if ((albumsLoading || loading) && displayedAlbums.length === 0) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color={Colors.dark.accent} />
        <Text style={styles.loadingText}>جاري تحميل الألبومات...</Text>
      </View>
    );
  }

  // Render error state
  if (error && displayedAlbums.length === 0) {
    return (
      <View style={styles.centerContainer}>
        <Ionicons
          name="alert-circle-outline"
          size={48}
          color={Colors.dark.error}
        />
        <Text style={styles.errorText}>{error}</Text>
        <TouchableOpacity style={styles.retryButton} onPress={loadAlbums}>
          <Text style={styles.retryButtonText}>حاول مرة أخرى</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // Empty state
  if (!loading && displayedAlbums.length === 0 && !albumsLoading) {
    return (
      <View style={styles.centerContainer}>
        <Ionicons
          name="albums-outline"
          size={64}
          color={Colors.dark.textSecondary}
        />
        <Text style={styles.emptyText}>لا توجد ألبومات</Text>
        <TouchableOpacity style={styles.retryButton} onPress={loadAlbums}>
          <Text style={styles.retryButtonText}>تحديث</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // Header component with search and sort
  const HeaderComponent = () => (
    <Animated.View
      style={[
        styles.header,
        {
          opacity: scrollY.interpolate({
            inputRange: [0, 100],
            outputRange: [1, 0.9],
            extrapolate: "clamp",
          }),
        },
      ]}
    >
      <Text style={styles.headerTitle}>جميع الألبومات</Text>
      <Text style={styles.headerSubtitle}>
        {displayedAlbums.length} ألبوم • استكشف الموسيقى
      </Text>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <Ionicons
          name="search-outline"
          size={20}
          color={Colors.dark.textSecondary}
        />
        <TextInput
          style={styles.searchInput}
          placeholder="ابحث عن ألبوم أو فنان..."
          placeholderTextColor={Colors.dark.textSecondary}
          value={searchQuery}
          onChangeText={handleSearch}
        />
        {searchQuery.length > 0 && (
          <TouchableOpacity onPress={() => handleSearch("")}>
            <Ionicons
              name="close-circle"
              size={20}
              color={Colors.dark.textSecondary}
            />
          </TouchableOpacity>
        )}
      </View>

      {/* Sort Button */}
      <TouchableOpacity style={styles.sortButton} onPress={handleSortChange}>
        <Ionicons name="funnel-outline" size={16} color={Colors.dark.accent} />
        <Text style={styles.sortButtonText}>
          ترتيب حسب: {sortBy === "title" ? "الاسم" : "السنة"}
        </Text>
      </TouchableOpacity>
    </Animated.View>
  );

  const renderItem = ({ item }: { item: Album }) => {
    if (!item) return null;
    return (
      <View style={styles.cardWrapper}>
        <AlbumCard album={item} onPress={handleAlbumPress} />
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <Animated.FlatList
        ref={flatListRef}
        data={displayedAlbums}
        keyExtractor={(item, index) => `${item?.id || index}-${index}`}
        renderItem={renderItem}
        ListHeaderComponent={HeaderComponent}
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
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { y: scrollY } } }],
          { useNativeDriver: true },
        )}
        scrollEventThrottle={16}
        initialNumToRender={10}
        maxToRenderPerBatch={10}
        windowSize={10}
        removeClippedSubviews={true}
        numColumns={NUM_COLUMNS}
        columnWrapperStyle={styles.columnWrapper}
        onEndReached={handleEndReached}
        onEndReachedThreshold={0.3}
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
    marginBottom: 30,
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
    marginBottom: spacing.md,
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.dark.surface,
    borderRadius: 12,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    marginBottom: spacing.md,
    gap: spacing.sm,
  },
  searchInput: {
    flex: 1,
    fontSize: fontSize.md,
    color: Colors.dark.text,
    padding: 0,
  },
  sortButton: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    backgroundColor: Colors.dark.surfaceVariant,
    borderRadius: 8,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    gap: spacing.sm,
  },
  sortButtonText: {
    fontSize: fontSize.sm,
    color: Colors.dark.accent,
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
    marginBottom: spacing.md,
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
  cardWrapper: {
    width: CARD_WIDTH,
  },
  columnWrapper: {
    justifyContent: "space-between",
    paddingHorizontal: spacing.md,
    gap: spacing.md,
  },
  adContainer: {
    alignItems: "center",
    marginVertical: 8,
    marginBottom: 20,
  },
});

export default AllAlbumsScreenGrid;
