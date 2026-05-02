// screens/MiscellaneousScreen.tsx
import { OptimizedImage } from "@/src/components/home/OptimizedImage";
import { useAudio } from "@/src/context/AudioContext";
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect } from "@react-navigation/native";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import React, { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Dimensions,
  FlatList,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  ToastAndroid,
  TouchableOpacity,
  View,
} from "react-native";
import Colors from "../../constants/Colors";
import { useAlbums } from "../../context/AlbumContext"; // ✅ NOUVEL IMPORT
import { fontSize, spacing } from "../../utils/responsive";

const { width } = Dimensions.get("window");
const FEATURED_CARD_WIDTH = width * 0.85;
const HORIZONTAL_CARD_WIDTH = width * 0.55;

interface MiscellaneousItem {
  id?: string;
  artist: string;
  title?: string;
  tracks: any[];
  imageUrl?: string;
  coverImage?: string;
  description?: string;
  listeners?: number;
  source?: string;
  artwork?: string;
  backgroundColor?: string | null;
}

const MiscellaneousScreen = () => {
  const router = useRouter();
  const { albums, loading: albumsLoading } = useAlbums(); // ✅ Utiliser le contexte
  const [items, setItems] = useState<MiscellaneousItem[]>([]);
  const [featuredItems, setFeaturedItems] = useState<MiscellaneousItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [, setImageErrors] = useState<Record<string, boolean>>({});

  const placeholderImage = "https://i.postimg.cc/QxWMzf4j/icon.png";
  const { playSong } = useAudio();

  // ✅ Fonction modifiée - extrait les items miscellaneous des albums du contexte
  const extractMiscellaneousItems = useCallback(
    (albumsData: any[]): MiscellaneousItem[] => {
      const miscItems: MiscellaneousItem[] = [];

      albumsData.forEach((albumItem: any) => {
        if (albumItem.source === "miscellaneous") {
          if (
            albumItem.artist &&
            albumItem.tracks &&
            albumItem.tracks.length > 0
          ) {
            miscItems.push({
              id: albumItem.id,
              artist: albumItem.artist || albumItem.title || "فنان",
              title: albumItem.title || "",
              tracks: albumItem.tracks || [],
              imageUrl: albumItem.image,
              coverImage: albumItem.image,
              description: albumItem.description,
              listeners:
                albumItem.listeners || Math.floor(Math.random() * 100000),
              source: "miscellaneous",
              backgroundColor: albumItem.backgroundColor || null,
            });
          }
        }
      });

      console.log(
        `📊 Found ${miscItems.length} miscellaneous items from context`,
      );
      return miscItems;
    },
    [],
  );

  // ✅ Fonction modifiée - plus d'appel Firebase
  const fetchMiscellaneous = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    try {
      setLoading(true);
      setError(null);
      console.log("🔍 Fetching Miscellaneous data from AlbumContext...");

      if (!albums || albums.length === 0) {
        console.log("❌ No albums data available");
        setError("لا توجد بيانات");
        setItems([]);
        setFeaturedItems([]);
        setLoading(false);
        return;
      }

      const miscItems = extractMiscellaneousItems(albums);
      console.log(`✅ Found ${miscItems.length} miscellaneous items`);

      if (miscItems.length === 0) {
        setError("لا توجد بيانات في قسم متنوع");
        setItems([]);
        setFeaturedItems([]);
        setLoading(false);
        return;
      }

      // Filter valid items
      const validItems = miscItems.filter(
        (item) =>
          item.artist && item.artist.trim() !== "" && item.tracks?.length > 0,
      );

      console.log(`✅ ${validItems.length} valid items`);

      if (validItems.length === 0) {
        setError("لا توجد بيانات كاملة");
        setItems([]);
        setFeaturedItems([]);
        setLoading(false);
        return;
      }

      // Shuffle and set
      const shuffled = [...validItems];
      for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
      }

      // Shuffle validItems for random display
      const randomItems = [...validItems];
      for (let i = randomItems.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [randomItems[i], randomItems[j]] = [randomItems[j], randomItems[i]];
      }
      setItems(randomItems);
      setFeaturedItems(shuffled.slice(0, 1));
    } catch (err: any) {
      console.error("❌ Error:", err);
      setError(err.message || "فشل تحميل البيانات");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [albums, extractMiscellaneousItems]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchMiscellaneous();
  }, [fetchMiscellaneous]);

  useFocusEffect(
    useCallback(() => {
      if (!albumsLoading && albums.length > 0) {
        fetchMiscellaneous();
      } else if (!albumsLoading && albums.length === 0) {
        setLoading(false);
      }
    }, [fetchMiscellaneous, albumsLoading, albums.length]),
  );

  const playFromAlbum = (item: MiscellaneousItem) => {
    try {
      if (!item || typeof item !== "object") {
        console.log("❌ Item invalid:", item);
        if (ToastAndroid) {
          ToastAndroid.show("العنصر غير متوفر", ToastAndroid.SHORT);
        }
        return;
      }

      const getItemImage = (item: MiscellaneousItem): string => {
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

        return "https://i.postimg.cc/QxWMzf4j/icon.png";
      };

      const safeItem = {
        id: item?.id ?? `misc-${Date.now()}`,
        title: item?.title ?? item?.artist ?? "بدون عنوان",
        artist: item?.artist ?? "فنان",
        image: getItemImage(item),
        backgroundColor: item?.backgroundColor ?? null,
      };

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

      const getArtwork = (_track: any, _item: any) => {
        if (_item?.image && _item.image.startsWith("http")) {
          return _item.image;
        }
        if (_track?.artwork && _track.artwork.startsWith("http")) {
          return _track.artwork;
        }
        if (_track?.imageUrl && _track.imageUrl.startsWith("http")) {
          return _track.imageUrl;
        }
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
        backgroundColor: t?.backgroundColor ?? safeItem.backgroundColor ?? null,
      }));

      try {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      } catch (hapticError) {
        console.log("Haptic feedback error:", hapticError);
      }

      if (safeItem.id && safeItem.id !== "unknown") {
        router.push({
          pathname: "/album-details/[albumId]",
          params: { albumId: String(safeItem.id) },
        });
      }

      playSong(firstTrack, safeItem.id, mappedTracks);
    } catch (error) {
      console.error("🔥 playFromAlbum crash:", error);
      if (ToastAndroid) {
        ToastAndroid.show("حدث خطأ أثناء تشغيل الأغنية", ToastAndroid.SHORT);
      }
    }
  };

  const handleImageError = (id: string) => {
    console.log(`Image failed to load for: ${id}`);
    setImageErrors((prev) => ({ ...prev, [id]: true }));
  };

  const formatNumber = (num?: number): string => {
    if (!num) return "0";
    if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`;
    if (num >= 1000) return `${(num / 1000).toFixed(1)}K`;
    return num.toString();
  };

  // Loading state
  if ((albumsLoading || loading) && items.length === 0) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color={Colors.dark.accent} />
        <Text style={styles.loadingText}>جاري تحميل المحتوى...</Text>
      </View>
    );
  }

  if (error && items.length === 0) {
    return (
      <View style={styles.centerContainer}>
        <Ionicons
          name="alert-circle-outline"
          size={48}
          color={Colors.dark.error}
        />
        <Text style={styles.errorText}>{error}</Text>
        <TouchableOpacity
          style={styles.retryButton}
          onPress={fetchMiscellaneous}
        >
          <Text style={styles.retryButtonText}>حاول مرة أخرى</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const renderFeaturedItem = ({
    item,
    index,
  }: {
    item: MiscellaneousItem;
    index: number;
  }) => {
    const displayImage =
      item.imageUrl ||
      item.coverImage ||
      (item as any).image ||
      placeholderImage;

    return (
      <TouchableOpacity
        style={[
          styles.featuredCard,
          { marginLeft: index === 0 ? spacing.md : 0 },
        ]}
        onPress={() => {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          playFromAlbum(item);
        }}
        activeOpacity={0.7}
      >
        <OptimizedImage
          uri={displayImage}
          style={styles.featuredImage}
          resizeMode="cover"
        />
        <LinearGradient
          colors={["transparent", "rgba(0,0,0,0.85)"]}
          style={styles.featuredGradient}
        />
        <View style={styles.featuredOverlay}>
          <View style={styles.featuredBadge}>
            <Ionicons name="musical-notes" size={12} color="#fff" />
            <Text style={styles.featuredBadgeText}>
              {item.tracks?.length || 0} أغاني
            </Text>
          </View>
          <Text style={styles.featuredTitle} numberOfLines={1}>
            {item.artist}
          </Text>
          <View style={styles.featuredStats}>
            <Ionicons name="headset-outline" size={12} color="#fff" />
            <Text style={styles.featuredStatsText}>
              {formatNumber(item.listeners)} مستمع
            </Text>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  const renderHorizontalItem = ({
    item,
    index,
  }: {
    item: MiscellaneousItem;
    index: number;
  }) => {
    const displayImage =
      item.imageUrl ||
      item.coverImage ||
      (item as any).image ||
      placeholderImage;

    return (
      <TouchableOpacity
        style={[
          styles.horizontalCard,
          { marginLeft: index === 0 ? spacing.md : 0 },
        ]}
        onPress={() => {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          playFromAlbum(item);
        }}
        activeOpacity={0.7}
      >
        <View style={styles.horizontalImageContainer}>
          <OptimizedImage
            uri={displayImage}
            style={styles.horizontalImage}
            resizeMode="cover"
          />
          <View style={styles.horizontalOverlay}>
            <Ionicons name="play-circle" size={36} color="#fff" />
          </View>
        </View>
        <Text style={styles.horizontalTitle} numberOfLines={1}>
          {item.artist}
        </Text>
        <View style={styles.horizontalStats}>
          <Ionicons
            name="musical-notes-outline"
            size={10}
            color={Colors.dark.textSecondary}
          />
          <Text style={styles.horizontalTracks}>
            {item.tracks?.length || 0} أغاني
          </Text>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={Colors.dark.accent}
          />
        }
      >
        {/* Hero Section */}
        <LinearGradient
          colors={[Colors.dark.accent + "80", Colors.dark.background]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.heroSection}
        >
          <View style={styles.heroContent}>
            <View style={styles.heroIcon}>
              <Ionicons name="sparkles" size={36} color="#fff" />
            </View>
            <Text style={styles.heroTitle}>متنوع</Text>
            <Text style={styles.heroSubtitle}>
              اكتشف مجموعة متنوعة من الفنانين والأغاني
            </Text>
          </View>
        </LinearGradient>

        {/* Featured Section */}
        {featuredItems.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>مميز</Text>
            </View>
            <FlatList
              data={featuredItems}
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

        {/* All Items Section */}
        {items.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>مختارة لك</Text>
              <Text style={styles.sectionCount}>{items.length} فنان</Text>
            </View>
            <FlatList
              data={items}
              keyExtractor={(item, index) => `${item.id}-${index}`}
              renderItem={renderHorizontalItem}
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.horizontalList}
            />
          </View>
        )}

        {/* Empty State */}
        {items.length === 0 && !loading && (
          <View style={styles.emptyContainer}>
            <Ionicons
              name="albums-outline"
              size={64}
              color={Colors.dark.textSecondary}
            />
            <Text style={styles.emptyText}>لا توجد بيانات</Text>
            <TouchableOpacity
              style={styles.emptyButton}
              onPress={fetchMiscellaneous}
            >
              <Text style={styles.emptyButtonText}>تحديث</Text>
            </TouchableOpacity>
          </View>
        )}

        <View style={styles.footer} />
      </ScrollView>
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
  heroSection: {
    paddingTop: 10,
    paddingBottom: spacing.xl,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
  },
  heroContent: {
    alignItems: "center",
    paddingHorizontal: spacing.lg,
  },
  heroIcon: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: "rgba(255,255,255,0.2)",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: spacing.md,
  },
  heroTitle: {
    fontSize: 32,
    fontWeight: "bold",
    color: "#fff",
    marginBottom: spacing.xs,
  },
  heroSubtitle: {
    fontSize: fontSize.sm,
    color: "rgba(255,255,255,0.8)",
    textAlign: "center",
  },
  section: {
    marginTop: spacing.lg,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: spacing.md,
    marginBottom: spacing.md,
  },
  sectionTitle: {
    fontSize: fontSize.lg,
    fontWeight: "bold",
    color: Colors.dark.text,
  },
  sectionSeeAll: {
    fontSize: fontSize.sm,
    color: Colors.dark.accent,
  },
  sectionCount: {
    fontSize: fontSize.sm,
    color: Colors.dark.textSecondary,
  },
  featuredList: {
    paddingRight: spacing.md,
    gap: 16,
  },
  featuredCard: {
    width: FEATURED_CARD_WIDTH,
    height: 200,
    borderRadius: 4,
    overflow: "hidden",
    marginRight: 16,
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
    backgroundColor: "rgba(0,0,0,0.5)",
    alignSelf: "flex-start",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
    gap: 4,
    marginBottom: 6,
  },
  featuredBadgeText: {
    fontSize: 10,
    color: "#fff",
  },
  featuredTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#fff",
    marginBottom: 4,
  },
  featuredStats: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  featuredStatsText: {
    fontSize: 11,
    color: "rgba(255,255,255,0.8)",
  },
  horizontalList: {
    paddingRight: spacing.md,
    gap: 16,
    paddingBottom: spacing.lg + 20,
  },
  horizontalCard: {
    width: HORIZONTAL_CARD_WIDTH,
    marginRight: 8,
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
    backgroundColor: "rgba(0,0,0,0.3)",
    justifyContent: "center",
    alignItems: "center",
    opacity: 0,
  },
  horizontalTitle: {
    fontSize: fontSize.md,
    fontWeight: "600",
    color: Colors.dark.text,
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
    color: Colors.dark.textSecondary,
  },
  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: spacing.xl * 2,
    gap: spacing.md,
  },
  emptyText: {
    fontSize: fontSize.md,
    color: Colors.dark.textSecondary,
  },
  emptyButton: {
    backgroundColor: Colors.dark.accent,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: 8,
  },
  emptyButtonText: {
    color: "#fff",
    fontSize: fontSize.md,
    fontWeight: "600",
  },
  footer: {
    height: spacing.xl,
  },
});

export default MiscellaneousScreen;
