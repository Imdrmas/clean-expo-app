// src/screens/madihAlbums.tsx

import { OptimizedImage } from "@/src/components/home/OptimizedImage";
import { LoadingSkeleton } from "@/src/components/LoadingSkeleton";
import { useAudio } from "@/src/context/AudioContext";
import { Album } from "@/src/types/album.types";
import { fontSize, spacing } from "@/src/utils/responsive";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import React, { useCallback, useEffect, useState } from "react";
import {
  FlatList,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Colors from "../../constants/Colors";
import { useAlbums } from "../../context/AlbumContext"; // ✅ NOUVEL IMPORT
import { useResponsive } from "../../hooks/useResponsive";
import { admobService } from "../../services/AdMobService";
import QuickActions from "../QuickActions";
import AppBanner from "../ads/AppBanner";

interface MadihAlbumsProps {
  isDarkMode: boolean;
}

const TambourAlbums: React.FC<MadihAlbumsProps> = ({ isDarkMode }) => {
  const router = useRouter();
  const { albums: allAlbums, loading: albumsLoading } = useAlbums(); // ✅ Utiliser le contexte
  const [albums, setAlbums] = useState<any[]>([]);
  const [displayedAlbums, setDisplayedAlbums] = useState<any[]>([]);
  const [page, setPage] = useState(1);
  const ITEMS_PER_PAGE = 10;
  const { playSong, currentSong, isPlaying } = useAudio();
  const { width, responsiveValue, scaleFont, spacing } = useResponsive();

  // ✅ Fonction modifiée - extrait les albums Tambour des albums du contexte
  const extractTambourAlbums = useCallback((albumsData: any[]): any[] => {
    const tambourAlbums: any[] = [];

    albumsData.forEach((albumItem: any) => {
      if (albumItem.source === "tambour") {
        if (
          albumItem.artist &&
          albumItem.tracks &&
          albumItem.tracks.length > 0
        ) {
          tambourAlbums.push({
            id: albumItem.id,
            artist: albumItem.artist,
            backgroundColor: albumItem.backgroundColor || Colors.dark.accent,
            image: albumItem.image || "",
            released: albumItem.released || "",
            type: albumItem.type || "tambour",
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

    console.log(`📊 Found ${tambourAlbums.length} Tambour albums from context`);
    return tambourAlbums;
  }, []);

  // ✅ Fonction modifiée - plus d'appel Firebase
  const fetchTambour = useCallback(() => {
    try {
      setLoading(true);
      setError(null);
      console.log("🔍 Fetching Tambour artists from AlbumContext...");

      if (!allAlbums || allAlbums.length === 0) {
        console.log("❌ No albums data available");
        setError("لا توجد بيانات");
        setArtists([]);
        setShuffledArtists([]);
        setAlbums([]);
        setLoading(false);
        return;
      }

      const tambourAlbums = extractTambourAlbums(allAlbums);
      console.log(`✅ Found ${tambourAlbums.length} Tambour albums`);

      if (tambourAlbums.length === 0) {
        setError("لا يوجد فنانين Tambour");
        setArtists([]);
        setShuffledArtists([]);
        setAlbums([]);
        setLoading(false);
        return;
      }

      const validArtists = tambourAlbums.filter(
        (artistItem) =>
          artistItem.artist &&
          artistItem.artist.trim() !== "" &&
          artistItem.tracks &&
          artistItem.tracks.length > 0,
      );

      console.log(`✅ ${validArtists.length} valid artists with content`);

      if (validArtists.length === 0) {
        setError("لا توجد بيانات كاملة لفنانين Tambour");
        setArtists([]);
        setShuffledArtists([]);
        setAlbums([]);
        setLoading(false);
        return;
      }

      const shuffled = [...validArtists];
      for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
      }

      setArtists(validArtists);
      setShuffledArtists(shuffled.slice(0, 8));
      setAlbums(validArtists);
      setPage(1);
      setDisplayedAlbums(validArtists.slice(0, ITEMS_PER_PAGE));
      // Update displayedAlbums when albums or page changes

      if (validArtists.length === 1) {
        setAlbum(validArtists[0]);
      } else if (validArtists.length > 1) {
        setAlbum(shuffled[0]);
      } else {
        setAlbum(null);
      }
    } catch (err: any) {
      console.error("❌ Error fetching Tambour artists:", err);
      setError(err.message || "فشل تحميل بيانات Tambour");
      setArtists([]);
      setShuffledArtists([]);
      setAlbums([]);
    } finally {
      setLoading(false);
    }
  }, [allAlbums, extractTambourAlbums]);

  // State for album data
  const [, setAlbum] = useState<any>(null);
  const [, setShuffledArtists] = useState<Album[]>([]);
  const [, setArtists] = useState<Album[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // ✅ Charger quand les albums sont prêts
  useEffect(() => {
    if (!albumsLoading && allAlbums.length > 0) {
      fetchTambour();
    } else if (!albumsLoading && allAlbums.length === 0) {
      setLoading(false);
    }
  }, [albumsLoading, allAlbums.length, fetchTambour]);

  // Handle shuffle all tracks
  const handleShuffleAll = () => {
    const allTracksList = albums.flatMap((albumItem) => albumItem.tracks || []);
    if (allTracksList.length === 0) return;

    const shuffled = allTracksList
      .map((track) => ({ track, sort: Math.random() }))
      .sort((a, b) => a.sort - b.sort)
      .map(({ track }) => track);

    const firstTrack = shuffled[0];
    if (firstTrack) {
      const artist = albums.find((a) =>
        a.tracks.some((t: any) => t.id === firstTrack.id),
      );
      if (artist) {
        const song = {
          id: firstTrack.id,
          title: firstTrack.title,
          artist: artist.artist,
          path: firstTrack.path,
          url: firstTrack.path,
          artwork: artist.image,
          duration: firstTrack.duration || 0,
          backgroundColor:
            firstTrack.backgroundColor ?? artist.backgroundColor ?? null,
        };
        const songList = shuffled.map((t) => {
          const trackArtist = albums.find((a) =>
            a.tracks.some((track: any) => track.id === t.id),
          );
          return {
            id: t.id,
            title: t.title,
            artist: trackArtist?.artist || "Unknown Artist",
            path: t.path,
            url: t.path,
            artwork: trackArtist?.image,
            duration: t.duration || 0,
            backgroundColor:
              t.backgroundColor ?? trackArtist?.backgroundColor ?? null,
          };
        });
        playSong(song, "all-shuffle", songList);
      }
    }
  };

  // Handle play all tracks
  const handlePlayAllTracks = () => {
    const allTracksList = albums.flatMap((albumItem) => albumItem.tracks || []);
    if (allTracksList.length === 0) return;

    const firstTrack = allTracksList[0];
    if (firstTrack) {
      const artist = albums.find((a) =>
        a.tracks.some((t: any) => t.id === firstTrack.id),
      );
      if (artist) {
        const song = {
          id: firstTrack.id,
          title: firstTrack.title,
          artist: artist.artist,
          path: firstTrack.path,
          url: firstTrack.path,
          artwork: artist.image,
          duration: firstTrack.duration || 0,
          backgroundColor:
            firstTrack.backgroundColor ?? artist.backgroundColor ?? null,
        };
        const songList = allTracksList.map((t) => {
          const trackArtist = albums.find((a) =>
            a.tracks.some((track: any) => track.id === t.id),
          );
          return {
            id: t.id,
            title: t.title,
            artist: trackArtist?.artist || "Unknown Artist",
            path: t.path,
            url: t.path,
            artwork: trackArtist?.image,
            duration: t.duration || 0,
            backgroundColor:
              t.backgroundColor ?? trackArtist?.backgroundColor ?? null,
          };
        });
        playSong(song, "all", songList);
      }
    }
  };

  // Responsive values
  const numColumns = responsiveValue({
    phone: 2,
    tablet: 3,
    desktop: 4,
  });

  const cardWidth = responsiveValue({
    phone: (width - 48) / 2,
    tablet: (width - 64) / 3,
    desktop: (width - 80) / 4,
  });

  const headerHeight = responsiveValue({
    phone: 60,
    tablet: 70,
    desktop: 80,
  });

  const titleFontSize = scaleFont(
    responsiveValue({
      phone: 18,
      tablet: 20,
      desktop: 22,
    }),
  );

  useEffect(() => {
    setDisplayedAlbums(albums.slice(0, page * ITEMS_PER_PAGE));
  }, [albums, page]);

  const AlbumCard = ({ item }: any) => (
    <TouchableOpacity
      style={[
        styles.albumCard,
        {
          width: cardWidth,
          marginHorizontal: spacing.xs,
          marginBottom: spacing.md,
        },
      ]}
      onPress={() => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        router.push({
          pathname: "/album-details/[albumId]",
          params: { albumId: item.id },
        });
        if (item.tracks && item.tracks.length > 0) {
          const firstTrack = {
            ...item.tracks[0],
            title: item.tracks[0].title || item.title,
            artist: item.artist,
            artwork: item.image,
            backgroundColor: item.backgroundColor ?? null,
          };
          const mappedTracks = item.tracks.map((t: any) => ({
            ...t,
            title: t.title || item.title,
            artist: item.artist,
            artwork: item.image,
            backgroundColor: t.backgroundColor ?? item.backgroundColor ?? null,
          }));
          playSong(firstTrack, item.id, mappedTracks);
        }
      }}
      activeOpacity={0.7}
    >
      <View
        style={[
          styles.albumImageContainer,
          {
            height: cardWidth,
            borderRadius: scaleFont(
              responsiveValue({
                phone: 16,
                tablet: 18,
                desktop: 20,
              }),
            ),
          },
        ]}
      >
        <OptimizedImage
          uri={item.image}
          style={styles.albumImage}
          resizeMode="cover"
        />
        <LinearGradient
          colors={["transparent", "rgba(0,0,0,0.8)"]}
          style={styles.albumGradient}
        />
        <View
          style={[
            styles.albumOverlay,
            {
              backgroundColor: item.backgroundColor
                ? item.backgroundColor + "40"
                : "transparent",
            },
          ]}
        >
          <Ionicons
            name="musical-notes"
            size={scaleFont(
              responsiveValue({
                phone: 20,
                tablet: 24,
                desktop: 28,
              }),
            )}
            color="#fff"
          />
        </View>
        <View style={styles.releaseYearBadge}>
          <Text
            style={[
              styles.releaseYearText,
              {
                fontSize: scaleFont(
                  responsiveValue({
                    phone: 10,
                    tablet: 11,
                    desktop: 12,
                  }),
                ),
              },
            ]}
          >
            {item.released}
          </Text>
        </View>
      </View>

      <View style={styles.albumMeta}>
        <Text
          style={[
            styles.albumTitle,
            {
              color: Colors.dark.text,
              fontSize: scaleFont(
                responsiveValue({
                  phone: 14,
                  tablet: 15,
                  desktop: 16,
                }),
              ),
            },
          ]}
          numberOfLines={1}
        >
          {item.artist}
        </Text>

        <Text
          style={[
            styles.albumArtist,
            {
              color: Colors.dark.textSecondary,
              fontSize: scaleFont(
                responsiveValue({
                  phone: 12,
                  tablet: 13,
                  desktop: 14,
                }),
              ),
            },
          ]}
          numberOfLines={1}
        >
          {item.title}
        </Text>

        <View style={styles.albumFooter}>
          <View style={styles.trackInfo}>
            <Ionicons
              name="musical-note"
              size={scaleFont(10)}
              color={Colors.dark.tint}
            />
            <Text
              style={[
                styles.trackCount,
                {
                  color: Colors.dark.tint,
                  fontSize: scaleFont(
                    responsiveValue({
                      phone: 10,
                      tablet: 11,
                      desktop: 12,
                    }),
                  ),
                },
              ]}
            >
              {item.tracks?.length || 0} {"أغنية"}
            </Text>
          </View>

          <TouchableOpacity
            style={styles.moreButton}
            onPress={() => {
              setTimeout(() => {});
            }}
          >
            <Ionicons
              name="ellipsis-horizontal"
              size={scaleFont(16)}
              color={Colors.dark.icon}
            />
          </TouchableOpacity>
        </View>
      </View>
    </TouchableOpacity>
  );

  const ListHeader = () => (
    <View
      style={[
        styles.listHeader,
        {
          marginBottom: spacing.lg,
          flexDirection: "row-reverse",
        },
      ]}
    >
      <View style={{ flex: 1, minWidth: 0, marginLeft: spacing.md }}>
        <Text
          style={[
            styles.headerSubtitle,
            {
              color: Colors.dark.textSecondary,
              fontSize: scaleFont(14),
            },
          ]}
        >
          جميع الألبومات
        </Text>
        <Text
          style={[
            styles.sectionTitle,
            { color: Colors.dark.text, flexShrink: 1, flexWrap: "wrap" },
          ]}
          numberOfLines={2}
          ellipsizeMode="tail"
        >
          أغاني الطمبور
        </Text>
      </View>
      <View style={styles.headerStats}>
        <View
          style={[
            styles.statBadge,
            { backgroundColor: Colors.dark.cardBackground },
          ]}
        >
          <Ionicons name="albums" size={16} color={Colors.dark.tint} />
          <Text
            style={[
              styles.statText,
              {
                color: Colors.dark.text,
                fontSize: scaleFont(12),
              },
            ]}
          >
            {albums.length}
          </Text>
        </View>
      </View>
    </View>
  );

  // Loading state
  if ((albumsLoading || loading) && albums.length === 0) {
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

  // Error state
  if (error && albums.length === 0) {
    return (
      <View
        style={[
          styles.container,
          {
            justifyContent: "center",
            alignItems: "center",
            backgroundColor: Colors.dark.background,
          },
        ]}
      >
        <Ionicons
          name="alert-circle"
          size={48}
          color={Colors.dark.error}
          style={{ marginBottom: 16 }}
        />
        <Text
          style={{
            color: Colors.dark.textSecondary,
            fontSize: fontSize.md,
            marginBottom: 8,
            textAlign: "center",
          }}
        >
          {error}
        </Text>
        <TouchableOpacity
          style={{
            backgroundColor: Colors.dark.accent,
            paddingHorizontal: 20,
            paddingVertical: 10,
            borderRadius: 8,
          }}
          onPress={fetchTambour}
        >
          <Text style={{ color: Colors.dark.text }}>إعادة المحاولة</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View
      style={[styles.container, { backgroundColor: Colors.dark.background }]}
    >
      <SafeAreaView style={styles.safeArea}>
        {/* Header */}
        <LinearGradient
          colors={[Colors.dark.cardBackground, Colors.dark.background]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={[styles.header, { height: headerHeight }]}
        >
          <View
            style={[styles.headerContent, { flexDirection: "row-reverse" }]}
          >
            <TouchableOpacity
              style={styles.backButton}
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                router.back();
              }}
              activeOpacity={0.7}
            >
              <Ionicons
                name={"arrow-back"}
                size={24}
                color={Colors.dark.text}
              />
            </TouchableOpacity>

            <Text
              style={[
                styles.headerTitle,
                {
                  color: Colors.dark.text,
                  fontSize: titleFontSize,
                },
              ]}
            >
              جميع الألبومات
            </Text>
          </View>
        </LinearGradient>

        {/* QuickActions */}
        <QuickActions
          songs={albums.flatMap((albumItem) =>
            (albumItem.tracks || []).map((t: any) => ({
              id: t.id,
              title: t.title,
              artist: albumItem.artist,
              url: t.path,
              artwork: albumItem.image,
              duration: t.duration,
            })),
          )}
          colors={Colors.dark}
          spacing={spacing}
          scaleFont={scaleFont}
          isCurrentSongInFilteredList={!!currentSong}
          isPlaying={isPlaying}
          onShuffle={handleShuffleAll}
          onPlayAll={handlePlayAllTracks}
          navigateToPlayer={true}
        />

        {/* Albums Grid */}
        <FlatList
          data={displayedAlbums}
          renderItem={AlbumCard}
          keyExtractor={(item) => item.id}
          numColumns={numColumns}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[
            styles.albumsGrid,
            {
              paddingHorizontal: spacing.md,
              paddingBottom: spacing.xl * 2,
            },
          ]}
          ListHeaderComponent={ListHeader}
          columnWrapperStyle={numColumns > 1 ? styles.columnWrapper : undefined}
          onEndReached={() => {
            if (displayedAlbums.length < albums.length) {
              setPage((prev) => prev + 1);
            }
          }}
          onEndReachedThreshold={0.5}
        />
      </SafeAreaView>

      {/* Banner Ad at the bottom */}
      {Platform.OS !== "web" && (
        <SafeAreaView
          edges={["bottom"]}
          style={[
            styles.adContainer,
            { backgroundColor: Colors.dark.background },
          ]}
        >
         <View style={{ alignItems: "center", marginVertical: 0 }}>
           <AppBanner />
         </View>
        </SafeAreaView>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingBottom: 20,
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
  safeArea: {
    flex: 1,
  },
  header: {
    justifyContent: "center",
    borderBottomWidth: 1,
    borderBottomColor: "rgba(255,255,255,0.1)",
  },
  headerContent: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: "center",
    alignItems: "center",
  },
  searchButton: {
    width: 40,
    height: 40,
    justifyContent: "center",
    alignItems: "center",
  },
  headerTitle: {
    fontWeight: "700",
    fontFamily: "NotoSansArabic",
  },
  sectionTitle: {
    fontSize: fontSize.lg,
    fontWeight: "600",
  },
  albumsGrid: {
    paddingTop: 20,
  },
  listHeader: {
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  headerSubtitle: {
    fontFamily: "NotoSansArabic",
    marginBottom: 4,
  },
  headerStats: {
    flexDirection: "row",
    alignItems: "center",
  },
  statBadge: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    gap: 6,
  },
  statText: {
    fontFamily: "NotoSansArabic",
    fontWeight: "600",
  },
  columnWrapper: {
    justifyContent: "space-between",
  },
  albumCard: {
    marginBottom: 20,
  },
  albumImageContainer: {
    position: "relative",
    width: "100%",
    overflow: "hidden",
    marginBottom: 8,
  },
  albumImage: {
    width: "100%",
    height: "100%",
  },
  albumGradient: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: "50%",
  },
  albumOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: "center",
    alignItems: "center",
  },
  releaseYearBadge: {
    position: "absolute",
    top: 8,
    right: 8,
    backgroundColor: "rgba(0,0,0,0.6)",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  releaseYearText: {
    color: "#fff",
    fontFamily: "NotoSansArabic",
    fontWeight: "600",
  },
  albumMeta: {
    paddingHorizontal: 4,
  },
  albumTitle: {
    fontWeight: "700",
    fontFamily: "NotoSansArabic",
    marginBottom: 2,
  },
  albumArtist: {
    fontFamily: "NotoSansArabic",
    marginBottom: 4,
  },
  albumFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 4,
  },
  trackInfo: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  trackCount: {
    fontFamily: "NotoSansArabic",
    fontWeight: "500",
  },
  moreButton: {
    padding: 4,
  },
  adContainer: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    width: "100%",
    alignItems: "center",
    borderTopWidth: 1,
    borderTopColor: "rgba(255,255,255,0.1)",
    paddingVertical: 8,
  },
});

export default TambourAlbums;
