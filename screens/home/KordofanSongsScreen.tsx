// screens/KordofanSongsScreen.tsx

import { OptimizedImage } from "@/src/components/home/OptimizedImage";
import { SectionHeader } from "@/src/components/home/SectionHeader";
import Colors from "@/src/constants/Colors";
import { useAlbums } from "@/src/context/AlbumContext"; // ✅ Using AlbumContext
import { useAudio } from "@/src/context/AudioContext";
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect } from "@react-navigation/native";
import * as Haptics from "expo-haptics";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { Href, useRouter } from "expo-router";
import React, { useCallback, useRef, useState } from "react";
import {
  ActivityIndicator,
  Animated,
  Dimensions,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  ToastAndroid,
  TouchableOpacity,
  View,
} from "react-native";
import { fontSize, spacing } from "../../utils/responsive";

const { width } = Dimensions.get("window");
const HEADER_HEIGHT = 250;
const HORIZONTAL_CARD_WIDTH = width * 0.55;
const FEATURED_CARD_WIDTH = width * 0.85;

interface KordofanArtist {
  id?: string;
  title?: string;
  artist: string;
  tracks: any[];
  imageUrl?: string;
  coverImage?: string;
  description?: string;
  listeners?: number;
  source?: string;
  artwork?: string;
  backgroundColor?: string | null;
}

