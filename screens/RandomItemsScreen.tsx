// screens/RandomItemsScreen.tsx
import { Ionicons } from "@expo/vector-icons";
import MasonryList from "@react-native-seoul/masonry-list";
import * as Haptics from "expo-haptics";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Animated,
  AppState,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import Colors from "../constants/Colors";
import { useAudio } from "../context/AudioContext";
import { cloudData } from "../services/CloudDataService";
import { Album } from "../types/album";
import { fontSize, spacing } from "../utils/responsive";

interface RandomItem {
  id: string;
  title: string;
  subtitle: string;
  image: string;
  type: "album" | "artist" | "song";
  data: any;
  backgroundColor?: string;
}

// Move the card component outside to prevent re-renders
const RandomItemCard = React.memo(
  ({
    item,
    index,
    onPress,
  }: {
    item: RandomItem;
    index: number;
    onPress: (item: RandomItem) => void;
  }) => {
    const translateY = useRef(new Animated.Value(50)).current;
    const itemOpacity = useRef(new Animated.Value(0)).current;

    React.useEffect(() => {
      Animated.parallel([
        Animated.timing(itemOpacity, {
          toValue: 1,
          duration: 400,
          delay: index * 80,
          useNativeDriver: true,
        }),
        Animated.spring(translateY, {
          toValue: 0,
          friction: 8,
          tension: 40,
          delay: index * 80,
          useNativeDriver: true,
        }),
      ]).start();
    }, [index]);

    const handlePress = useCallback(() => {
      onPress(item);
    }, [item, onPress]);

    return (
      <Animated.View
        style={[
          styles.cardWrapper,
          {
            opacity: itemOpacity,
            transform: [{ translateY }],
          },
        ]}
      >
        <TouchableOpacity
          style={styles.card}
          onPress={handlePress}
          activeOpacity={0.8}
        >
          <View style={styles.imageContainer}>
            <Image
              source={{ uri: item.image }}
              style={styles.image}
              contentFit="cover"
              cachePolicy="memory-disk"
              transition={200}
            />
            <LinearGradient
              colors={["transparent", "rgba(0,0,0,0.8)"]}
              style={styles.gradient}
            />
            <View style={styles.typeBadge}>
              <Ionicons
                name={
                  item.type === "album"
                    ? "albums"
                    : item.type === "artist"
                      ? "person"
                      : "musical-note"
                }
                size={12}
                color="#fff"
              />
              <Text style={styles.typeText}>
                {item.type === "album"
                  ? "ألبوم"
                  : item.type === "artist"
                    ? "فنان"
                    : "أغنية"}
              </Text>
            </View>
          </View>
          <View style={styles.cardContent}>
            <Text style={styles.title} numberOfLines={1}>
              {item.title}
            </Text>
            <Text style={styles.subtitle} numberOfLines={1}>
              {item.subtitle}
            </Text>
          </View>
        </TouchableOpacity>
      </Animated.View>
    );
  },
);
RandomItemCard.displayName = "RandomItemCard";

