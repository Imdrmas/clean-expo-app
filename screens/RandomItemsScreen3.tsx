// screens/RandomItemsHorizontal.tsx
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect } from "@react-navigation/native";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import React, { useCallback, useRef, useState } from "react";
import {
  Animated,
  Dimensions,
  FlatList,
  RefreshControl,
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

const { width: screenWidth } = Dimensions.get("window");
const CARD_WIDTH = screenWidth * 0.7;
const CARD_HEIGHT = CARD_WIDTH * 1.2;

interface RandomItem {
  id: string;
  title: string;
  subtitle: string;
  image: string;
  type: "album" | "artist" | "song";
  backgroundColor: string;
  data: any;
}

const RandomItemsHorizontal: React.FC = () => {
  const router = useRouter();
  const [randomItems, setRandomItems] = useState<RandomItem[]>([]);
  const [allAlbums, setAllAlbums] = useState<Album[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { playSong, currentSong, isPlaying } = useAudio();
  const flatListRef = useRef<FlatList>(null);

  // Add refs to track generation state
  const hasGeneratedItems = useRef(false);
  const isInitialLoad = useRef(true);
  const isGeneratingRef = useRef(false);

  // Animation values
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const spinValue = useRef(new Animated.Value(0)).current;

  const FALLBACK_IMAGE = "https://i.postimg.cc/QxWMzf4j/icon.png";

  const startSpinAnimation = useCallback(() => {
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
    (albums: Album[], forceGenerate = false) => {
      // Prevent multiple simultaneous generations
      if (isGeneratingRef.current) {
        console.log("⏳ Already generating, skipping...");
        return;
      }

      // Skip if we already have items and not forcing generation
      if (
        !forceGenerate &&
        hasGeneratedItems.current &&
        randomItems.length > 0
      ) {
        console.log("✅ Items already generated, skipping regeneration");
        return;
      }

      if (!albums || albums.length === 0) {
        setRandomItems([]);
        setLoading(false);
        return;
      }

      isGeneratingRef.current = true;
      console.log(
        `🎲 Generating random items from ${albums.length} albums (force: ${forceGenerate})`,
      );

      const items: RandomItem[] = [];

      // Get random albums (3-5 items)
      const shuffledAlbums = [...albums].sort(() => Math.random() - 0.5);
      const randomAlbumsCount = Math.min(
        5,
        Math.max(3, Math.floor(Math.random() * 3) + 3),
      );
      const randomAlbums = shuffledAlbums.slice(0, randomAlbumsCount);

      randomAlbums.forEach((album) => {
        items.push({
          id: album.id,
          title: album.title || "بدون عنوان",
          subtitle: album.artist || "فنان",
          image: album.image || FALLBACK_IMAGE,
          type: "album",
          data: album,
          backgroundColor: album.backgroundColor || "#000",
        });
      });

      // Get random artists (2-3 items)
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
      const randomArtistsCount = Math.min(3, shuffledArtists.length);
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

      // Get random songs (3-4 items)
      const allSongs: any[] = [];
      albums.forEach((album) => {
        if (album.tracks && album.tracks.length > 0) {
          album.tracks.forEach((track, index) => {
            allSongs.push({
              id: track.id || `${album.id}-${index}`,
              title: track.title,
              artist: album.artist,
              albumId: album.id,
              albumTitle: album.title,
              image: album.image || FALLBACK_IMAGE,
              track: track,
              album: album,
              url: track.url,
              backgroundColor: album.backgroundColor || "#000",
            });
          });
        }
      });

      if (allSongs.length > 0) {
        const shuffledSongs = [...allSongs].sort(() => Math.random() - 0.5);
        const randomSongsCount = Math.min(
          4,
          Math.max(3, Math.floor(Math.random() * 2) + 3),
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
            backgroundColor: song.album.backgroundColor || "#000",
          });
        });
      }

      // Shuffle final items
      const shuffledItems = [...items].sort(() => Math.random() - 0.5);

      setRandomItems(shuffledItems);
      setLoading(false);
      hasGeneratedItems.current = true;
      isGeneratingRef.current = false;

      if (items.length < 4) {
        console.log("⚠️ Not enough items, filling fallback...");
        const fallback = albums.slice(0, 4 - items.length);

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

      // Animate entrance only on initial load
      if (isInitialLoad.current) {
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 600,
          useNativeDriver: true,
        }).start();
        isInitialLoad.current = false;
      }
    },
    [FALLBACK_IMAGE, fadeAnim, randomItems.length],
  );

  // Fetch albums from Cloud Storage
  const fetchAlbums = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      console.log("🌐 Fetching albums from Cloud Storage...");
      const albums = await cloudData.fetchAlbums();

      if (albums && albums.length > 0) {
        console.log(`📀 Fetched ${albums.length} albums`);
        setAllAlbums(albums);
        // Reset generation flag and generate new items
        hasGeneratedItems.current = false;
        generateRandomItems(albums, true);
      } else {
        setError("لا توجد ألبومات متاحة");
        setLoading(false);
      }
    } catch (err: any) {
      console.error("Error fetching albums:", err);
      setError(err.message || "فشل تحميل البيانات");
      setLoading(false);
    } finally {
      setRefreshing(false);
    }
  }, [generateRandomItems]);

  const onRefresh = useCallback(() => {
    console.log("🔄 Manual refresh triggered");
    startSpinAnimation();
    setRefreshing(true);
    if (allAlbums.length > 0) {
      // Force regeneration on manual refresh
      hasGeneratedItems.current = false;
      generateRandomItems(allAlbums, true);
      setTimeout(() => setRefreshing(false), 500);
    } else {
      fetchAlbums();
    }
  }, [allAlbums, fetchAlbums, generateRandomItems, startSpinAnimation]);

  useFocusEffect(
    useCallback(() => {
      console.log("📍 Screen focused");
      console.log("📊 allAlbums length:", allAlbums.length);
      console.log("🎲 randomItems length:", randomItems.length);
      console.log("🏁 hasGeneratedItems:", hasGeneratedItems.current);

      if (allAlbums.length === 0) {
        console.log("📀 No albums, fetching...");
        fetchAlbums();
      } else if (!hasGeneratedItems.current && randomItems.length === 0) {
        console.log("🎲 Generating items for first time...");
        generateRandomItems(allAlbums, true);
      } else {
        console.log("✅ Keeping existing items, no regeneration needed");
        // Just ensure loading is false
        setLoading(false);
      }
    }, [allAlbums, fetchAlbums, generateRandomItems, randomItems.length]),
  );

  const handlePlaySong = async (item: RandomItem) => {
    if (item.type === "song" && item.data) {
      const songData = {
        id: item.data.id,
        title: item.data.title,
        artist: item.data.artist,
        url: item.data.url || item.data.track?.url,
        artwork: item.image,
        duration: item.data.duration || item.data.track?.duration,
        backgroundColor: item.data.background,
      };

      console.log("🎵 Playing song:", songData.title);
      await playSong(songData);
    }
  };

  const handleItemPress = (item: RandomItem) => {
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
      // Play song directly when pressing song card
      handlePlaySong(item);
    }
  };

  // Render item component
  const RandomItemCard = React.memo(
    ({ item, index }: { item: RandomItem; index: number }) => {
      const translateX = useRef(new Animated.Value(100)).current;
      const itemOpacity = useRef(new Animated.Value(0)).current;
      const scale = useRef(new Animated.Value(0.9)).current;

      React.useEffect(() => {
        Animated.parallel([
          Animated.timing(itemOpacity, {
            toValue: 1,
            duration: 400,
            delay: index * 100,
            useNativeDriver: true,
          }),
          Animated.spring(translateX, {
            toValue: 0,
            friction: 8,
            tension: 40,
            delay: index * 100,
            useNativeDriver: true,
          }),
          Animated.spring(scale, {
            toValue: 1,
            friction: 8,
            tension: 40,
            delay: index * 100,
            useNativeDriver: true,
          }),
        ]).start();
      }, [index]);

      // Get gradient colors based on type
      const getGradientColors = (): [string, string] => {
        switch (item.type) {
          case "album":
            return ["#667eea", "#764ba2"];
          case "artist":
            return ["#f093fb", "#f5576c"];
          case "song":
            return ["#4facfe", "#00f2fe"];
          default:
            return ["#667eea", "#764ba2"];
        }
      };

      const isCurrentSong = currentSong?.id === item.id && item.type === "song";

      return (
        <Animated.View
          style={[
            styles.cardWrapper,
            {
              opacity: itemOpacity,
              transform: [{ translateX }, { scale }],
            },
          ]}
        >
          <TouchableOpacity
            style={styles.card}
            onPress={() => handleItemPress(item)}
            activeOpacity={0.8}
          >
            <LinearGradient
              colors={getGradientColors()}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.gradientBackground}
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
                  colors={["transparent", "rgba(0,0,0,0.9)"]}
                  style={styles.imageOverlay}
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
                    size={14}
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
                <View style={styles.playOverlay}>
                  {item.type === "song" && isCurrentSong && isPlaying ? (
                    <Ionicons name="pause-circle" size={50} color="#fff" />
                  ) : (
                    <Ionicons name="play-circle" size={50} color="#fff" />
                  )}
                </View>
              </View>
              <View style={styles.cardContent}>
                <Text style={styles.title} numberOfLines={1}>
                  {item.title}
                </Text>
                <Text style={styles.subtitle} numberOfLines={1}>
                  <Ionicons
                    name={item.type === "artist" ? "people" : "time"}
                    size={12}
                    color="rgba(255,255,255,0.8)"
                  />{" "}
                  {item.subtitle}
                </Text>
              </View>
            </LinearGradient>
          </TouchableOpacity>
        </Animated.View>
      );
    },
  );
  RandomItemCard.displayName = "RandomItemCard";

  const renderItem = useCallback(
    ({ item, index }: { item: RandomItem; index: number }) => (
      <RandomItemCard item={item} index={index} />
    ),
    [],
  );

  if (error && randomItems.length === 0) {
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
        <TouchableOpacity style={styles.retryButton} onPress={fetchAlbums}>
          <Text style={styles.retryButtonText}>حاول مرة أخرى</Text>
        </TouchableOpacity>
      </LinearGradient>
    );
  }

  if (randomItems.length === 0 && !loading) {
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
        <TouchableOpacity style={styles.retryButton} onPress={fetchAlbums}>
          <Text style={styles.retryButtonText}>تحديث</Text>
        </TouchableOpacity>
      </LinearGradient>
    );
  }

  return (
    <View style={{ flex: 1 }}>
      <LinearGradient
        colors={[Colors.dark.background, Colors.dark.surface]}
        style={styles.container}
      >
        <Animated.View style={[styles.header, { opacity: fadeAnim }]}>
          <View>
            <Text style={styles.headerTitle}>🎲 اكتشاف عشوائي</Text>
            <Text style={styles.headerSubtitle}>
              {randomItems.length} عنصر • اضغط على الأغنية للتشغيل
            </Text>
          </View>
          <View style={styles.headerButtons}>
            <TouchableOpacity onPress={onRefresh} style={styles.shuffleButton}>
              <Animated.View style={{ transform: [{ rotate: spin }] }}>
                <Ionicons name="shuffle" size={24} color={Colors.dark.accent} />
              </Animated.View>
            </TouchableOpacity>
          </View>
        </Animated.View>

        <Animated.View style={{ flex: 1, opacity: fadeAnim }}>
          <FlatList
            ref={flatListRef}
            data={randomItems}
            keyExtractor={(item, index) => `${item.id}-${index}`}
            renderItem={renderItem}
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.listContent}
            snapToInterval={CARD_WIDTH + spacing.md}
            decelerationRate="fast"
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={onRefresh}
                tintColor={Colors.dark.accent}
                colors={[Colors.dark.accent]}
              />
            }
            ListEmptyComponent={
              !loading ? (
                <View style={styles.emptyContainer}>
                  <Text style={styles.emptyText}>لا توجد عناصر</Text>
                </View>
              ) : null
            }
          />
        </Animated.View>

        {/* Indicator dots */}
        {randomItems.length > 0 && (
          <View style={styles.dotsContainer}>
            {randomItems.slice(0, 5).map((_, index) => (
              <View key={index} style={styles.dot} />
            ))}
          </View>
        )}
      </LinearGradient>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  listContent: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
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
    fontSize: 24,
    fontWeight: "bold",
    color: Colors.dark.text,
    marginBottom: spacing.xs,
  },
  headerSubtitle: {
    fontSize: fontSize.sm,
    color: Colors.dark.textSecondary,
  },
  headerButtons: {
    flexDirection: "row",
    gap: spacing.sm,
  },
  scrollButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.dark.surface,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: Colors.dark.accent,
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
  emptyContainer: {
    width: screenWidth,
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: spacing.xl,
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
    width: CARD_WIDTH,
    marginRight: spacing.md,
  },
  card: {
    borderRadius: 16,
    overflow: "hidden",
    elevation: 5,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
  },
  gradientBackground: {
    flex: 1,
  },
  imageContainer: {
    position: "relative",
    width: "100%",
    height: CARD_HEIGHT * 0.7,
  },
  image: {
    width: "100%",
    height: "100%",
  },
  imageOverlay: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: "50%",
  },
  typeBadge: {
    position: "absolute",
    top: 12,
    right: 12,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.7)",
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 5,
    gap: 6,
  },
  typeText: {
    fontSize: 11,
    color: "#fff",
    fontWeight: "600",
  },
  playOverlay: {
    position: "absolute",
    bottom: 12,
    right: 12,
    opacity: 0.9,
  },
  cardContent: {
    padding: spacing.md,
    gap: 6,
  },
  title: {
    fontSize: fontSize.md,
    fontWeight: "700",
    color: "#fff",
  },
  subtitle: {
    fontSize: fontSize.sm,
    color: "rgba(255,255,255,0.8)",
  },
  dotsContainer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: spacing.md,
    gap: spacing.xs,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.dark.accent,
    opacity: 0.5,
  },
});

RandomItemsHorizontal.displayName = "RandomItemsHorizontal";

export default RandomItemsHorizontal;
