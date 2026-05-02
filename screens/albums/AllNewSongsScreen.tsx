// screens/AllNewSongsScreen.tsx
import SongOptionsPopup from "@/src/components/SongOptionsPopup";
import { admobService } from "@/src/services/AdMobService";
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect } from "@react-navigation/native";
import * as Haptics from "expo-haptics";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import React, { useCallback, useEffect, useState } from "react";
import {
  Dimensions,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  ToastAndroid,
  TouchableOpacity,
  View,
} from "react-native";
import { useAlbums } from "../../context/AlbumContext"; // ✅ NOUVEL IMPORT
import { useAudio } from "../../context/AudioContext";
import { fontSize, spacing } from "../../utils/responsive";
import Colors from "@/src/constants/Colors";
import { LoadingSkeleton } from "@/src/components/LoadingSkeleton";
import AppBanner from "../ads/AppBanner";

const { width } = Dimensions.get("window");
const NUM_COLUMNS = 2;
const CARD_WIDTH = (width - spacing.lg * 2 - spacing.md) / NUM_COLUMNS;

interface NewSong {
  id: string;
  title: string;
  artist: string;
  path: string;
  duration: string;
  image?: string;
  backgroundColor?: string;
  albumId?: string;
  albumTitle?: string;
}

interface NewAlbum {
  id: string;
  title: string;
  type: string;
  released: string;
  backgroundColor?: string;
  image?: string;
  tracks: NewSong[];
}

