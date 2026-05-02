// screens/AlbumDetailsScreen.tsx

import { OptimizedImage } from "@/src/components/home/OptimizedImage";
import { LoadingSkeleton } from "@/src/components/LoadingSkeleton";
import { admobService } from "@/src/services/AdMobService";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  Animated,
  Dimensions,
  FlatList,
  Share,
  StyleSheet,
  Text,
  ToastAndroid,
  TouchableOpacity,
  View,
} from "react-native";
import SongOptionsPopup from "../../components/SongOptionsPopup";
import Colors from "../../constants/Colors";
import { useAlbums } from "../../context/AlbumContext";
import { useAudio } from "../../context/AudioContext";
import { useFavorites } from "../../hooks/useFavorites";
import { adManager } from "../ads/AdManager";

const { width } = Dimensions.get("window");
const HEADER_MAX_HEIGHT = 380;
const HEADER_MIN_HEIGHT = 100;
const COVER_SIZE = width * 0.5;

interface Track {
  id: string;
  title: string;
  artist?: string;
  duration: string | number;
  path: string;
  poet?: string;
  composition?: string;
  lyrics?: string;
}

const AlbumDetailsScreen = () => {
  const router = useRouter();
  const { albumId } = useLocalSearchParams();
  const { albums, loading: albumsLoading } = useAlbums();
  const {
    playSong,
    currentSong,
    isPlaying,
    togglePlayPause,
    downloadSong,
    shuffle,
    repeatMode,
    setRepeatMode,
  } = useAudio();
  const { toggleFavorite, favorites } = useFavorites();

  const [album, setAlbum] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [selectedSong, setSelectedSong] = useState<Track | null>(null);
  const [popupVisible, setPopupVisible] = useState(false);
  const [currentPlayingIndex, setCurrentPlayingIndex] = useState(-1);

  const scrollY = useRef(new Animated.Value(0)).current;
  const albumIdRef = useRef(albumId);
  const isFirstLoad = useRef(true);

  // ✅ Create favorites set for quick lookup
  const favoritesSet = useMemo(() => {
    return new Set(favorites.map((fav) => fav.id));
  }, [favorites]);

  useEffect(() => {
    const shouldShow = Math.random() < 0.1;

    const timer = setTimeout(async () => {
      if (shouldShow) {
        const success = await adManager.showRewarded();
        if (success) {
          console.log("Start download");
        } else {
          console.log("User skipped ad");
        }
      }
    }, 2000);

    return () => clearTimeout(timer);
  }, []);

  // ✅ Find album by ID - FIXED infinite loop
  useEffect(() => {
    if (albumsLoading || !albums.length) return;

    if (albumIdRef.current !== albumId || !album) {
      albumIdRef.current = albumId;

      const foundAlbum = albums.find((a) => a.id === albumId);

      if (foundAlbum && (!album || album.id !== foundAlbum.id)) {
        setAlbum(foundAlbum);
      } else if (!foundAlbum && album !== null) {
        setAlbum(null);
      }

      if (isFirstLoad.current) {
        setLoading(false);
        isFirstLoad.current = false;
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [albums, albumsLoading, albumId]);

  // ✅ Update current playing index - FIXED
  useEffect(() => {
    if (!album?.tracks || !currentSong) {
      if (currentPlayingIndex !== -1) {
        setCurrentPlayingIndex(-1);
      }
      return;
    }

    const index = album.tracks.findIndex(
      (track: any) => track.id === currentSong.id,
    );

    if (index !== currentPlayingIndex && index !== -1) {
      setCurrentPlayingIndex(index);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentSong?.id, album?.tracks]); // ✅ Use specific dependencies

  // ✅ Format duration
  const formatDuration = useCallback((duration: string | number): string => {
    if (typeof duration === "number") {
      const mins = Math.floor(duration / 60);
      const secs = duration % 60;
      return `${mins}:${secs.toString().padStart(2, "0")}`;
    }
    if (typeof duration === "string") {
      if (duration.includes(":")) return duration;
      const mins = parseInt(duration);
      return `${mins}:00`;
    }
    return "0:00";
  }, []);

  // ✅ Parse duration to seconds
  const parseDurationToSeconds = useCallback(
    (duration: string | number): number => {
      if (typeof duration === "number") return duration;
      if (!duration) return 180;
      const parts = duration.split(":");
      if (parts.length === 2) {
        return parseInt(parts[0]) * 60 + parseInt(parts[1]);
      }
      return parseInt(duration) || 180;
    },
    [],
  );

  // ✅ Handle play song
  const handlePlaySong = useCallback(
    async (track: Track, index: number) => {
      if (!album) return;

      const songToPlay = {
        id: track.id,
        title: track.title,
        artist: track.artist || album.artist,
        album: album.title,
        artwork: album.image,
        duration: parseDurationToSeconds(track.duration),
        url: track.path,
        path: track.path,
        poet: track.poet,
        composition: track.composition,
        backgroundColor: album.backgroundColor || Colors.dark.accent,
      };

      const playlist = album.tracks.map((t: any) => ({
        id: t.id,
        title: t.title,
        artist: t.artist || album.artist,
        album: album.title,
        artwork: album.image,
        duration: parseDurationToSeconds(t.duration),
        url: t.path,
        path: t.path,
        poet: t.poet,
        composition: t.composition,
        backgroundColor: album.backgroundColor || Colors.dark.accent,
      }));

      await playSong(songToPlay, album.id, playlist);
      ToastAndroid.show(`تشغيل: ${track.title}`, ToastAndroid.SHORT);
    },
    [album, playSong, parseDurationToSeconds],
  );

  // ✅ Handle toggle play/pause
  const handleTogglePlayPause = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (currentSong) {
      togglePlayPause();
    } else if (album?.tracks?.[0]) {
      handlePlaySong(album.tracks[0], 0);
    }
  }, [currentSong, togglePlayPause, album, handlePlaySong]);

  // ✅ Check if current song is from this album
  const isCurrentSongFromAlbum = useCallback(() => {
    if (!currentSong || !album) return false;
    return album.tracks.some((track: any) => track.id === currentSong.id);
  }, [currentSong, album]);

  const isPlayingCurrentAlbum = isCurrentSongFromAlbum() && isPlaying;

  // ✅ Handle shuffle all
  const handleShuffleAll = useCallback(() => {
    if (!album?.tracks?.length) return;

    const shuffled = [...album.tracks];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }

    const firstTrack = shuffled[0];
    const songToPlay = {
      id: firstTrack.id,
      title: firstTrack.title,
      artist: firstTrack.artist || album.artist,
      album: album.title,
      artwork: album.image,
      duration: parseDurationToSeconds(firstTrack.duration),
      url: firstTrack.path,
      path: firstTrack.path,
      backgroundColor: album.backgroundColor || Colors.dark.accent,
    };

    const playlist = shuffled.map((t: any) => ({
      id: t.id,
      title: t.title,
      artist: t.artist || album.artist,
      album: album.title,
      artwork: album.image,
      duration: parseDurationToSeconds(t.duration),
      url: t.path,
      path: t.path,
      backgroundColor: album.backgroundColor || Colors.dark.accent,
    }));

    playSong(songToPlay, album.id, playlist);
    ToastAndroid.show(`تشغيل عشوائي`, ToastAndroid.SHORT);
  }, [album, playSong, parseDurationToSeconds]);

  // ✅ Handle repeat mode
  const handleRepeat = useCallback(() => {
    if (repeatMode === "none") setRepeatMode("all");
    else if (repeatMode === "all") setRepeatMode("one");
    else setRepeatMode("none");
  }, [repeatMode, setRepeatMode]);

  const getRepeatIcon = useCallback(() => {
    if (repeatMode === "one") return "repeat";
    if (repeatMode === "all") return "repeat";
    return "repeat-outline";
  }, [repeatMode]);

  const repeatColor = repeatMode === "none" ? Colors.dark.accent : "#fff";
  const shuffleColor = shuffle ? "#fff" : Colors.dark.accent;

  // ✅ Handle share album
  const handleShareAlbum = useCallback(async () => {
    if (!album) return;

    try {
      await Share.share({
        message: `🎵 استمع إلى ألبوم "${album.title}" للفنان ${album.artist}

📲 حمّل التطبيق:
https://play.google.com/store/apps/details?id=com.sudantunes.issam`,
      });
    } catch (error) {
      console.error("Error sharing:", error);
    }
  }, [album]);

  // ✅ Handle download all
  const handleDownloadAll = useCallback(async () => {
    if (!album?.tracks?.length) return;

    ToastAndroid.show(
      `جاري تحميل ${album.tracks.length} أغنية...`,
      ToastAndroid.SHORT,
    );

    for (const track of album.tracks) {
      const songToDownload = {
        id: track.id,
        title: track.title,
        artist: track.artist || album.artist,
        album: album.title,
        artwork: album.image,
        duration: parseDurationToSeconds(track.duration),
        url: track.path,
        path: track.path,
      };
      await downloadSong(songToDownload);
    }

    ToastAndroid.show(
      `تم تحميل ${album.tracks.length} أغنية`,
      ToastAndroid.SHORT,
    );
  }, [album, downloadSong, parseDurationToSeconds]);

  // ✅ Handle add all to favorites
  const handleAddAllToFavorites = useCallback(async () => {
    if (!album?.tracks?.length) return;

    let addedCount = 0;
    for (const track of album.tracks) {
      const song = {
        id: track.id,
        title: track.title,
        artist: track.artist || album.artist,
        album: album.title,
        artwork: album.image,
        duration: parseDurationToSeconds(track.duration),
        url: track.path,
        path: track.path,
      };

      if (!favoritesSet.has(track.id)) {
        await toggleFavorite(song);
        addedCount++;
      }
    }

    ToastAndroid.show(
      `تمت إضافة ${addedCount} أغنية إلى المفضلة`,
      ToastAndroid.SHORT,
    );
  }, [album, favoritesSet, toggleFavorite, parseDurationToSeconds]);

  // ✅ Check if all songs are in favorites
  const allInFavorites = useMemo(() => {
    return (
      album &&
      album.tracks &&
      album.tracks.length > 0 &&
      album.tracks.every((track: any) => favoritesSet.has(track.id))
    );
  }, [album, favoritesSet]);

  // ✅ Handle download single song
  const handleDownloadSong = useCallback(
    async (track: Track) => {
      if (!album) return;

      const songToDownload = {
        id: track.id,
        title: track.title,
        artist: track.artist || album.artist,
        album: album.title,
        artwork: album.image,
        duration: parseDurationToSeconds(track.duration),
        url: track.path,
        path: track.path,
      };
      await downloadSong(songToDownload);
      ToastAndroid.show(`جاري تحميل: ${track.title}`, ToastAndroid.SHORT);
    },
    [album, downloadSong, parseDurationToSeconds],
  );

  const handleWatchAdForDownload = useCallback(async (): Promise<boolean> => {
    // Require user to watch rewarded ad before download
    return await adManager.showRewarded();
  }, []);

  // ✅ Handle more options
  const handleMorePress = useCallback((song: Track) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setSelectedSong(song);
    setPopupVisible(true);
  }, []);

  // ✅ Header animations
  const headerHeight = scrollY.interpolate({
    inputRange: [0, HEADER_MAX_HEIGHT - HEADER_MIN_HEIGHT],
    outputRange: [HEADER_MAX_HEIGHT, HEADER_MIN_HEIGHT],
    extrapolate: "clamp",
  });

  const titleOpacity = scrollY.interpolate({
    inputRange: [0, 100, 200],
    outputRange: [1, 0.5, 0],
    extrapolate: "clamp",
  });

  // ✅ Render track item
  const renderTrackItem = useCallback(
    ({ item, index }: { item: Track; index: number }) => {
      const isCurrentPlaying = currentPlayingIndex === index;
      const isFavorited = favoritesSet.has(item.id);

      return (
        <TouchableOpacity
          style={[styles.trackItem, isCurrentPlaying && styles.trackItemActive]}
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            handlePlaySong(item, index);
          }}
          activeOpacity={0.7}
        >
          <View style={styles.trackNumberContainer}>
            {isCurrentPlaying && isPlaying ? (
              <View style={styles.playingIndicator}>
                <Ionicons
                  name="musical-notes"
                  size={16}
                  color={Colors.dark.accent}
                />
              </View>
            ) : (
              <Text style={styles.trackNumber}>{index + 1}</Text>
            )}
          </View>

          <View style={styles.trackInfo}>
            <Text
              style={[
                styles.trackTitle,
                isCurrentPlaying && styles.trackTitleActive,
              ]}
            >
              {item.title}
            </Text>
            <Text style={styles.trackArtist}>
              {item.artist || album.artist}
            </Text>
            {item.poet && (
              <Text style={styles.trackPoet}>كلمات: {item.poet}</Text>
            )}
          </View>

          <View style={styles.trackActions}>
            <Text style={styles.trackDuration}>
              {formatDuration(item.duration)}
            </Text>
            <TouchableOpacity
              onPress={() => {
                const songToFavorite = {
                  id: item.id,
                  title: item.title,
                  artist: item.artist || album.artist,
                  album: album.title,
                  artwork: album.image,
                  duration: parseDurationToSeconds(item.duration),
                  url: item.path,
                  path: item.path,
                };
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                toggleFavorite(songToFavorite);
              }}
              style={styles.actionIconSmall}
            >
              <Ionicons
                name={isFavorited ? "heart" : "heart-outline"}
                size={18}
                color={
                  isFavorited ? Colors.dark.error : Colors.dark.textSecondary
                }
              />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                handleShareAlbum();
              }}
              style={styles.actionIconSmall}
            >
              <Ionicons
                name="share-social-outline"
                size={18}
                color={Colors.dark.textSecondary}
              />
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                handleMorePress(item);
              }}
              style={styles.actionIconSmall}
            >
              <Ionicons
                name="ellipsis-vertical"
                size={18}
                color={Colors.dark.textSecondary}
              />
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      );
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [
      currentPlayingIndex,
      isPlaying,
      favoritesSet,
      album,
      handlePlaySong,
      formatDuration,
      parseDurationToSeconds,
      toggleFavorite,
      handleMorePress,
    ],
  );

  if (albumsLoading || loading) {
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

  if (!album) {
    return (
      <View style={styles.centerContainer}>
        <Ionicons
          name="alert-circle-outline"
          size={64}
          color={Colors.dark.textSecondary}
        />
        <Text style={styles.errorText}>الألبوم غير موجود</Text>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            router.back();
          }}
        >
          <Text style={styles.backButtonText}>العودة</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const tracks = album.tracks || [];

  // ✅ Render header (moved inside component to access album)
  const renderHeader = () => (
    <Animated.View style={[styles.headerContainer, { height: headerHeight }]}>
      <OptimizedImage
        uri={album.image || "https://via.placeholder.com/400x400"}
        style={styles.headerBackground}
        resizeMode="cover"
      />

      <LinearGradient
        colors={["transparent", Colors.dark.background]}
        style={styles.headerGradient}
        pointerEvents="none"
      />

      <Animated.View style={[styles.titleContainer, { opacity: titleOpacity }]}>
        <Text style={styles.albumTitle}>{album.title}</Text>
        <Text style={styles.albumArtist}>{album.artist}</Text>
        <Text style={styles.albumMeta}>
          {album.released} • {tracks.length} أغاني
        </Text>
      </Animated.View>
    </Animated.View>
  );

  // ✅ Render action buttons
  const renderActionButtons = () => (
    <View style={styles.actionButtonsContainer}>
      <View style={styles.actionButtonsRow}>
        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            handleTogglePlayPause();
          }}
        >
          <View
            style={[styles.actionIcon, { backgroundColor: Colors.dark.accent }]}
          >
            <Ionicons
              name={isPlayingCurrentAlbum ? "pause" : "play"}
              size={22}
              color="#fff"
            />
          </View>
          <Text style={styles.actionButtonText}>
            {isPlayingCurrentAlbum ? "إيقاف الكل" : "تشغيل الكل"}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            handleShuffleAll();
          }}
        >
          <View
            style={[
              styles.actionIcon,
              {
                backgroundColor: shuffle
                  ? Colors.dark.accent
                  : Colors.dark.surfaceVariant,
              },
            ]}
          >
            <Ionicons name="shuffle" size={22} color={shuffleColor} />
          </View>
          <Text style={[styles.actionButtonText, { color: shuffleColor }]}>
            خلط
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            handleRepeat();
          }}
        >
          <View
            style={[
              styles.actionIcon,
              { backgroundColor: Colors.dark.surfaceVariant },
            ]}
          >
            <Ionicons name={getRepeatIcon()} size={22} color={repeatColor} />
          </View>
          <Text style={[styles.actionButtonText, { color: repeatColor }]}>
            تكرار
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            handleAddAllToFavorites();
          }}
        >
          <View
            style={[
              styles.actionIcon,
              { backgroundColor: Colors.dark.surfaceVariant },
            ]}
          >
            <Ionicons
              name="heart"
              size={22}
              color={allInFavorites ? Colors.dark.error : Colors.dark.text}
            />
          </View>
          <Text style={styles.actionButtonText}>المفضلة</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.actionButton}
          onPress={async () => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            const watched = await handleWatchAdForDownload();
            if (watched) {
              handleDownloadAll();
            } else {
              ToastAndroid.show(
                "يجب مشاهدة الإعلان لتحميل جميع الأغاني",
                ToastAndroid.SHORT,
              );
            }
          }}
        >
          <View
            style={[
              styles.actionIcon,
              { backgroundColor: Colors.dark.surfaceVariant },
            ]}
          >
            <Ionicons name="download" size={22} color={Colors.dark.text} />
          </View>
          <Text style={styles.actionButtonText}>تحميل</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <FlatList
        data={tracks}
        keyExtractor={(item, index) => `${item.id}-${index}`}
        renderItem={renderTrackItem}
        ListHeaderComponent={() => (
          <>
            {renderHeader()}
            <View style={{ height: 30 }} />
            {renderActionButtons()}
          </>
        )}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { y: scrollY } } }],
          { useNativeDriver: false },
        )}
        scrollEventThrottle={16}
      />

      {/* Song Options Popup */}
      <SongOptionsPopup
        visible={popupVisible}
        onClose={() => setPopupVisible(false)}
        song={selectedSong}
        isFavorite={selectedSong ? favoritesSet.has(selectedSong.id) : false}
        onToggleFavorite={() => {
          if (selectedSong && album) {
            const songToFavorite = {
              id: selectedSong.id,
              title: selectedSong.title,
              artist: selectedSong.artist || album.artist,
              album: album.title,
              artwork: album.image,
              duration: parseDurationToSeconds(selectedSong.duration),
              url: selectedSong.path,
              path: selectedSong.path,
            };
            toggleFavorite(songToFavorite);
          }
        }}
        onDownload={() => {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          if (selectedSong) {
            handleDownloadSong(selectedSong);
          }
        }}
        isDownloaded={false}
        showAdForDownload={true}
        onWatchAdForDownload={handleWatchAdForDownload}
      />
      {admobService && (
        <View style={styles.adContainer}>{admobService.createBannerAd()}</View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  adContainer: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    alignItems: "center",
    backgroundColor: "transparent",
  },
  container: {
    flex: 1,
    backgroundColor: Colors.dark.background,
    marginBottom: 50,
  },
  centerContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: Colors.dark.background,
    gap: 16,
    paddingHorizontal: 20,
  },
  loadingText: {
    fontSize: 16,
    color: Colors.dark.textSecondary,
  },
  errorText: {
    fontSize: 18,
    color: Colors.dark.text,
    marginTop: 16,
  },
  backButton: {
    marginTop: 20,
    paddingHorizontal: 24,
    paddingVertical: 10,
    backgroundColor: Colors.dark.accent,
    borderRadius: 25,
  },
  backButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  listContent: {
    paddingBottom: 100,
  },
  headerContainer: {
    position: "relative", // Keep this
    marginBottom: 0, // Remove any marginBottom
    paddingBottom: 20, // Add padding instead
  },
  headerBackground: {
    position: "absolute",
    width: "100%",
    height: "100%",
  },
  headerGradient: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: "50%",
  },
  headerSafeArea: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    zIndex: 10,
  },
  headerNav: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingTop: 12,
  },
  navButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "center",
    alignItems: "center",
  },
  headerNavTitle: {
    flex: 1,
    fontSize: 16,
    fontWeight: "600",
    color: "#fff",
    textAlign: "center",
    marginHorizontal: 10,
  },
  coverContainer: {
    position: "absolute",
    top: 60,
    left: (width - COVER_SIZE) / 2,
    width: COVER_SIZE,
    height: COVER_SIZE,
    borderRadius: 16,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  coverImage: {
    width: "100%",
    height: "100%",
  },
  titleContainer: {
    position: "absolute",
    bottom: 20,
    left: 0,
    right: 0,
    alignItems: "center",
  },
  albumTitle: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#fff",
    textAlign: "center",
    marginBottom: 4,
  },
  albumArtist: {
    fontSize: 16,
    color: "rgba(255,255,255,0.8)",
    textAlign: "center",
    marginBottom: 4,
  },
  albumMeta: {
    fontSize: 13,
    color: "rgba(255,255,255,0.6)",
    textAlign: "center",
  },
  actionButtonsContainer: {
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  actionButtonsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 8,
  },
  actionButton: {
    flex: 1,
    alignItems: "center",
    gap: 6,
  },
  actionIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: "center",
    alignItems: "center",
  },
  actionIconSmall: {
    padding: 4,
  },
  actionButtonText: {
    fontSize: 11,
    color: Colors.dark.textSecondary,
  },
  noTracksContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingTop: 40,
    gap: 12,
  },
  noTracksText: {
    fontSize: 16,
    color: Colors.dark.textSecondary,
    textAlign: "center",
  },
  trackItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 12,
    marginHorizontal: 16,
    marginVertical: 4,
    borderRadius: 12,
    backgroundColor: Colors.dark.surface,
  },
  trackItemActive: {
    backgroundColor: Colors.dark.accent + "20",
    borderWidth: 1,
    borderColor: Colors.dark.accent,
  },
  trackNumberContainer: {
    width: 40,
    alignItems: "center",
  },
  trackNumber: {
    fontSize: 16,
    fontWeight: "500",
    color: Colors.dark.textSecondary,
  },
  playingIndicator: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: Colors.dark.accent,
    justifyContent: "center",
    alignItems: "center",
  },
  trackInfo: {
    flex: 1,
    marginLeft: 12,
  },
  trackTitle: {
    fontSize: 15,
    fontWeight: "500",
    color: Colors.dark.text,
    marginBottom: 2,
  },
  trackTitleActive: {
    color: Colors.dark.accent,
  },
  trackArtist: {
    fontSize: 12,
    color: Colors.dark.textSecondary,
  },
  trackPoet: {
    fontSize: 11,
    color: Colors.dark.textTertiary,
    marginTop: 2,
  },
  trackActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  trackDuration: {
    fontSize: 13,
    color: Colors.dark.textTertiary,
  },
});

export default AlbumDetailsScreen;
