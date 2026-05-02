// screens/EightiesGenerationAlbums.tsx
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Animated,
  Dimensions,
  FlatList,
  Modal,
  PanResponder,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { OptimizedImage } from "@/src/components/home/OptimizedImage";
import { LoadingSkeleton } from "@/src/components/LoadingSkeleton";
import Colors from "../../constants/Colors";
import { useAlbums } from "../../context/AlbumContext"; // ✅ NOUVEL IMPORT
import { useAudio } from "../../context/AudioContext";
import { useResponsive } from "../../hooks/useResponsive";
import { admobService } from "../../services/AdMobService";
import {
  BOTTOM_NAV_HEIGHT,
  fontSize,
  scale,
  scaleFont,
  spacing,
} from "../../utils/responsive";
import QuickActions from "../QuickActions";
import AppBanner from "../ads/AppBanner";

const { width: _WIDTH, height: _HEIGHT } = Dimensions.get("window");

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

interface EightiesGeneration {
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
  source: string;
}

const EightiesGenerationAlbums = () => {
  const audio = useAudio();
  const { albums, loading: albumsLoading } = useAlbums(); // ✅ Utiliser le contexte
  const { responsiveValue } = useResponsive();
  const router = useRouter();
  const [selectedArtist, setSelectedArtist] =
    useState<EightiesGeneration | null>(null);
  const [modalVisible, setModalVisible] = useState(false);
  const slideAnim = useRef(new Animated.Value(_HEIGHT)).current;

  // State for artists data
  const [artists, setArtists] = useState<EightiesGeneration[]>([]);
  const [displayedArtists, setDisplayedArtists] = useState<
    EightiesGeneration[]
  >([]);
  const [page, setPage] = useState(1);
  const ITEMS_PER_PAGE = 10;
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // ✅ Fonction modifiée - extrait les albums EightiesGeneration des albums du contexte
  const extractEightiesGenerationAlbums = useCallback(
    (albumsData: any[]): EightiesGeneration[] => {
      const eightiesAlbums: EightiesGeneration[] = [];

      albumsData.forEach((albumItem: any) => {
        if (albumItem.source === "eighties-generation") {
          if (
            albumItem.artist &&
            albumItem.tracks &&
            albumItem.tracks.length > 0
          ) {
            eightiesAlbums.push({
              id: albumItem.id,
              artist: albumItem.artist,
              backgroundColor: albumItem.backgroundColor || Colors.dark.accent,
              image: albumItem.image || "",
              released: albumItem.released || "",
              type: albumItem.type || "eighties-generation",
              title: albumItem.title,
              description: albumItem.description,
              product: albumItem.product,
              source: "eighties-generation",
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
        `📊 Found ${eightiesAlbums.length} Eighties Generation albums from context`,
      );
      return eightiesAlbums;
    },
    [],
  );

  // ✅ Fonction modifiée - plus d'appel Firebase
  const fetchArtists = useCallback(() => {
    try {
      setLoading(true);
      setError(null);
      console.log(
        "🔍 Fetching Eighties Generation artists from AlbumContext...",
      );

      if (!albums || albums.length === 0) {
        console.log("❌ No albums data available");
        setError("لا توجد بيانات");
        setArtists([]);
        setLoading(false);
        return;
      }

      const eightiesAlbums = extractEightiesGenerationAlbums(albums);
      console.log(
        `✅ Found ${eightiesAlbums.length} Eighties Generation albums`,
      );

      if (eightiesAlbums.length === 0) {
        setError("لا يوجد فنانين");
        setArtists([]);
        setLoading(false);
        return;
      }

      // Filter out artists with empty names or no tracks
      const validArtists = eightiesAlbums.filter(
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
        setLoading(false);
        return;
      }

      // Shuffle the artists
      const shuffled = [...validArtists];
      for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
      }

      setArtists(shuffled);
      setPage(1);
      setDisplayedArtists(shuffled.slice(0, ITEMS_PER_PAGE));
    } catch (err: any) {
      console.error("❌ Error fetching artists:", err);
      setError(err.message || "فشل تحميل البيانات");
      setArtists([]);
    } finally {
      setLoading(false);
    }
  }, [albums, extractEightiesGenerationAlbums]);

  // ✅ Charger quand les albums sont prêts
  useEffect(() => {
    if (!albumsLoading && albums.length > 0) {
      fetchArtists();
    } else if (!albumsLoading && albums.length === 0) {
      setLoading(false);
    }
  }, [albumsLoading, albums.length, fetchArtists]);

  // Calculate card width based on screen size
  const cardWidth = (_WIDTH - spacing.md * 3) / 2;

  // Parse duration helper (handles both string and number formats)
  const parseDuration = (duration?: number | string): string => {
    if (!duration) return "0:00";

    if (typeof duration === "string" && duration.includes(":")) {
      return duration;
    }

    let seconds = typeof duration === "string" ? parseInt(duration) : duration;
    if (isNaN(seconds)) return "0:00";
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, "0")}`;
  };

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

  // Play song function
  const playSong = async (song: any, playlistId: string, songList: any[]) => {
    await audio.playSong(song, playlistId, songList);
  };

  // Handle album press with haptics and navigation
  const handleAlbumPress = (item: EightiesGeneration) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    router.push({
      pathname: "/album-details/[albumId]",
      params: { albumId: item.id, source: item.source },
    });

    if (item.tracks && item.tracks.length > 0) {
      const firstTrack = {
        ...item.tracks[0],
        title: item.tracks[0].title || item.title,
        artist: item.artist,
        artwork: item.image,
        duration: durationToSeconds(item.tracks[0].duration),
        backgroundColor: item.backgroundColor,
      };
      const mappedTracks = item.tracks.map((t: any) => ({
        ...t,
        title: t.title || item.title,
        artist: item.artist,
        artwork: item.image,
        duration: durationToSeconds(t.duration),
        backgroundColor: item.backgroundColor,
      }));
      playSong(firstTrack, item.id, mappedTracks);
    }
  };

  // Play track function for modal
  const playTrack = async (track: Track, artist: EightiesGeneration) => {
    try {
      const song = {
        id: track.id,
        title: track.title,
        artist: artist.artist,
        album: artist.title,
        path: track.path,
        url: track.path,
        artwork: artist.image,
        duration: durationToSeconds(track.duration),
        poet: track.poet || "",
        backgroundColor: artist.backgroundColor,
      };

      const songList = artist.tracks.map((t) => ({
        id: t.id,
        title: t.title,
        artist: artist.artist,
        album: artist.title,
        path: t.path,
        url: t.path,
        artwork: artist.image,
        duration: durationToSeconds(t.duration),
        poet: t.poet || "",
        backgroundColor: artist.backgroundColor,
      }));

      await audio.playSong(song, artist.id, songList);
    } catch (error) {
      console.error("Error playing track:", error);
    }
  };

  const closeArtistModal = () => {
    Animated.timing(slideAnim, {
      toValue: _HEIGHT,
      duration: 300,
      useNativeDriver: true,
    }).start(() => {
      setModalVisible(false);
      setSelectedArtist(null);
    });
  };

  const panResponder = PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onPanResponderMove: (_, gesture) => {
      if (gesture.dy > 0) {
        slideAnim.setValue(gesture.dy);
      }
    },
    onPanResponderRelease: (_, gesture) => {
      if (gesture.dy > 100) {
        closeArtistModal();
      } else {
        Animated.spring(slideAnim, {
          toValue: 0,
          useNativeDriver: true,
        }).start();
      }
    },
  });

  // Handle more options
  const handleMoreOptions = (item: EightiesGeneration) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    console.log("More options for:", item.artist);
  };

  // Update displayedArtists when artists or page changes
  useEffect(() => {
    setDisplayedArtists(artists.slice(0, page * ITEMS_PER_PAGE));
  }, [artists, page]);

  // Render artist album card with enhanced design
  const renderArtistCard = ({
    item,
    index,
  }: {
    item: EightiesGeneration;
    index: number;
  }) => {
    return (
      <TouchableOpacity
        style={[
          styles.albumCard,
          {
            width: cardWidth,
            marginHorizontal: spacing.xs,
            marginBottom: spacing.md,
          },
        ]}
        onPress={async () => {
          await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          handleAlbumPress(item);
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
              { backgroundColor: item.backgroundColor + "40" },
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
              onPress={async () => {
                await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                handleMoreOptions(item);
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
  };

  // Render track item in modal
  const renderTrackItem = ({ item, index }: { item: Track; index: number }) => {
    const isCurrentTrack = audio.currentSong?.id === item.id;

    return (
      <TouchableOpacity
        style={[styles.trackItem, isCurrentTrack && styles.activeTrackItem]}
        onPress={async () => {
          await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          selectedArtist && playTrack(item, selectedArtist);
        }}
        activeOpacity={0.7}
      >
        <View style={styles.trackNumberContainer}>
          {isCurrentTrack && audio.isPlaying ? (
            <View style={styles.playingAnimation}>
              <Ionicons
                name="pause"
                size={scaleFont(14)}
                color={Colors.dark.accent}
              />
            </View>
          ) : isCurrentTrack ? (
            <Ionicons
              name="play"
              size={scaleFont(14)}
              color={Colors.dark.accent}
            />
          ) : (
            <Text style={styles.trackNumber}>{index + 1}</Text>
          )}
        </View>
        <View style={styles.trackInfo}>
          <Text
            style={[
              styles.trackTitle,
              isCurrentTrack && styles.activeTrackTitle,
            ]}
            numberOfLines={1}
          >
            {item.title}
          </Text>
          {item.poet && (
            <Text style={styles.trackPoet} numberOfLines={1}>
              {item.poet}
            </Text>
          )}
        </View>
        {item.duration && (
          <Text style={styles.trackDuration}>
            {parseDuration(item.duration)}
          </Text>
        )}
        <Ionicons
          name="play-circle-outline"
          size={scaleFont(22)}
          color={isCurrentTrack ? Colors.dark.accent : Colors.dark.textTertiary}
        />
      </TouchableOpacity>
    );
  };

  // Artist modal
  const renderArtistModal = () => (
    <Modal
      animationType="none"
      transparent={true}
      visible={modalVisible}
      onRequestClose={closeArtistModal}
    >
      <View style={styles.modalOverlay}>
        <Animated.View
          style={[
            styles.modalContent,
            {
              transform: [{ translateY: slideAnim }],
            },
          ]}
          {...panResponder.panHandlers}
        >
          <View style={styles.modalHeader}>
            <View style={styles.modalDragIndicator} />
            <TouchableOpacity
              onPress={async () => {
                await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                closeArtistModal();
              }}
              style={styles.modalCloseButton}
            >
              <Ionicons
                name="close"
                size={scaleFont(24)}
                color={Colors.dark.text}
              />
            </TouchableOpacity>
          </View>

          {selectedArtist && (
            <>
              <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.modalScrollContent}
              >
                <View style={styles.modalArtistHeader}>
                  <View style={styles.modalImageContainer}>
                    <OptimizedImage
                      uri={selectedArtist.image}
                      style={styles.modalArtistImage}
                      resizeMode="cover"
                    />
                    <LinearGradient
                      colors={[
                        "transparent",
                        `${selectedArtist.backgroundColor}80`,
                        selectedArtist.backgroundColor,
                      ]}
                      locations={[0, 0.4, 1]}
                      style={styles.modalImageOverlay}
                    />
                    <LinearGradient
                      colors={["transparent", "rgba(0,0,0,0.8)"]}
                      style={styles.modalImageBottomGradient}
                    />
                  </View>
                  <View style={styles.modalArtistInfo}>
                    <Text style={styles.modalArtistName}>
                      {selectedArtist.artist}
                    </Text>
                    <View style={styles.modalArtistStats}>
                      <View style={styles.modalStat}>
                        <Ionicons
                          name="musical-notes"
                          size={scaleFont(12)}
                          color={Colors.dark.accent}
                        />
                        <Text style={styles.modalStatText}>
                          {selectedArtist.tracks?.length || 0} أغنية
                        </Text>
                      </View>
                      <View style={styles.modalStat}>
                        <Ionicons
                          name="calendar-outline"
                          size={scaleFont(12)}
                          color={Colors.dark.accent}
                        />
                        <Text style={styles.modalStatText}>
                          {selectedArtist.released || "تاريخ غير محدد"}
                        </Text>
                      </View>
                    </View>
                  </View>
                </View>

                <View style={styles.modalTracksHeader}>
                  <Text style={styles.modalTracksTitle}>قائمة الأغاني</Text>
                  <View style={styles.modalTracksCountBadge}>
                    <Text style={styles.modalTracksCount}>
                      {selectedArtist.tracks?.length || 0}
                    </Text>
                  </View>
                </View>

                <FlatList
                  data={selectedArtist.tracks || []}
                  renderItem={renderTrackItem}
                  keyExtractor={(item) => item.id}
                  scrollEnabled={false}
                  contentContainerStyle={styles.modalTrackList}
                />
              </ScrollView>
            </>
          )}
        </Animated.View>
      </View>
    </Modal>
  );

  // Calculate total stats
  const totalArtists = artists.length;
  const totalTracks = artists.reduce(
    (acc, artist) => acc + (artist.tracks?.length || 0),
    0,
  );
  const totalAlbums = artists.filter((a) => a.type === "أغاني سودانية").length;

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

  // Header component
  const HeaderComponent = () => (
    <View style={styles.headerContainer}>
      <LinearGradient
        colors={[Colors.dark.cardBackground, "transparent"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
        style={styles.headerGradient}
      >
        <View style={styles.header}>
          <View style={styles.headerTop}>
            <View style={styles.headerIconContainer}>
              <Ionicons
                name="albums"
                size={scaleFont(28)}
                color={Colors.dark.accent}
              />
            </View>
            <Text style={styles.headerTitle}>جيل التمانينات و التسعينات</Text>
          </View>
          <Text style={styles.headerSubtitle}>
            استمتع بأغاني من الجيل الثاني في السودان
          </Text>

          <View style={styles.statsRow}>
            <View style={styles.statCard}>
              <Text style={styles.statNumber}>{totalArtists}</Text>
              <Text style={styles.statLabel}>فنان</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statCard}>
              <Text style={styles.statNumber}>{totalTracks}</Text>
              <Text style={styles.statLabel}>أغنية</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statCard}>
              <Text style={styles.statNumber}>{totalAlbums}</Text>
              <Text style={styles.statLabel}>ألبوم</Text>
            </View>
          </View>
        </View>

        <QuickActions
          songs={artists.flatMap((album) =>
            (album.tracks || []).map((t) => ({
              id: t.id,
              title: t.title,
              artist: album.artist,
              url: t.path,
              artwork: album.image,
              duration: durationToSeconds(t.duration),
              backgroundColor: album.backgroundColor,
            })),
          )}
          colors={Colors.dark}
          spacing={spacing}
          scaleFont={scaleFont}
          isCurrentSongInFilteredList={!!audio.currentSong}
          isPlaying={audio.isPlaying}
          onShuffle={handleShuffleAll}
          onPlayAll={handlePlayAllTracks}
          navigateToPlayer={true}
        />
      </LinearGradient>
    </View>
  );

  // Loading state
  if ((albumsLoading || loading) && artists.length === 0) {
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
          onPress={fetchArtists}
        >
          <Text style={{ color: Colors.dark.text, fontWeight: "bold" }}>
            إعادة المحاولة
          </Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <FlatList
        data={displayedArtists}
        renderItem={renderArtistCard}
        keyExtractor={(item) => item.id}
        numColumns={2}
        columnWrapperStyle={styles.artistsRow}
        contentContainerStyle={styles.artistsGrid}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={HeaderComponent}
        ListFooterComponent={<View style={styles.footerSpacer} />}
        onEndReached={() => {
          if (displayedArtists.length < artists.length) {
            setPage((prev) => prev + 1);
          }
        }}
        onEndReachedThreshold={0.5}
      />

      <View style={{ alignItems: "center", marginVertical: 0 }}>
        <AppBanner />
      </View>

      {renderArtistModal()}
    </SafeAreaView>
  );
};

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
  headerContainer: {
    marginBottom: spacing.md,
  },
  headerGradient: {
    borderBottomLeftRadius: scale(30),
    borderBottomRightRadius: scale(30),
    paddingBottom: spacing.lg,
  },
  header: {
    paddingTop: spacing.md,
    paddingHorizontal: spacing.lg,
  },
  headerTop: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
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
    borderRadius: scale(20),
    padding: spacing.md,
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
  artistsGrid: {
    paddingHorizontal: spacing.xs,
  },
  artistsRow: {
    justifyContent: "flex-start",
  },
  albumCard: {
    borderRadius: scale(16),
    overflow: "hidden",
  },
  albumImageContainer: {
    position: "relative",
    overflow: "hidden",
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
    top: spacing.sm,
    right: spacing.sm,
    backgroundColor: "rgba(0,0,0,0.6)",
    paddingHorizontal: spacing.xs,
    paddingVertical: spacing.xs,
    borderRadius: scale(8),
  },
  releaseYearText: {
    color: Colors.dark.accent,
    fontWeight: "600",
  },
  albumMeta: {
    padding: spacing.sm,
    backgroundColor: Colors.dark.surface,
  },
  albumTitle: {
    fontWeight: "600",
    marginBottom: spacing.xs,
  },
  albumArtist: {
    marginBottom: spacing.sm,
  },
  albumFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  trackInfo: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
  },
  trackCount: {
    fontWeight: "500",
  },
  moreButton: {
    padding: spacing.xs,
  },
  footerSpacer: {
    height: BOTTOM_NAV_HEIGHT + spacing.xl,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.85)",
    justifyContent: "flex-end",
  },
  modalContent: {
    height: _HEIGHT * 0.85,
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
    backgroundColor: "rgba(0,0,0,0.5)",
    borderRadius: scale(20),
    padding: spacing.xs,
  },
  modalArtistHeader: {
    marginBottom: spacing.md,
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
  modalImageBottomGradient: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: "50%",
  },
  modalArtistInfo: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    padding: spacing.lg,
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
    width: scale(28),
    height: scale(28),
    borderRadius: scale(14),
    backgroundColor: Colors.dark.surfaceVariant,
    justifyContent: "center",
    alignItems: "center",
  },
  trackNumber: {
    fontSize: fontSize.xs,
    color: Colors.dark.textSecondary,
  },
  playingAnimation: {
    width: scale(28),
    height: scale(28),
    borderRadius: scale(14),
    backgroundColor: Colors.dark.accent + "20",
    justifyContent: "center",
    alignItems: "center",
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
    marginTop: 2,
  },
  trackDuration: {
    fontSize: fontSize.sm,
    color: Colors.dark.textTertiary,
  },
});

export default EightiesGenerationAlbums;