const RandomItemsScreen: React.FC = () => {
  RandomItemsScreen.displayName = "RandomItemsScreen";
  const router = useRouter();
  const { playSong } = useAudio();

  // Use refs to persist data across re-renders
  const randomItemsRef = useRef<RandomItem[]>([]);
  const allAlbumsRef = useRef<Album[]>([]);
  const isFirstLoadRef = useRef(true);
  const isGeneratingRef = useRef(false);
  const lastRegenerateTimeRef = useRef(0);

  const [, forceUpdate] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Animation values
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const spinValue = useRef(new Animated.Value(0)).current;

  const FALLBACK_IMAGE = "https://i.postimg.cc/QxWMzf4j/icon.png";

  // Spin animation for shuffle icon
  const startSpinAnimation = React.useCallback(() => {
    spinValue.setValue(0);
    Animated.timing(spinValue, {
      toValue: 1,
      duration: 500,
      useNativeDriver: true,
    }).start();
  }, [spinValue]);

  const spin = spinValue.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "360deg"],
  });

  // Generate random items from albums
  const generateRandomItems = useCallback(
    (albums: Album[], shouldForceRegenerate = false) => {
      // Prevent multiple simultaneous generations
      if (isGeneratingRef.current) {
        console.log("⏳ Already generating, skipping...");
        return;
      }

      const now = Date.now();
      // Don't regenerate more than once per second unless forced
      if (
        !shouldForceRegenerate &&
        now - lastRegenerateTimeRef.current < 1000
      ) {
        console.log("⏱️ Skipping regenerate, too soon");
        return;
      }

      console.log(
        "🎲 generateRandomItems called, force:",
        shouldForceRegenerate,
      );
      console.log("📊 Albums count:", albums?.length);

      if (!albums || albums.length === 0) {
        console.log("❌ No albums to generate items from");
        randomItemsRef.current = [];
        forceUpdate({});
        setLoading(false);
        return;
      }

      isGeneratingRef.current = true;
      lastRegenerateTimeRef.current = now;

      const items: RandomItem[] = [];

      // Get random albums (2-4 items)
      const shuffledAlbums = [...albums].sort(() => Math.random() - 0.5);
      const randomAlbumsCount = Math.min(
        4,
        Math.max(2, Math.floor(Math.random() * 3) + 2),
      );
      const randomAlbums = shuffledAlbums.slice(0, randomAlbumsCount);

      randomAlbums.forEach((album) => {
        items.push({
          id: album.id || `album-${Math.random()}`,
          title: album.title || "بدون عنوان",
          subtitle: album.artist || "فنان",
          image: album.image || FALLBACK_IMAGE,
          type: "album",
          data: album,
          backgroundColor: album.backgroundColor || "#000",
        });
      });

      // Get random artists (1-2 items)
      const artistMap = new Map<
        string,
        {
          name: string;
          image: string;
          albumCount: number;
          backgroundColor?: string;
        }
      >();
      albums.forEach((album) => {
        if (album.artist && !artistMap.has(album.artist)) {
          const artistAlbums = albums.filter((a) => a.artist === album.artist);
          artistMap.set(album.artist, {
            name: album.artist,
            image: album.image || FALLBACK_IMAGE,
            albumCount: artistAlbums.length,
            backgroundColor: album.backgroundColor || "#000",
          });
        }
      });

      const artists = Array.from(artistMap.values());
      const shuffledArtists = [...artists].sort(() => Math.random() - 0.5);
      const randomArtistsCount = Math.min(2, shuffledArtists.length);
      const randomArtists = shuffledArtists.slice(0, randomArtistsCount);

      randomArtists.forEach((artist) => {
        items.push({
          id: `artist-${artist.name}`,
          title: artist.name,
          subtitle: `${artist.albumCount} ألبوم`,
          image: artist.image,
          type: "artist",
          data: artist,
          backgroundColor: artist.backgroundColor || "#000",
        });
      });

      // Get random songs (2-3 items)
      const allSongs: any[] = [];
      albums.forEach((album) => {
        if (
          album.tracks &&
          Array.isArray(album.tracks) &&
          album.tracks.length > 0
        ) {
          album.tracks.forEach((track, index) => {
            allSongs.push({
              id: track.id || `${album.id}-${index}`,
              title: track.title || "بدون عنوان",
              artist: album.artist || "فنان",
              albumId: album.id,
              albumTitle: album.title,
              image: album.image || FALLBACK_IMAGE,
              track: track,
              album: album,
              backgroundColor: album.backgroundColor || "#000",
            });
          });
        }
      });

      if (allSongs.length > 0) {
        const shuffledSongs = [...allSongs].sort(() => Math.random() - 0.5);
        const randomSongsCount = Math.min(
          3,
          Math.max(2, Math.floor(Math.random() * 2) + 2),
        );
        const randomSongs = shuffledSongs.slice(0, randomSongsCount);

        randomSongs.forEach((song) => {
          items.push({
            id: song.id,
            title: song.title || "بدون عنوان",
            subtitle: song.artist || "فنان",
            image: song.image,
            type: "song",
            data: song,
            backgroundColor: song.backgroundColor || "#000",
          });
        });
      }

      // Ensure we have at least 4 items
      if (items.length < 4) {
        console.log("⚠️ Not enough items, filling fallback...");
        const fallbackNeeded = 4 - items.length;
        const fallback = albums.slice(0, fallbackNeeded);

        fallback.forEach((album) => {
          items.push({
            id: `fallback-${album.id}`,
            title: album.title,
            subtitle: album.artist,
            image: album.image || FALLBACK_IMAGE,
            type: "album",
            data: album,
            backgroundColor: album.backgroundColor || "#000",
          });
        });
      }

      // Shuffle final items
      const shuffledItems = [...items].sort(() => Math.random() - 0.5);
      console.log(`✅ Generated ${shuffledItems.length} total random items`);

      // Store in ref and force re-render
      randomItemsRef.current = shuffledItems;
      forceUpdate({});
      setLoading(false);
      isGeneratingRef.current = false;

      // Animate entrance only on first load
      if (isFirstLoadRef.current) {
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 600,
          useNativeDriver: true,
        }).start();
        isFirstLoadRef.current = false;
      }
    },
    [FALLBACK_IMAGE, fadeAnim],
  );

  // Fetch albums from Cloud Storage
  const fetchAlbums = useCallback(
    async (forceRegenerate = false) => {
      try {
        setLoading(true);
        setError(null);
        console.log("🌐 Fetching albums from Cloud Storage...");
        const albums = await cloudData.fetchAlbums();
        console.log(`📀 Fetched ${albums?.length || 0} albums`);

        if (albums && Array.isArray(albums) && albums.length > 0) {
          console.log("✅ Albums fetched successfully");
          allAlbumsRef.current = albums;

          // Only generate if we don't have items or forced
          if (randomItemsRef.current.length === 0 || forceRegenerate) {
            generateRandomItems(albums, forceRegenerate);
          } else {
            setLoading(false);
          }
        } else {
          console.log("⚠️ No albums returned or invalid data structure");
          setError("لا توجد ألبومات متاحة");
          setLoading(false);
        }
      } catch (err: any) {
        console.error("❌ Error fetching albums:", err);
        setError(err.message || "فشل تحميل البيانات");
        setLoading(false);
      }
    },
    [generateRandomItems],
  );

  const onRefresh = useCallback(() => {
    console.log("🔄 Manual refresh triggered");
    startSpinAnimation();
    if (allAlbumsRef.current.length > 0) {
      // Force regenerate on manual refresh
      generateRandomItems(allAlbumsRef.current, true);
    } else {
      fetchAlbums(true);
    }
  }, [fetchAlbums, generateRandomItems, startSpinAnimation]);

  // Only fetch on initial mount
  useEffect(() => {
    console.log("📱 Component mounted");
    fetchAlbums(false);

    // Cleanup on unmount
    return () => {
      console.log("📱 Component unmounting");
      isFirstLoadRef.current = true;
    };
  }, []); // Empty dependency array - only run once

  // Listen for app state changes to prevent regeneration
  useEffect(() => {
    const subscription = AppState.addEventListener("change", (nextAppState) => {
      if (nextAppState === "active") {
        console.log(
          "📱 App became active, current items:",
          randomItemsRef.current.length,
        );
        // Don't regenerate, just ensure loading is false
        setLoading(false);
      }
    });

    return () => {
      subscription.remove();
    };
  }, []);

  const handleItemPress = useCallback(
    (item: RandomItem) => {
      console.log("📱 Pressed item:", item.type, item.title);
      if (item.type === "album") {
        router.push({
          pathname: "/album-details/[albumId]",
          params: {
            albumId: String(item.id),
            albumData: JSON.stringify(item.data),
          },
        });
      } else if (item.type === "artist") {
        router.push({
          pathname: "/artist-details/[artist]",
          params: { artist: item.data.name, name: item.data.name },
        });
      } else if (item.type === "song") {
        router.push({
          pathname: "/album-details/[albumId]",
          params: {
            albumId: String(item.data.albumId),
          },
        });
      }
      try {
        if (
          !item ||
          !item.data ||
          !item.data.tracks ||
          item.data.tracks.length === 0
        ) {
          console.log("No tracks available");
          return;
        }

        const album = item.data;

        // Prepare first track
        const firstTrack = {
          ...album.tracks[0],
          title: album.tracks[0].title || album.title,
          artist: album.artist,
          artwork: album.image,
          duration: album.tracks[0].duration || 180,
          backgroundColor: album.backgroundColor || Colors.dark.accent,
        };

        // Prepare all tracks
        const allTracks = album.tracks.map((track: any) => ({
          ...track,
          artist: album.artist,
          artwork: album.image,
          duration: track.duration || 180,
          backgroundColor: album.backgroundColor || Colors.dark.accent,
        }));

        // Navigate to album details
        router.push({
          pathname: "/album-details/[albumId]",
          params: { albumId: album.id },
        });

        // Play the album
        playSong(firstTrack, album.id, allTracks);

        // Haptic feedback
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      } catch (error) {
        console.error("Error playing album:", error);
      }
    },
    [router, playSong],
  );

  // Memoize the renderItem function to prevent re-renders
  const renderItem = useCallback(
    ({ item, i }: { item: unknown; i: number }) => (
      <RandomItemCard
        item={item as RandomItem}
        index={i}
        onPress={handleItemPress}
      />
    ),
    [handleItemPress],
  );

  // Get current items from ref
  const currentItems = randomItemsRef.current;

  if (error && currentItems.length === 0) {
    return (
      <LinearGradient
        colors={[Colors.dark.background, Colors.dark.surface]}
        style={styles.centerContainer}
      >
        <Ionicons
          name="alert-circle-outline"
          size={48}
          color={Colors.dark.error}
        />
        <Text style={styles.errorText}>{error}</Text>
        <TouchableOpacity
          style={styles.retryButton}
          onPress={() => fetchAlbums(true)}
        >
          <Text style={styles.retryButtonText}>حاول مرة أخرى</Text>
        </TouchableOpacity>
      </LinearGradient>
    );
  }

  if (currentItems.length === 0 && !loading) {
    return (
      <LinearGradient
        colors={[Colors.dark.background, Colors.dark.surface]}
        style={styles.centerContainer}
      >
        <Ionicons
          name="albums-outline"
          size={64}
          color={Colors.dark.textSecondary}
        />
        <Text style={styles.emptyText}>لا توجد محتويات</Text>
        <Text style={styles.emptySubText}>الرجاء التحقق من اتصال الإنترنت</Text>
        <TouchableOpacity
          style={styles.retryButton}
          onPress={() => fetchAlbums(true)}
        >
          <Text style={styles.retryButtonText}>تحديث</Text>
        </TouchableOpacity>
      </LinearGradient>
    );
  }

  return (
    <LinearGradient
      colors={[Colors.dark.background, Colors.dark.surface]}
      style={styles.container}
    >
      <Animated.View style={[styles.header, { opacity: fadeAnim }]}>
        <View>
          <Text style={styles.headerTitle}>🎲 اكتشاف انغام سودانية</Text>
          <Text style={styles.headerSubtitle}>
            {currentItems.length} عنصر • اكتشف شيئاً جديداً
          </Text>
        </View>
        <TouchableOpacity onPress={onRefresh} style={styles.shuffleButton}>
          <Animated.View style={{ transform: [{ rotate: spin }] }}>
            <Ionicons name="shuffle" size={24} color={Colors.dark.accent} />
          </Animated.View>
        </TouchableOpacity>
      </Animated.View>

      <Animated.View style={{ flex: 1, opacity: fadeAnim }}>
        <MasonryList
          key={`masonry-${currentItems.length}`} // Add key to prevent re-renders
          data={currentItems}
          keyExtractor={(item, index) => `${(item as RandomItem).id}-${index}`}
          renderItem={renderItem}
          numColumns={2}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.listContent}
        />
      </Animated.View>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  listContent: {
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.xl,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xl,
    paddingBottom: spacing.lg,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: Colors.dark.text,
    marginBottom: spacing.xs,
  },
  headerSubtitle: {
    fontSize: fontSize.sm,
    color: Colors.dark.textSecondary,
  },
  shuffleButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.dark.surface,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: Colors.dark.accent,
  },
  centerContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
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
  emptyText: {
    fontSize: fontSize.md,
    color: Colors.dark.textSecondary,
    textAlign: "center",
  },
  emptySubText: {
    fontSize: fontSize.sm,
    color: Colors.dark.textSecondary,
    textAlign: "center",
    marginTop: spacing.xs,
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
  cardWrapper: {
    flex: 1,
    margin: spacing.xs,
  },
  card: {
    backgroundColor: Colors.dark.surface,
    borderRadius: 12,
    overflow: "hidden",
    elevation: 3,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  imageContainer: {
    position: "relative",
    width: "100%",
    aspectRatio: 1,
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
    height: 60,
  },
  typeBadge: {
    position: "absolute",
    top: 8,
    right: 8,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.7)",
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 4,
    gap: 4,
  },
  typeText: {
    fontSize: 10,
    color: "#fff",
    fontWeight: "600",
  },
  cardContent: {
    padding: spacing.sm,
  },
  title: {
    fontSize: fontSize.sm,
    fontWeight: "600",
    color: Colors.dark.text,
    marginBottom: 4,
  },
  subtitle: {
    fontSize: fontSize.xs,
    color: Colors.dark.textSecondary,
  },
});

export default RandomItemsScreen;