const KordofanSongsScreen = () => {
  const router = useRouter();
  const { albums, loading: albumsLoading } = useAlbums(); // ✅ Use AlbumContext
  const [artists, setArtists] = useState<KordofanArtist[]>([]);
  const [featuredArtists, setFeaturedArtists] = useState<KordofanArtist[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [imageErrors, setImageErrors] = useState<Record<string, boolean>>({});
  const { playSong } = useAudio();
  const scrollY = useRef(new Animated.Value(0)).current;
  const placeholderImage = "https://i.postimg.cc/QxWMzf4j/icon.png";

  const [, setHasError] = useState(false);
  const [, setIsLoading] = useState(true);

  // ✅ Extract Kordofan artists from albums in context
  const extractKordofanArtists = useCallback(
    (albumsData: any[]): KordofanArtist[] => {
      const kordofanArtists: KordofanArtist[] = [];

      // Parcourir tous les albums
      albumsData.forEach((albumItem: any) => {
        // Vérifier si cet album a la source "kordofan-songs"
        if (albumItem.source === "kordofan-songs") {
          if (
            albumItem.artist &&
            albumItem.tracks &&
            albumItem.tracks.length > 0
          ) {
            // Get the best available image
            let imageUrl =
              albumItem.image ||
              albumItem.imageUrl ||
              albumItem.coverImage ||
              albumItem.artwork;

            // Ensure URL is valid
            if (imageUrl && !imageUrl.startsWith("http")) {
              imageUrl = null;
            }

            kordofanArtists.push({
              id: albumItem.id,
              artist: albumItem.artist || albumItem.title || "فنان",
              tracks: albumItem.tracks || [],
              imageUrl: imageUrl,
              coverImage: albumItem.image,
              description: albumItem.description,
              listeners:
                albumItem.listeners ||
                Math.floor(Math.random() * 500000) + 10000,
              source: "kordofan-songs",
              backgroundColor: albumItem.backgroundColor || null,
            });
          }
        }
      });

      console.log(
        `📊 Found ${kordofanArtists.length} Kordofan artists from context`,
      );
      return kordofanArtists;
    },
    [],
  );

  // ✅ Fetch from AlbumContext - no Firebase call
  const fetchKordofanSongs = useCallback(() => {
    try {
      setLoading(true);
      setError(null);
      console.log("🔍 Fetching Kordofan artists from AlbumContext...");

      // ✅ Use albums from context
      if (!albums || albums.length === 0) {
        console.log("❌ No albums data available");
        setError("لا توجد بيانات");
        setArtists([]);
        setLoading(false);
        return;
      }

      const processedItems = extractKordofanArtists(albums);

      console.log(`📊 Found ${processedItems.length} Kordofan artists`);

      if (processedItems.length === 0) {
        setError("لا توجد بيانات في قسم أغاني كردفان");
        setArtists([]);
        setLoading(false);
        return;
      }

      // Filter valid items
      const validItems = processedItems.filter(
        (item) =>
          item.artist && item.artist.trim() !== "" && item.tracks?.length > 0,
      );

      if (validItems.length === 0) {
        setError("لا توجد بيانات كاملة");
        setArtists([]);
        setLoading(false);
        return;
      }

      // Shuffle and set
      const shuffled = [...validItems];
      for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
      }

      setArtists(validItems);
      setFeaturedArtists(shuffled.slice(0, 1));
    } catch (err: any) {
      console.error("❌ Error:", err);
      setError(err.message || "فشل تحميل البيانات");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [albums, extractKordofanArtists]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchKordofanSongs();
  }, [fetchKordofanSongs]);

  useFocusEffect(
    useCallback(() => {
      // ✅ Wait for albums to load from context
      if (!albumsLoading && albums.length > 0) {
        fetchKordofanSongs();
      } else if (!albumsLoading && albums.length === 0) {
        setLoading(false);
      }
    }, [fetchKordofanSongs, albumsLoading, albums.length]),
  );

  const playFromAlbum = (item: KordofanArtist) => {
    try {
      // Comprehensive null check
      if (!item || typeof item !== "object") {
        console.log("❌ Item invalid:", item);
        if (ToastAndroid) {
          ToastAndroid.show("العنصر غير متوفر", ToastAndroid.SHORT);
        }
        return;
      }

      // Get the best available image URL from the item
      const getItemImage = (item: KordofanArtist): string => {
        // Try multiple possible image sources
        const imageSources = [
          item?.imageUrl,
          item?.coverImage,
          item?.artwork,
          (item as any)?.image,
        ];

        for (const source of imageSources) {
          if (source && typeof source === "string" && source.trim() !== "") {
            if (source.startsWith("http://") || source.startsWith("https://")) {
              return source;
            }
          }
        }

        // Fallback to placeholder
        return "https://i.postimg.cc/QxWMzf4j/icon.png";
      };

      // Safe item properties
      const safeItem = {
        id: item?.id ?? `kordofan-${Date.now()}`,
        title: item?.title ?? item?.artist ?? "بدون عنوان",
        artist: item?.artist ?? "فنان",
        image: getItemImage(item),
        backgroundColor: item?.backgroundColor ?? null,
      };

      // Get tracks safely
      const tracks = Array.isArray(item?.tracks)
        ? item.tracks.filter((t: any) => t && typeof t === "object")
        : [];

      if (tracks.length === 0) {
        console.log("❌ No valid tracks in item:", safeItem.title);
        if (ToastAndroid) {
          ToastAndroid.show("لا يوجد أغاني في هذا العنصر", ToastAndroid.SHORT);
        }
        return;
      }

      const firstTrackRaw = tracks[0];

      if (!firstTrackRaw) {
        console.log("❌ First track is null");
        return;
      }

      // Ensure artwork is always set
      const getArtwork = (_track: any, _item: any) => {
        // First try to get from item image
        if (_item?.image && _item.image.startsWith("http")) {
          return _item.image;
        }
        // Then try track artwork
        if (_track?.artwork && _track.artwork.startsWith("http")) {
          return _track.artwork;
        }
        // Then try track imageUrl
        if (_track?.imageUrl && _track.imageUrl.startsWith("http")) {
          return _track.imageUrl;
        }
        // Final fallback
        return "https://i.postimg.cc/QxWMzf4j/icon.png";
      };

      const artwork = getArtwork(firstTrackRaw, safeItem);
      console.log("🎨 Artwork for mini player:", artwork);

      const firstTrack = {
        id: firstTrackRaw?.id ?? `${safeItem.id}-0`,
        title: firstTrackRaw?.title ?? safeItem.title,
        artist:
          firstTrackRaw?.artist ??
          safeItem.artist ??
          firstTrackRaw?.poet ??
          "فنان",
        artwork: artwork,
        url: firstTrackRaw?.path ?? firstTrackRaw?.url ?? null,
        duration:
          typeof firstTrackRaw?.duration === "number"
            ? firstTrackRaw.duration
            : 300,
        poet: firstTrackRaw?.poet ?? null,
        composition: firstTrackRaw?.composition ?? null,
        backgroundColor:
          firstTrackRaw?.backgroundColor ?? safeItem.backgroundColor ?? null,
      };

      // Map all tracks with artwork
      const mappedTracks = tracks.map((t: any, i: number) => ({
        id: t?.id ?? `${safeItem.id}-${i}`,
        title: t?.title ?? safeItem.title,
        artist: t?.artist ?? safeItem.artist ?? t?.poet ?? "فنان",
        artwork:
          t?.artwork ??
          t?.imageUrl ??
          safeItem.image ??
          "https://i.postimg.cc/QxWMzf4j/icon.png",
        url: t?.path ?? t?.url ?? null,
        duration: typeof t?.duration === "number" ? t.duration : 300,
        poet: t?.poet ?? null,
        composition: t?.composition ?? null,
        backgroundColor: t?.backgroundColor || safeItem.backgroundColor || null,
      }));

      // Haptic feedback
      try {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      } catch (hapticError) {
        console.log("Haptic feedback error:", hapticError);
      }

      // Navigate to album detail
      if (safeItem.id && safeItem.id !== "unknown") {
        router.push({
          pathname: "/album-details/[albumId]",
          params: { albumId: String(safeItem.id) },
        });
      }

      // Play the song - this should update the mini player with image
      playSong(firstTrack, safeItem.id, mappedTracks);
    } catch (error) {
      console.error("🔥 playFromAlbum crash:", error);
      if (ToastAndroid) {
        ToastAndroid.show("حدث خطأ أثناء تشغيل الأغنية", ToastAndroid.SHORT);
      }
    }
  };

  const getImageUrl = (item: KordofanArtist): string => {
    if (imageErrors[item.id || item.artist]) {
      console.log(`Using placeholder for: ${item.artist}`);
      return placeholderImage;
    }

    const imageUrl = item.imageUrl || item.coverImage;
    if (imageUrl && typeof imageUrl === "string" && imageUrl.trim() !== "") {
      if (imageUrl.startsWith("http://") || imageUrl.startsWith("https://")) {
        return imageUrl;
      }
    }
    return placeholderImage;
  };

  const handleImageError = (id: string, artistName: string) => {
    console.log(`Image failed to load for: ${artistName}`);
    setImageErrors((prev) => ({ ...prev, [id]: true }));
  };

  const formatNumber = (num?: number): string => {
    if (!num) return "0";
    if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`;
    if (num >= 1000) return `${(num / 1000).toFixed(1)}K`;
    return num.toString();
  };

  const headerTranslate = scrollY.interpolate({
    inputRange: [0, HEADER_HEIGHT - 100],
    outputRange: [0, -100],
    extrapolate: "clamp",
  });

  // Loading state - wait for albums from context
  if ((albumsLoading || loading) && artists.length === 0) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#FFD700" />
        <Text style={styles.loadingText}>جاري تحميل أغاني كردفان...</Text>
      </View>
    );
  }

  if (error && artists.length === 0) {
    return (
      <View style={styles.centerContainer}>
        <Ionicons name="alert-circle-outline" size={48} color="#FF4444" />
        <Text style={styles.errorText}>{error}</Text>
        <TouchableOpacity
          style={styles.retryButton}
          onPress={fetchKordofanSongs}
        >
          <Text style={styles.retryButtonText}>حاول مرة أخرى</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // Render featured item (horizontal)
  const renderFeaturedItem = ({
    item,
    index,
  }: {
    item: KordofanArtist;
    index: number;
  }) => (
    <TouchableOpacity
      style={[
        styles.featuredCard,
        { marginLeft: index === 0 ? spacing.md : 0 },
      ]}
      onPress={() => playFromAlbum(item)}
      activeOpacity={0.9}
    >
      <OptimizedImage
        uri={getImageUrl(item)}
        style={styles.featuredImage}
        resizeMode="cover"
      />
      <LinearGradient
        colors={["transparent", "rgba(0,0,0,0.85)"]}
        style={styles.featuredGradient}
      />
      <View style={styles.featuredOverlay}>
        <View style={styles.featuredBadge}>
          <Ionicons name="flame" size={14} color="#FFD700" />
          <Text style={styles.featuredBadgeText}>أبرز فنان</Text>
        </View>
        <Text style={styles.featuredName} numberOfLines={1}>
          {item.artist}
        </Text>
        <View style={styles.featuredStats}>
          <View style={styles.featuredStat}>
            <Ionicons name="musical-notes" size={12} color="#FFD700" />
            <Text style={styles.featuredStatText}>
              {item.tracks?.length || 0} أغاني
            </Text>
          </View>
          <View style={styles.featuredStat}>
            <Ionicons name="headset" size={12} color="#FFD700" />
            <Text style={styles.featuredStatText}>
              {formatNumber(item.listeners)} مستمع
            </Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );

  // Render horizontal artist card
  const renderHorizontalItem = ({
    item,
    index,
  }: {
    item: KordofanArtist;
    index: number;
  }) => (
    <TouchableOpacity
      style={[
        styles.horizontalCard,
        { marginLeft: index === 0 ? spacing.md : 0 },
      ]}
      onPress={() => playFromAlbum(item)}
      activeOpacity={0.8}
    >
      <View style={styles.horizontalImageContainer}>
        <Image
          source={{ uri: getImageUrl(item) }}
          style={styles.horizontalImage}
          contentFit="cover"
          cachePolicy="memory-disk"
          transition={200}
          onLoadStart={() => setIsLoading(true)}
          onLoadEnd={() => setIsLoading(false)}
          onError={() => {
            console.log(`❌ Failed to load image for: ${item.artist}`);
            setHasError(true);
            setIsLoading(false);
          }}
        />

        <View style={styles.horizontalOverlay}>
          <Ionicons name="play-circle" size={40} color="#FFD700" />
        </View>
      </View>
      <Text style={styles.horizontalTitle} numberOfLines={1}>
        {item.artist}
      </Text>
      <View style={styles.horizontalStats}>
        <Ionicons name="musical-notes-outline" size={12} color="#888" />
        <Text style={styles.horizontalTracks}>
          {item.tracks?.length || 0} أغاني
        </Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      {/* Animated Header */}
      <Animated.View
        style={[
          styles.header,
          { transform: [{ translateY: headerTranslate }] },
        ]}
      >
        <View style={{ marginTop: spacing.md }}>
          <SectionHeader
            title="البومات اغاني الكردافة"
            seeAllText="المزيد"
            onSeeAll={() => {
              setTimeout(() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                router.push("/Korodfan-albums" as Href);
              });
            }}
          />
        </View>
        <LinearGradient
          colors={["#6F0622", "#6F0622", "#180107"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.headerGradient}
        >
          <View style={styles.headerContent}>
            <View style={styles.headerIconContainer}>
              <Ionicons name="mic" size={40} color="#FFD700" />
            </View>
            <Text style={styles.headerTitle}>أغاني كردفان</Text>
            <Text style={styles.headerSubtitle}>
              احساس النغم • إيقاع الهجيج
            </Text>
            <View style={styles.headerStats}>
              <View style={styles.headerStat}>
                <Text style={styles.headerStatNumber}>{artists.length}</Text>
                <Text style={styles.headerStatLabel}>فنان</Text>
              </View>
              <View style={styles.headerStatDivider} />
              <View style={styles.headerStat}>
                <Text style={styles.headerStatNumber}>
                  {artists.reduce((sum, a) => sum + (a.tracks?.length || 0), 0)}
                </Text>
                <Text style={styles.headerStatLabel}>أغنية</Text>
              </View>
            </View>
          </View>
        </LinearGradient>
      </Animated.View>

      <Animated.ScrollView
        showsVerticalScrollIndicator={false}
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { y: scrollY } } }],
          {
            useNativeDriver: true,
          },
        )}
        scrollEventThrottle={16}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor="#FFD700"
          />
        }
        contentContainerStyle={styles.scrollContent}
      >
        {/* Featured Section - Horizontal */}
        {featuredArtists.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <View style={styles.sectionTitleContainer}>
                <Ionicons name="flame-outline" size={22} color="#FFD700" />
                <Text style={styles.sectionTitle}>أبرز الفنانين</Text>
              </View>
            </View>
            <FlatList
              data={featuredArtists}
              keyExtractor={(item, index) => `${item.id}-${index}`}
              renderItem={renderFeaturedItem}
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.featuredList}
              snapToInterval={FEATURED_CARD_WIDTH + 16}
              decelerationRate="fast"
            />
          </View>
        )}

        {/* All Artists Section - Horizontal */}
        {artists.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <View style={styles.sectionTitleContainer}>
                <Ionicons name="mic-outline" size={22} color="#FFD700" />
                <Text style={styles.sectionTitle}>مختارة لك</Text>
              </View>
              <Text style={styles.sectionCount}>{artists.length} فنان</Text>
            </View>
            <FlatList
              data={artists}
              keyExtractor={(item, index) => `${item.id}-${index}`}
              renderItem={renderHorizontalItem}
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.horizontalList}
            />
            <View
              style={[
                styles.sectionDivider,
                {
                  backgroundColor: Colors.dark.border,
                  marginTop: spacing.lg,
                  marginBottom: spacing.lg,
                },
              ]}
            />
          </View>
        )}

        {/* Empty State */}
        {artists.length === 0 && !loading && (
          <View style={styles.emptyContainer}>
            <Ionicons name="mic-off-outline" size={64} color="#888" />
            <Text style={styles.emptyText}>
              لا توجد بيانات في قسم أغاني كردفان
            </Text>
            <TouchableOpacity
              style={styles.emptyButton}
              onPress={fetchKordofanSongs}
            >
              <Text style={styles.emptyButtonText}>تحديث</Text>
            </TouchableOpacity>
          </View>
        )}

        <View style={styles.footer} />
      </Animated.ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.dark.background,
    marginTop: -spacing.lg - 20,
  },
  centerContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: Colors.dark.background,
    paddingHorizontal: spacing.lg,
  },
  loadingText: {
    marginTop: spacing.md,
    fontSize: fontSize.md,
    color: "#888",
  },
  errorText: {
    fontSize: fontSize.md,
    color: "#FF4444",
    textAlign: "center",
  },
  retryButton: {
    backgroundColor: "#FFD700",
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: 25,
    marginTop: spacing.md,
  },
  retryButtonText: {
    color: "#1a1a2e",
    fontSize: fontSize.md,
    fontWeight: "bold",
  },
  header: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    zIndex: 10,
  },
  headerGradient: {
    height: HEADER_HEIGHT,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
  },
  headerContent: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingTop: 0,
  },
  headerIconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "rgba(255,215,0,0.15)",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: "rgba(255,215,0,0.3)",
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#FFD700",
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 14,
    color: "rgba(255,255,255,0.6)",
    marginBottom: spacing.md,
  },
  headerStats: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.lg,
  },
  headerStat: {
    alignItems: "center",
  },
  headerStatNumber: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#FFD700",
  },
  headerStatLabel: {
    fontSize: 11,
    color: "rgba(255,255,255,0.5)",
  },
  headerStatDivider: {
    width: 1,
    height: 20,
    backgroundColor: "rgba(255,255,255,0.2)",
  },
  scrollContent: {
    paddingTop: HEADER_HEIGHT + 20,
    paddingBottom: spacing.xl,
  },
  section: {
    marginBottom: spacing.lg,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: spacing.md,
    marginBottom: spacing.md,
  },
  sectionTitleContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  sectionTitle: {
    fontSize: fontSize.lg,
    fontWeight: "bold",
    color: "#fff",
  },
  sectionCount: {
    fontSize: fontSize.sm,
    color: "#888",
  },
  featuredList: {
    paddingRight: spacing.md,
  },
  featuredCard: {
    width: FEATURED_CARD_WIDTH,
    height: 200,
    borderRadius: 4,
    overflow: "hidden",
    marginRight: 16,
    paddingTop: 16, // ✅ Add padding top here
  },
  featuredImage: {
    width: "100%",
    height: "100%",
  },
  featuredGradient: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: 100,
  },
  featuredOverlay: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    padding: spacing.md,
  },
  featuredBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 6,
  },
  featuredBadgeText: {
    fontSize: 12,
    color: "#FFD700",
    fontWeight: "600",
  },
  featuredName: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#fff",
    marginBottom: 6,
  },
  featuredStats: {
    flexDirection: "row",
    gap: spacing.md,
  },
  featuredStat: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  featuredStatText: {
    fontSize: 11,
    color: "rgba(255,255,255,0.8)",
  },
  horizontalList: {
    paddingRight: spacing.md,
  },
  sectionDivider: {
    height: 1,
    opacity: 0.5,
    marginHorizontal: 4,
  },
  horizontalCard: {
    width: HORIZONTAL_CARD_WIDTH,
    marginRight: 16,
  },
  horizontalImageContainer: {
    position: "relative",
    width: "100%",
    height: HORIZONTAL_CARD_WIDTH,
    borderRadius: 4,
    overflow: "hidden",
  },
  horizontalImage: {
    width: "100%",
    height: "100%",
  },
  horizontalOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "center",
    alignItems: "center",
    opacity: 0,
  },
  horizontalTitle: {
    fontSize: fontSize.md,
    fontWeight: "600",
    color: "#fff",
    marginTop: spacing.sm,
    marginBottom: 2,
  },
  horizontalStats: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  horizontalTracks: {
    fontSize: fontSize.xs,
    color: "#888",
  },
  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: spacing.xl * 2,
    gap: spacing.md,
  },
  emptyText: {
    fontSize: fontSize.md,
    color: "#888",
    textAlign: "center",
  },
  emptyButton: {
    backgroundColor: "#FFD700",
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: 25,
  },
  emptyButtonText: {
    color: "#1a1a2e",
    fontSize: fontSize.md,
    fontWeight: "bold",
  },
  footer: {
    height: spacing.xl,
  },
});

export default KordofanSongsScreen;