const AllNewSongsScreen = () => {
  const { albums, loading: albumsLoading } = useAlbums(); // ✅ Utiliser le contexte
  const [albumsState, setAlbumsState] = useState<NewAlbum[]>([]);
  const [allSongs, setAllSongs] = useState<NewSong[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [imageErrors, setImageErrors] = useState<Record<string, boolean>>({});
  const [isShuffling, setIsShuffling] = useState(false);
  const [currentPlayingArtwork, setCurrentPlayingArtwork] = useState<
    string | null
  >(null);
  const [viewMode, setViewMode] = useState<"grid" | "list">("list");

  const placeholderImage = "https://i.postimg.cc/QxWMzf4j/icon.png";
  const { playSong, currentSong } = useAudio();

  const [popupVisible, setPopupVisible] = useState(false);
  const [selectedSong, setSelectedSong] = useState<NewSong | null>(null);
  const [localFavorites] = useState<Set<string>>(new Set());

  const [hasError, setHasError] = useState(false);
  const [, setIsLoading] = useState(true);

  const handleMorePress = (song: NewSong) => {
    setSelectedSong(song);
    setPopupVisible(true);
  };

  const handlePopupClose = () => {
    setPopupVisible(false);
    setSelectedSong(null);
  };

  const handlePopupDownload = async () => {
    if (!selectedSong) return;
    ToastAndroid.show("تحميل الأغنية غير مفعل هنا", ToastAndroid.SHORT);
  };

  const handlePopupToggleFavorite = async () => {
    if (!selectedSong) return;
    ToastAndroid.show("المفضلة غير مفعلة هنا", ToastAndroid.SHORT);
  };

  const handleWatchAdForDownload = async (): Promise<boolean> => {
    return await admobService.handleDownloadWithRewardedAd();
  };

  useEffect(() => {
    if (currentSong) {
      const artwork =
        currentSong.artwork ||
        currentSong.imageUrl ||
        currentSong.image ||
        null;
      setCurrentPlayingArtwork(artwork);
    } else {
      setCurrentPlayingArtwork(null);
    }
  }, [currentSong]);

  // ✅ Fonction modifiée - extrait les nouvelles chansons des albums du contexte
  const extractNewSongsData = useCallback(
    (albumsData: any[]): { newAlbums: NewAlbum[]; allSongs: NewSong[] } => {
      const newAlbumsArray: NewAlbum[] = [];
      const allSongsArray: NewSong[] = [];

      albumsData.forEach((albumItem: any) => {
        if (albumItem.source === "newsongs") {
          if (albumItem.tracks && albumItem.tracks.length > 0) {
            const album: NewAlbum = {
              id: albumItem.id,
              title: albumItem.title || "أغاني جديدة",
              type: albumItem.type || "أغاني سودانية",
              released: albumItem.released || new Date().toLocaleDateString(),
              backgroundColor: albumItem.backgroundColor || "#1DB954",
              image: albumItem.image || null,
              tracks: [],
            };

            albumItem.tracks.forEach((track: any, trackIdx: number) => {
              const song: NewSong = {
                id: track.id,
                title: track.title || "بدون عنوان",
                artist: track.artist || albumItem.artist || "فنان",
                path: track.path,
                duration: track.duration || "0:00",
                image: track.image || album.image,
                backgroundColor: album.backgroundColor,
                albumId: album.id,
                albumTitle: album.title,
              };
              album.tracks.push(song);
              allSongsArray.push(song);
            });

            newAlbumsArray.push(album);
            console.log(
              `📀 Added new album: ${album.title} with ${album.tracks.length} tracks`,
            );
          }
        }
      });

      console.log(
        `📊 Final results: ${newAlbumsArray.length} albums, ${allSongsArray.length} songs`,
      );
      return { newAlbums: newAlbumsArray, allSongs: allSongsArray };
    },
    [],
  );

  // ✅ Fonction modifiée - plus d'appel Firebase
  const fetchNewSongs = useCallback(() => {
    try {
      setLoading(true);
      setError(null);
      console.log("🔍 Fetching new songs from AlbumContext...");

      if (!albums || albums.length === 0) {
        console.log("❌ No albums data available");
        setError("لا توجد بيانات");
        setAlbumsState([]);
        setAllSongs([]);
        setLoading(false);
        return;
      }

      const { newAlbums, allSongs: extractedSongs } =
        extractNewSongsData(albums);

      if (extractedSongs.length === 0 && newAlbums.length === 0) {
        setError("لا توجد أغاني جديدة");
        setAlbumsState([]);
        setAllSongs([]);
        setLoading(false);
        return;
      }

      setAlbumsState(newAlbums);
      setAllSongs(extractedSongs);
    } catch (err: any) {
      console.error("❌ Error:", err);
      setError(err.message || "فشل تحميل البيانات");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [albums, extractNewSongsData]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchNewSongs();
  }, [fetchNewSongs]);

  useFocusEffect(
    useCallback(() => {
      if (!albumsLoading && albums.length > 0) {
        fetchNewSongs();
      } else if (!albumsLoading && albums.length === 0) {
        setLoading(false);
      }
    }, [fetchNewSongs, albumsLoading, albums.length]),
  );

  useEffect(() => {
    if (albums.length > 0) {
      // Prefetch all album images
      const imageUrls = albums.map((album) => album.image).filter((url) => url);
      imageUrls.forEach((url) => {
        Image.prefetch(url as any);
      });
    }
  }, [albums]);

  const handlePlaySong = (song: NewSong, album?: NewAlbum) => {
    if (!song.path) {
      ToastAndroid.show("لا يمكن تشغيل هذه الأغنية", ToastAndroid.SHORT);
      return;
    }

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    const backgroundColor =
      song.backgroundColor || album?.backgroundColor || null;
    ToastAndroid.show(`تشغيل: ${song.title}`, ToastAndroid.SHORT);

    let playlist: NewSong[] = [];
    if (album) {
      playlist = album.tracks;
    } else if (song.albumId) {
      const foundAlbum = albumsState.find((a) => a.id === song.albumId);
      if (foundAlbum) {
        playlist = foundAlbum.tracks;
      } else {
        playlist = [song];
      }
    } else {
      playlist = [song];
    }

    playSong(
      {
        id: song.id,
        title: song.title,
        artist: song.artist,
        artwork: song.image,
        backgroundColor: backgroundColor,
        duration: convertDurationToSeconds(song.duration),
        url: song.path,
      },
      song.albumId,
      playlist.map((s) => ({
        id: s.id,
        title: s.title,
        artist: s.artist,
        artwork: s.image,
        backgroundColor: backgroundColor,
        duration: convertDurationToSeconds(s.duration),
        url: s.path,
      })),
    );
  };

  const handleShuffleAll = () => {
    if (allSongs.length === 0) return;

    setIsShuffling(true);
    const shuffled = [...allSongs];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }

    ToastAndroid.show(
      `تشغيل عشوائي لـ ${allSongs.length} أغنية`,
      ToastAndroid.SHORT,
    );

    if (shuffled.length > 0) {
      handlePlaySong(shuffled[0]);
    }
    setTimeout(() => setIsShuffling(false), 500);
  };

  const convertDurationToSeconds = (duration: string): number => {
    if (!duration) return 300;
    const parts = duration.split(":");
    if (parts.length === 2) {
      const mins = parseInt(parts[0], 10);
      const secs = parseInt(parts[1], 10);
      return mins * 60 + secs;
    }
    return parseInt(duration, 10) || 300;
  };

  const formatDuration = (duration: string): string => {
    return duration;
  };

  const getImageUrl = (song: NewSong): string => {
    if (imageErrors[song.id]) {
      return placeholderImage;
    }

    const imageUrl = song.image;
    if (imageUrl && typeof imageUrl === "string" && imageUrl.trim() !== "") {
      if (imageUrl.startsWith("http://") || imageUrl.startsWith("https://")) {
        return imageUrl;
      }
    }

    const encodedArtist = encodeURIComponent(song.artist);
    return `https://ui-avatars.com/api/?name=${encodedArtist}&background=1DB954&color=fff&size=200&bold=true&length=2`;
  };

  const handleImageError = (id: string) => {
    setImageErrors((prev) => ({ ...prev, [id]: true }));
  };

  // Loading state
  if ((albumsLoading || loading) && allSongs.length === 0) {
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

  if (error && allSongs.length === 0) {
    return (
      <LinearGradient
        colors={[Colors.dark.background, Colors.dark.surface]}
        style={styles.centerContainer}
      >
        <Ionicons name="alert-circle-outline" size={48} color="#FF4444" />
        <Text style={styles.errorText}>{error}</Text>
        <TouchableOpacity style={styles.retryButton} onPress={fetchNewSongs}>
          <Text style={styles.retryButtonText}>حاول مرة أخرى</Text>
        </TouchableOpacity>
      </LinearGradient>
    );
  }

  if (!loading && allSongs.length === 0 && !albumsLoading) {
    return (
      <View style={styles.centerContainer}>
        <Ionicons name="musical-notes-outline" size={64} color="#888" />
        <Text style={styles.emptyText}>لا توجد أغاني جديدة</Text>
        <TouchableOpacity style={styles.retryButton} onPress={fetchNewSongs}>
          <Text style={styles.retryButtonText}>تحديث</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const HeaderComponent = () => {
    const isPlaying = currentSong && currentSong.id;
    const currentArtwork = currentPlayingArtwork;

    return (
      <LinearGradient
        colors={["#1DB954", "#121212"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.header}
      >
        <View style={styles.headerContent}>
          {isPlaying && currentArtwork ? (
            <View style={styles.currentSongContainer}>
              <Image
                source={{
                  uri: currentArtwork,
                }}
                style={[styles.currentSongImage]}
                contentFit="cover"
                cachePolicy="memory-disk"
                transition={200}
                onLoadStart={() => setIsLoading(true)}
                onLoadEnd={() => setIsLoading(false)}
                onError={() => {
                  console.log(`❌ Failed to load image for: ${currentArtwork}`);
                  setHasError(true);
                  setIsLoading(false);
                }}
              />

              <LinearGradient
                colors={["transparent", "rgba(0,0,0,0.7)"]}
                style={styles.currentSongGradient}
              />
              <View style={styles.currentSongOverlay}>
                <Ionicons name="play-circle" size={30} color="#1DB954" />
                <Text style={styles.currentSongText}>جاري التشغيل</Text>
              </View>
            </View>
          ) : (
            <View style={styles.headerIcon}>
              <Ionicons name="musical-notes" size={40} color="#fff" />
            </View>
          )}

          {isPlaying && currentSong?.title && (
            <Text style={styles.currentSongTitle} numberOfLines={1}>
              {currentSong.title}
            </Text>
          )}

          <Text style={styles.headerTitle}>جميع الأغاني الجديدة</Text>
          <Text style={styles.headerSubtitle}>
            {allSongs.length} أغنية • أحدث الإصدارات
          </Text>

          <View style={styles.viewToggle}>
            <TouchableOpacity
              style={[
                styles.viewButton,
                viewMode === "list" && styles.viewButtonActive,
              ]}
              onPress={() => setViewMode("list")}
            >
              <Ionicons
                name="list-outline"
                size={20}
                color={viewMode === "list" ? "#121212" : "#fff"}
              />
              <Text
                style={[
                  styles.viewButtonText,
                  viewMode === "list" && styles.viewButtonTextActive,
                ]}
              >
                قائمة
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.viewButton,
                viewMode === "grid" && styles.viewButtonActive,
              ]}
              onPress={() => setViewMode("grid")}
            >
              <Ionicons
                name="grid-outline"
                size={20}
                color={viewMode === "grid" ? "#121212" : "#fff"}
              />
              <Text
                style={[
                  styles.viewButtonText,
                  viewMode === "grid" && styles.viewButtonTextActive,
                ]}
              >
                شبكة
              </Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            style={styles.shuffleButton}
            onPress={handleShuffleAll}
            disabled={isShuffling}
          >
            <Ionicons name="shuffle" size={20} color="#121212" />
            <Text style={styles.shuffleButtonText}>
              {isShuffling ? "جاري التشغيل..." : "تشغيل عشوائي"}
            </Text>
          </TouchableOpacity>
        </View>
      </LinearGradient>
    );
  };

  const renderGridItem = ({
    item,
    index,
  }: {
    item: NewSong;
    index: number;
  }) => (
    <View style={styles.gridCard}>
      <TouchableOpacity
        style={{ flex: 1 }}
        onPress={() => handlePlaySong(item)}
        activeOpacity={0.8}
      >
        <View style={styles.gridImageContainer}>
          <Image
            source={{
              uri: getImageUrl(item),
            }}
            style={[styles.gridImage]}
            contentFit="cover"
            cachePolicy="memory-disk"
            transition={200}
            onLoadStart={() => setIsLoading(true)}
            onLoadEnd={() => setIsLoading(false)}
            onError={() => {
              console.log(`❌ Failed to load image for: ${getImageUrl(item)}`);
              setHasError(true);
              setIsLoading(false);
            }}
          />

          <LinearGradient
            colors={["transparent", "rgba(0,0,0,0.7)"]}
            style={styles.gridGradient}
          />
          <View style={styles.gridPlayOverlay}>
            <Ionicons name="play-circle" size={40} color="#1DB954" />
          </View>
        </View>
        <Text style={styles.gridTitle} numberOfLines={1}>
          {item.title}
        </Text>
        <Text style={styles.gridArtist} numberOfLines={1}>
          {item.artist}
        </Text>
        <Text style={styles.gridDuration}>{formatDuration(item.duration)}</Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={styles.gridMoreButton}
        onPress={() => handleMorePress(item)}
      >
        <Ionicons name="ellipsis-vertical" size={20} color="#fff" />
      </TouchableOpacity>
    </View>
  );

  const renderListItem = ({
    item,
    index,
  }: {
    item: NewSong;
    index: number;
  }) => (
    <View style={styles.listItem}>
      <TouchableOpacity
        style={{ flex: 1, flexDirection: "row", alignItems: "center" }}
        onPress={() => handlePlaySong(item)}
        activeOpacity={0.7}
      >
        <View style={styles.songNumberContainer}>
          <Text style={styles.songNumber}>{index + 1}</Text>
        </View>

        <Image
          source={{ uri: getImageUrl(item) }}
          style={styles.thumbnail}
          onError={() => handleImageError(item.id)}
        />

        <View style={styles.songInfo}>
          <Text style={styles.songTitle} numberOfLines={1}>
            {item.title}
          </Text>
          <Text style={styles.songArtist} numberOfLines={1}>
            {item.artist}
          </Text>
        </View>

        <View style={styles.songActions}>
          <Text style={styles.duration}>{formatDuration(item.duration)}</Text>
          <TouchableOpacity
            style={styles.playButton}
            onPress={() => handlePlaySong(item)}
          >
            <Ionicons name="play-circle" size={28} color="#1DB954" />
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
      <TouchableOpacity
        style={styles.listMoreButton}
        onPress={() => handleMorePress(item)}
      >
        <Ionicons name="ellipsis-vertical" size={20} color="#fff" />
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={styles.container}>
      <FlatList
        data={allSongs}
        keyExtractor={(item, index) => `${item.id}-${index}`}
        renderItem={viewMode === "grid" ? renderGridItem : renderListItem}
        ListHeaderComponent={HeaderComponent}
        numColumns={viewMode === "grid" ? NUM_COLUMNS : 1}
        columnWrapperStyle={
          viewMode === "grid" ? styles.columnWrapper : undefined
        }
        key={viewMode}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor="#1DB954"
          />
        }
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
      />

      <SongOptionsPopup
        visible={popupVisible}
        onClose={handlePopupClose}
        song={selectedSong}
        isFavorite={selectedSong ? localFavorites.has(selectedSong.id) : false}
        onToggleFavorite={handlePopupToggleFavorite}
        onDownload={handlePopupDownload}
        isDownloaded={false}
        showAdForDownload={true}
        onWatchAdForDownload={handleWatchAdForDownload}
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
    backgroundColor: "#121212",
    marginBottom: spacing.xxl,
  },
  listContent: {
    paddingBottom: spacing.xxl + 50,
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
  errorText: {
    fontSize: fontSize.md,
    color: "#FF4444",
    textAlign: "center",
  },
  emptyText: {
    fontSize: fontSize.md,
    color: "#888",
    textAlign: "center",
  },
  retryButton: {
    backgroundColor: "#1DB954",
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: 25,
    marginTop: spacing.md,
  },
  retryButtonText: {
    color: "#121212",
    fontSize: fontSize.md,
    fontWeight: "bold",
  },
  header: {
    marginBottom: spacing.lg,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
    paddingTop: spacing.xl,
    paddingBottom: spacing.lg,
  },
  headerContent: {
    alignItems: "center",
    paddingHorizontal: spacing.lg,
  },
  headerIcon: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: "rgba(255,255,255,0.15)",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.3)",
  },
  currentSongContainer: {
    position: "relative",
    marginBottom: spacing.sm,
  },
  currentSongImage: {
    width: 100,
    height: 100,
    borderRadius: 16,
    backgroundColor: "#333",
  },
  currentSongGradient: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderRadius: 16,
  },
  currentSongOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0,0,0,0.4)",
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
  },
  currentSongText: {
    fontSize: 11,
    color: "#1DB954",
    marginTop: 4,
  },
  currentSongTitle: {
    fontSize: fontSize.sm,
    color: "#1DB954",
    textAlign: "center",
    marginBottom: spacing.xs,
    paddingHorizontal: spacing.md,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#fff",
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: fontSize.sm,
    color: "rgba(255,255,255,0.7)",
    marginBottom: spacing.md,
  },
  viewToggle: {
    flexDirection: "row",
    backgroundColor: "rgba(255,255,255,0.1)",
    borderRadius: 25,
    padding: 4,
    marginBottom: spacing.md,
  },
  viewButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: 20,
    gap: spacing.xs,
  },
  viewButtonActive: {
    backgroundColor: "#1DB954",
  },
  viewButtonText: {
    fontSize: fontSize.sm,
    color: "#fff",
  },
  viewButtonTextActive: {
    color: "#121212",
    fontWeight: "bold",
  },
  shuffleButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#1DB954",
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: 30,
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  shuffleButtonText: {
    fontSize: fontSize.md,
    fontWeight: "bold",
    color: "#121212",
  },
  columnWrapper: {
    justifyContent: "space-between",
    paddingHorizontal: spacing.md,
    gap: spacing.md,
  },
  gridCard: {
    width: CARD_WIDTH,
    backgroundColor: "#282828",
    borderRadius: 12,
    marginBottom: spacing.md,
    overflow: "hidden",
    position: "relative",
  },
  gridImageContainer: {
    position: "relative",
    width: "100%",
    height: CARD_WIDTH,
  },
  gridImage: {
    width: "100%",
    height: "100%",
  },
  gridGradient: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: 60,
  },
  gridPlayOverlay: {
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
  gridTitle: {
    fontSize: fontSize.sm,
    fontWeight: "600",
    color: "#fff",
    marginTop: spacing.sm,
    marginHorizontal: spacing.sm,
  },
  gridArtist: {
    fontSize: fontSize.xs,
    color: "rgba(255,255,255,0.6)",
    marginHorizontal: spacing.sm,
    marginTop: 2,
  },
  gridDuration: {
    fontSize: fontSize.xs,
    color: "#888",
    marginHorizontal: spacing.sm,
    marginBottom: spacing.sm,
    marginTop: 2,
  },
  gridMoreButton: {
    position: "absolute",
    top: 8,
    right: 8,
    backgroundColor: "rgba(0,0,0,0.5)",
    borderRadius: 15,
    padding: 4,
    zIndex: 2,
  },
  listItem: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#282828",
    marginHorizontal: spacing.md,
    marginVertical: spacing.xs,
    padding: spacing.sm,
    borderRadius: 12,
  },
  listMoreButton: {
    marginLeft: 8,
    padding: 4,
  },
  songNumberContainer: {
    width: 40,
    alignItems: "center",
  },
  songNumber: {
    fontSize: fontSize.md,
    fontWeight: "bold",
    color: "#1DB954",
  },
  thumbnail: {
    width: 50,
    height: 50,
    borderRadius: 8,
    marginRight: spacing.md,
    backgroundColor: "#333",
  },
  songInfo: {
    flex: 1,
  },
  songTitle: {
    fontSize: fontSize.md,
    fontWeight: "600",
    color: "#fff",
    marginBottom: 2,
  },
  songArtist: {
    fontSize: fontSize.xs,
    color: "rgba(255,255,255,0.6)",
  },
  songActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
  },
  duration: {
    fontSize: fontSize.xs,
    color: "#888",
  },
  playButton: {
    padding: 4,
  },
});

export default AllNewSongsScreen;
