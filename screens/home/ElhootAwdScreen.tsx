// screens/ElhootAwdScreen.tsx
import { MaterialIcons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Animated,
  Dimensions,
  FlatList,
  I18nManager,
  Share,
  StyleSheet,
  Text,
  ToastAndroid,
  TouchableOpacity,
  View,
} from "react-native";
// Share app link function
import SongOptionsPopup from "@/src/components/SongOptionsPopup";
import * as Haptics from "expo-haptics";
import { SafeAreaView } from "react-native-safe-area-context";
import Colors from "../../constants/Colors";
import { useAlbums } from "../../context/AlbumContext"; // ✅ NOUVEL IMPORT
import { useAudio } from "../../context/AudioContext";
import { Song, useFavorites } from "../../hooks/useFavorites";
import { admobService } from "../../services/AdMobService";
import { fontSize, spacing } from "../../utils/responsive";
import AppBanner from "../ads/AppBanner";

const { width, height } = Dimensions.get("window");
const HEADER_HEIGHT = height * 0.45;
const COVER_SIZE = width * 0.9;

const ElhootAwdScreen: React.FC = () => {
  const { playSong, currentSong, downloadSong } = useAudio();
  const { albums, loading: albumsLoading } = useAlbums(); // ✅ Utiliser le contexte

  const [selectedTrack, setSelectedTrack] = useState<any>(null);
  const [popupVisible, setPopupVisible] = useState(false);
  const [showDescription, setShowDescription] = useState(false);
  const scrollY = useRef(new Animated.Value(0)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const { toggleFavorite, favorites } = useFavorites();
  const [localFavorites, setLocalFavorites] = useState<Set<string>>(new Set());

  const handleWatchAdForDownload = async (): Promise<boolean> => {
    return await admobService.handleDownloadWithRewardedAd();
  };

  const [, setHasError] = useState(false);
  const [, setIsLoading] = useState(true);

  // Sync localFavorites with global favorites on mount/focus
  useEffect(() => {
    if (favorites && Array.isArray(favorites)) {
      setLocalFavorites(new Set(favorites.map((song) => song.id)));
    }
  }, [favorites]);

  // State for album data
  const [album, setAlbum] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fade in animation on mount
  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 500,
      useNativeDriver: true,
    }).start();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ✅ Fonction modifiée - extrait les albums Elhoot Awd des albums du contexte
  const extractElhootAwdAlbums = useCallback((albumsData: any[]): any[] => {
    const elhootAwdAlbums: any[] = [];

    // Parcourir tous les albums
    albumsData.forEach((albumItem: any) => {
      // Vérifier si cet album a la source "elhootawd"
      if (albumItem.source === "elhootawd") {
        // Cet album est un album d'Elhoot Awd
        if (
          albumItem.artist &&
          albumItem.tracks &&
          albumItem.tracks.length > 0
        ) {
          elhootAwdAlbums.push({
            id: albumItem.id,
            artist: albumItem.artist,
            backgroundColor: albumItem.backgroundColor || Colors.dark.accent,
            image: albumItem.image || "",
            released: albumItem.released || "",
            type: albumItem.type || "elhootawd",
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

    console.log(
      `📊 Found ${elhootAwdAlbums.length} Elhoot Awd albums from context`,
    );
    return elhootAwdAlbums;
  }, []);

  // ✅ Fonction modifiée - plus d'appel Firebase
  const fetchelhootAwd = useCallback(() => {
    try {
      setLoading(true);
      setError(null);
      console.log("🔍 Fetching Elhoot Awd from AlbumContext...");

      // ✅ Utiliser les albums du contexte
      if (!albums || albums.length === 0) {
        console.log("❌ No albums data available");
        setError("لا توجد بيانات");
        setAlbum(null);
        setLoading(false);
        return;
      }

      // Extraire les albums Elhoot Awd
      const elhootAwdAlbums = extractElhootAwdAlbums(albums);
      console.log(`✅ Found ${elhootAwdAlbums.length} Elhoot Awd albums`);

      if (elhootAwdAlbums.length === 0) {
        setError("لا يوجد فنانين من الهوت عوض");
        setAlbum(null);
        setLoading(false);
        return;
      }

      // Filtrer les albums valides
      const validAlbums = elhootAwdAlbums.filter(
        (albumItem) =>
          albumItem.artist &&
          albumItem.artist.trim() !== "" &&
          albumItem.tracks &&
          albumItem.tracks.length > 0,
      );

      console.log(`✅ ${validAlbums.length} valid albums with content`);

      if (validAlbums.length === 0) {
        setError("لا توجد بيانات كاملة لفنانين الهوت عوض");
        setAlbum(null);
        setLoading(false);
        return;
      }

      // Mélanger les albums
      const shuffled = [...validAlbums];
      for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
      }

      // Si un seul album, l'afficher, sinon prendre le premier mélangé
      if (validAlbums.length === 1) {
        setAlbum(validAlbums[0]);
      } else if (validAlbums.length > 1) {
        setAlbum(shuffled[0]);
      } else {
        setAlbum(null);
      }
    } catch (err: any) {
      console.error("❌ Error fetching Elhoot Awd albums:", err);
      setError(err.message || "فشل تحميل البيانات");
      setAlbum(null);
    } finally {
      setLoading(false);
    }
  }, [albums, extractElhootAwdAlbums]);

  // ✅ Charger quand les albums sont prêts
  useEffect(() => {
    if (!albumsLoading && albums.length > 0) {
      fetchelhootAwd();
    }
  }, [albumsLoading, albums.length, fetchelhootAwd]);

  const handleShare = async () => {
    try {
      await Share.share({
        message:
          "اكتشف تطبيق SudanTunes واستمع لأفضل الأغاني السودانية! حمله الآن: https://play.google.com/store/apps/details?id=io.sudantunes.starter",
        url: "https://play.google.com/store/apps/details?id=io.sudantunes.starter",
        title: "SudanTunes App",
      });
    } catch (error) {
      console.error("Error sharing the app:", error);
      // Optionally handle error
    }
  };

  // Prepare album data with full tracks
  const albumData = album
    ? {
        id: album.id,
        artist: album.artist,
        backgroundColor: album.backgroundColor,
        image: album.image,
        released: album.released,
        title: album.title,
        description: album.description,
        tracks: (album.tracks || []).map((track: any) => ({
          id: track.id,
          title: track.title,
          artist: album.artist,
          album: album.title,
          coverArt: album.image,
          duration:
            typeof track.duration === "string"
              ? parseDuration(track.duration)
              : track.duration,
          year: album.released,
          artwork: album.image,
          path: track.path,
          poet: track.poet,
          composition: track.composition,
          lyrics: track.lyrics,
          albumId: album.id,
        })),
      }
    : null;

  // Loading state - attendre que les albums du contexte soient chargés
  if ((albumsLoading || loading) && !album) {
    return (
      <View
        style={[
          styles.container,
          { justifyContent: "center", alignItems: "center" },
        ]}
      >
        <Text style={{ color: Colors.dark.text, fontSize: 18 }}>
          جاري تحميل بيانات الألبوم...
        </Text>
      </View>
    );
  }

  if (error && !album) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <Text
          style={{ color: Colors.dark.error, fontSize: 18, marginBottom: 16 }}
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
          onPress={fetchelhootAwd}
        >
          <Text style={{ color: Colors.dark.text }}>إعادة المحاولة</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (!albumData) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <Text>No album data found.</Text>
      </View>
    );
  }

  function formatSeconds(seconds: number) {
    const min = Math.floor(seconds / 60);
    const sec = seconds % 60;
    return `${min}:${sec.toString().padStart(2, "0")}`;
  }

  function parseDuration(duration: string | number): number {
    if (typeof duration === "number") return duration;
    if (!duration) return 0;

    // Ensure it's a string
    const value = String(duration).trim();

    // ONLY accept mm:ss format
    if (value.includes(":")) {
      const [min, sec] = value.split(":");

      const m = Number(min);
      const s = Number(sec);

      if (!isNaN(m) && !isNaN(s)) {
        return m * 60 + s;
      }
    }

    // 🚨 Reject invalid formats instead of trusting them
    console.warn("Bad duration format:", duration);
    return 0;
  }

  // Header animations
  const headerOpacity = scrollY.interpolate({
    inputRange: [0, HEADER_HEIGHT * 0.5, HEADER_HEIGHT],
    outputRange: [1, 0.5, 0],
    extrapolate: "clamp",
  });

  const coverScale = scrollY.interpolate({
    inputRange: [0, HEADER_HEIGHT * 0.6],
    outputRange: [1, 0.7],
    extrapolate: "clamp",
  });

  const coverTranslateY = scrollY.interpolate({
    inputRange: [0, HEADER_HEIGHT * 0.6],
    outputRange: [0, -20],
    extrapolate: "clamp",
  });

  const headerTitleOpacity = scrollY.interpolate({
    inputRange: [HEADER_HEIGHT * 0.7, HEADER_HEIGHT],
    outputRange: [0, 1],
    extrapolate: "clamp",
  });

  const handlePlayTrack = async (track: any, index: number) => {
    // Create full track object with album info
    const fullTrack = {
      id: track.id,
      title: track.title,
      artist: albumData.artist,
      album: albumData.title,
      artwork: albumData.image,
      path: track.path,
      poet: track.poet,
      composition: track.composition,
      duration: track.durationSeconds || parseDuration(track.duration),
      albumId: albumData.id,
      lyrics: track.lyrics,
      backgroundColor: albumData.backgroundColor,
    };

    // Play the song with the full album as playlist
    await playSong(fullTrack, albumData.id, albumData.tracks);
    setSelectedTrack(fullTrack);
  };

  const handleDownload = async (track: any) => {
    const fullTrack = {
      id: track.id,
      title: track.title,
      artist: albumData.artist,
      album: albumData.title,
      artwork: albumData.image,
      path: track.path,
      backgroundColor: albumData.backgroundColor,
    };
    await downloadSong(fullTrack);
  };

  // Create song object
  const createSongObject = (track: any, index: number): Song => ({
    id: track.id || `${album?.id}-${index}`,
    title: track.title || (I18nManager.isRTL ? "بدون عنوان" : "Untitled"),
    artist:
      track.artist ||
      album?.artist ||
      track.poet ||
      (I18nManager.isRTL ? "غير معروف" : "Unknown"),
    album: album?.title || (I18nManager.isRTL ? "بدون ألبوم" : "Unknown Album"),
    duration: typeof track.duration === "number" ? track.duration : 300,
    url: track.path || track.url || null,
    path: track.path || track.url || null,
    artwork: album?.image,
    poet: track.poet || null,
    composition: track.composition || null,
    isLiked: false,
    isDownloaded: false,
    backgroundColor: albumData.backgroundColor,
  });

  // Add single song to favorites
  const handleAddToFavorites = (track: any, index: number) => {
    const song = createSongObject(track, index);
    const songId = song.id;
    const currentlyFavorited = localFavorites.has(songId);

    toggleFavorite(song);

    // No need to update localFavorites here, will sync from global favorites

    if (ToastAndroid) {
      if (currentlyFavorited) {
        ToastAndroid.show("تمت إزالة الأغنية من المفضلة", ToastAndroid.SHORT);
      } else {
        ToastAndroid.show("تمت إضافة الأغنية إلى المفضلة", ToastAndroid.SHORT);
      }
    }
  };

  const renderTrackItem = ({ item, index }: { item: any; index: number }) => {
    const isCurrentlyPlaying = currentSong?.id === item.id;
    const songId = item.id || `${album?.id}-${index}`;
    const isFav = localFavorites.has(songId);

    return (
      <TouchableOpacity
        style={styles.trackItem}
        onPress={async () => {
          await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          handlePlayTrack(item, index);
        }}
        activeOpacity={0.7}
      >
        <View style={styles.trackNumber}>
          <Text style={styles.trackNumberText}>
            {isCurrentlyPlaying ? (
              <Animated.View
                style={[styles.playingIndicator, { opacity: fadeAnim }]}
              >
                <MaterialIcons
                  name="equalizer"
                  size={18}
                  color={Colors.dark.tint}
                />
              </Animated.View>
            ) : (
              (index + 1).toString().padStart(2, "0")
            )}
          </Text>
        </View>

        <View style={styles.trackInfo}>
          <Text
            style={[
              styles.trackTitle,
              isCurrentlyPlaying && styles.activeTrack,
            ]}
          >
            {item.title}
          </Text>
          <View style={styles.trackMeta}>
            {item.poet && (
              <Text style={styles.trackMetaText}>شاعر: {item.poet}</Text>
            )}
            {item.composition && (
              <Text style={styles.trackMetaText}>
                {" "}
                | ألحان: {item.composition}
              </Text>
            )}
          </View>
        </View>

        <View style={styles.trackActions}>
          <Text style={styles.trackDuration}>
            {typeof item.duration === "number"
              ? formatSeconds(item.duration)
              : item.duration}
          </Text>

          <TouchableOpacity
            onPress={async () => {
              await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              handleAddToFavorites(item, index);
            }}
            style={styles.actionButton}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <MaterialIcons
              name={isFav ? "favorite" : "favorite-border"}
              size={20}
              color={isFav ? Colors.dark.error : Colors.dark.icon}
            />
          </TouchableOpacity>

          <TouchableOpacity
            onPress={async () => {
              await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              setSelectedTrack(item);
              setPopupVisible(true);
            }}
            style={styles.actionButton}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <MaterialIcons
              name="more-vert"
              size={20}
              color={Colors.dark.textSecondary}
            />
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    );
  };

  // SongOptionsPopup handlers
  const handlePopupClose = () => {
    setPopupVisible(false);
    setSelectedTrack(null);
  };
  const handlePopupDownload = async () => {
    if (!selectedTrack) return;
    await handleDownload(selectedTrack);
  };
  const handlePopupToggleFavorite = async () => {
    if (!selectedTrack) return;
    const index = albumData.tracks.findIndex(
      (t: any) => t.id === selectedTrack.id,
    );
    if (index !== -1) handleAddToFavorites(selectedTrack, index);
  };

  const renderHeader = () => (
    <Animated.View style={[styles.header, { opacity: headerOpacity }]}>
      <LinearGradient
        colors={[
          albumData.backgroundColor || Colors.dark.background,
          "transparent",
        ]}
        style={StyleSheet.absoluteFill}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 0.7 }}
      />

      <SafeAreaView style={styles.headerTop}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={async () => {
            await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            router.back();
          }}
        >
          <MaterialIcons name="arrow-back" size={24} color={Colors.dark.text} />
        </TouchableOpacity>

        <Animated.Text
          style={[styles.headerTitle, { opacity: headerTitleOpacity }]}
        >
          {albumData.title}
        </Animated.Text>

        <TouchableOpacity
          style={styles.shareButton}
          onPress={async () => {
            await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            handleShare();
          }}
        >
          <MaterialIcons name="share" size={24} color={Colors.dark.text} />
        </TouchableOpacity>
      </SafeAreaView>

      <Animated.View
        style={[
          styles.coverContainer,
          {
            transform: [{ scale: coverScale }, { translateY: coverTranslateY }],
          },
        ]}
      >
        <Image
          source={{ uri: albumData.image }}
          style={styles.coverImage}
          contentFit="cover"
          cachePolicy="memory-disk"
          transition={200}
          onLoadStart={() => setIsLoading(true)}
          onLoadEnd={() => setIsLoading(false)}
          onError={() => {
            console.log(`❌ Failed to load image for: ${albumData.title}`);
            setHasError(true);
            setIsLoading(false);
          }}
        />
      </Animated.View>

      <View style={styles.albumInfo}>
        <Text style={styles.albumTitle}>{albumData.title}</Text>
        <Text style={styles.albumArtist}>{albumData.artist}</Text>
        <View style={styles.albumMeta}>
          <Text style={styles.albumYear}>{albumData.released}</Text>
          <Text style={styles.albumTracksCount}>
            {" "}
            • {albumData.tracks.length} أغنية
          </Text>
        </View>
      </View>
    </Animated.View>
  );

  const renderDescription = () => (
    <View style={styles.descriptionSection}>
      <TouchableOpacity
        style={styles.descriptionHeader}
        onPress={async () => {
          await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          setShowDescription(!showDescription);
        }}
      >
        <Text style={styles.descriptionTitle}> نبذة عن الفنان</Text>
        <MaterialIcons
          name={showDescription ? "keyboard-arrow-up" : "keyboard-arrow-down"}
          size={24}
          color={Colors.dark.textSecondary}
        />
      </TouchableOpacity>

      {showDescription && (
        <Animated.Text style={styles.descriptionText}>
          {albumData.description}
        </Animated.Text>
      )}
    </View>
  );

  const renderStats = () => {
    const totalDuration = albumData.tracks.reduce(
      (total: number, track: any) => {
        return total + parseDuration(track.duration);
      },
      0,
    );

    const totalHours = Math.floor(totalDuration / 3600);
    const totalMinutes = Math.floor((totalDuration % 3600) / 60);
    const totalSeconds = totalDuration % 60;

    const formattedDuration =
      totalHours > 0
        ? `${totalHours}:${totalMinutes
            .toString()
            .padStart(2, "0")}:${totalSeconds.toString().padStart(2, "0")}`
        : `${totalMinutes}:${totalSeconds.toString().padStart(2, "0")}`;

    return (
      <View style={styles.statsSection}>
        <View style={styles.statItem}>
          <Text style={styles.statNumber}>{albumData.tracks.length}</Text>
          <Text style={styles.statLabel}>أغاني</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statItem}>
          <Text style={styles.statNumber}>{formattedDuration}</Text>
          <Text style={styles.statLabel}>المدة الكلية</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statItem}>
          <Text style={styles.statNumber}>{albumData.released}</Text>
          <Text style={styles.statLabel}>الإصدار</Text>
        </View>
      </View>
    );
  };

  const renderPlayAllButton = () => (
    <View style={styles.actionButtonsContainer}>
      <TouchableOpacity
        style={styles.playAllButton}
        onPress={async () => {
          await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          handlePlayTrack(albumData.tracks[0], 0);
        }}
        activeOpacity={0.7}
      >
        <LinearGradient
          colors={[Colors.dark.tint, Colors.dark.accentLight]}
          style={styles.actionGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
        >
          <MaterialIcons
            name="play-arrow"
            size={20}
            color={Colors.dark.background}
          />
          <Text style={styles.actionText}>تشغيل الكل</Text>
        </LinearGradient>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.shuffleButton}
        onPress={async () => {
          await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          handleShufflePlay();
        }}
        activeOpacity={0.7}
      >
        <LinearGradient
          colors={[Colors.dark.surface, Colors.dark.cardBackground]}
          style={styles.actionGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
        >
          <MaterialIcons name="shuffle" size={20} color={Colors.dark.tint} />
          <Text style={[styles.actionText, { color: Colors.dark.tint }]}>
            عشوائي
          </Text>
        </LinearGradient>
      </TouchableOpacity>
    </View>
  );

  const handleShufflePlay = async () => {
    const shuffledTracks = [...albumData.tracks];
    for (let i = shuffledTracks.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffledTracks[i], shuffledTracks[j]] = [
        shuffledTracks[j],
        shuffledTracks[i],
      ];
    }

    const firstTrack = shuffledTracks[0];
    // Use only Song fields for the player, but pass the full object for playback context
    const fullTrack = {
      id: firstTrack.id,
      title: firstTrack.title,
      artist: firstTrack.artist,
      album: firstTrack.album,
      coverArt: firstTrack.coverArt,
      duration: firstTrack.duration,
      year: firstTrack.year,
      // Pass extra fields if needed by your player, otherwise remove
      artwork: firstTrack.artwork,
      path: (firstTrack as any).path,
      poet: (firstTrack as any).poet,
      composition: (firstTrack as any).composition,
      lyrics: (firstTrack as any).lyrics,
      albumId: (firstTrack as any).albumId,
      backgroundColor: albumData.backgroundColor,
    };

    await playSong(fullTrack, albumData.id, shuffledTracks);
    setSelectedTrack(fullTrack);
  };

  return (
    <View style={styles.container}>
      <Animated.ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { y: scrollY } } }],
          { useNativeDriver: true },
        )}
        scrollEventThrottle={16}
      >
        {/* Spacer for header */}
        <View style={{ height: HEADER_HEIGHT }} />

        {/* Album Info Section */}
        <View style={styles.content}>
          {renderStats()}
          {renderDescription()}
          {renderPlayAllButton()}

          {/* Tracks List Header */}
          <View style={styles.tracksHeader}>
            <Text style={styles.tracksHeaderTitle}>قائمة الأغاني</Text>
            <Text style={styles.tracksHeaderCount}>
              {albumData.tracks.length} أغنية
            </Text>
          </View>

          {/* Tracks List */}
          <FlatList
            data={albumData.tracks}
            renderItem={renderTrackItem}
            keyExtractor={(item, index) => item.id || `track-${index}`}
            scrollEnabled={false}
            contentContainerStyle={styles.tracksList}
          />
        </View>

        {/* Bottom padding for mini player */}
        <View style={{ height: 80 }} />
      </Animated.ScrollView>

      {/* Fixed Header */}
      {renderHeader()}

      {/* Song Options Popup */}
      <SongOptionsPopup
        visible={popupVisible}
        onClose={handlePopupClose}
        song={selectedTrack}
        isFavorite={
          selectedTrack ? localFavorites.has(selectedTrack.id) : false
        }
        onToggleFavorite={handlePopupToggleFavorite}
        onDownload={handlePopupDownload}
        isDownloaded={false}
        showAdForDownload={true}
        onWatchAdForDownload={handleWatchAdForDownload}
      />
      <View style={{ alignItems: "center", marginVertical: 10 }}>
        <AppBanner />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.dark.background,
    paddingBottom: 40,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  header: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: HEADER_HEIGHT,
    zIndex: 10,
    paddingTop: spacing.sm,
  },
  headerTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: spacing.lg,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.3)",
  },
  shareButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.3)",
  },
  headerTitle: {
    color: Colors.dark.text,
    fontSize: fontSize.md,
    fontFamily: "Cairo-SemiBold",
    textAlign: "center",
  },
  coverContainer: {
    alignItems: "center",
    marginTop: -40,
  },
  coverImage: {
    width: COVER_SIZE,
    height: COVER_SIZE,
    borderRadius: 16,
    backgroundColor: Colors.dark.surface,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 10,
  },
  albumInfo: {
    position: "absolute",
    bottom: spacing.lg,
    left: spacing.lg,
    right: spacing.lg,
  },
  albumTitle: {
    color: Colors.dark.text,
    fontSize: fontSize.xxl,
    fontFamily: "Cairo-Bold",
    marginBottom: spacing.xs,
  },
  albumArtist: {
    color: Colors.dark.textSecondary,
    fontSize: fontSize.md,
    fontFamily: "Cairo-Regular",
    marginBottom: spacing.xs,
  },
  albumMeta: {
    flexDirection: "row",
    alignItems: "center",
  },
  albumYear: {
    color: Colors.dark.textSecondary,
    fontSize: fontSize.sm,
    fontFamily: "Cairo-Regular",
  },
  albumTracksCount: {
    color: Colors.dark.textSecondary,
    fontSize: fontSize.sm,
    fontFamily: "Cairo-Regular",
  },
  content: {
    paddingHorizontal: spacing.lg,
  },
  statsSection: {
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    backgroundColor: Colors.dark.surface,
    borderRadius: 16,
    padding: spacing.lg,
    marginBottom: spacing.lg,
    marginTop: 60,
  },
  statItem: {
    alignItems: "center",
    flex: 1,
  },
  statNumber: {
    color: Colors.dark.text,
    fontSize: fontSize.xl,
    fontFamily: "Cairo-Bold",
    marginBottom: spacing.xs,
  },
  statLabel: {
    color: Colors.dark.textSecondary,
    fontSize: fontSize.xs,
    fontFamily: "Cairo-Regular",
  },
  statDivider: {
    width: 1,
    height: 40,
    backgroundColor: Colors.dark.border,
  },
  descriptionSection: {
    backgroundColor: Colors.dark.surface,
    borderRadius: 16,
    padding: spacing.md,
    marginBottom: spacing.lg,
  },
  descriptionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  descriptionTitle: {
    color: Colors.dark.text,
    fontSize: fontSize.lg,
    fontFamily: "Cairo-SemiBold",
  },
  descriptionText: {
    color: Colors.dark.textSecondary,
    fontSize: fontSize.sm,
    fontFamily: "Cairo-Regular",
    lineHeight: spacing.xl,
    marginTop: spacing.md,
    textAlign: "justify",
  },
  actionButtonsContainer: {
    flexDirection: "row",
    gap: spacing.md,
    marginBottom: spacing.xl,
  },
  playAllButton: {
    flex: 1,
    borderRadius: 12,
    overflow: "hidden",
  },
  shuffleButton: {
    flex: 1,
    borderRadius: 12,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: Colors.dark.tint,
  },
  actionGradient: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: spacing.md,
    gap: spacing.sm,
  },
  actionText: {
    color: Colors.dark.background,
    fontSize: fontSize.md,
    fontFamily: "Cairo-SemiBold",
  },
  playAllGradient: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: spacing.md,
    gap: spacing.sm,
  },
  playAllText: {
    color: Colors.dark.text,
    fontSize: fontSize.md,
    fontFamily: "Cairo-SemiBold",
  },
  tracksHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "baseline",
    marginBottom: spacing.md,
  },
  tracksHeaderTitle: {
    color: Colors.dark.text,
    fontSize: fontSize.lg,
    fontFamily: "Cairo-SemiBold",
  },
  tracksHeaderCount: {
    color: Colors.dark.textSecondary,
    fontSize: fontSize.sm,
    fontFamily: "Cairo-Regular",
  },
  tracksList: {
    gap: spacing.sm,
  },
  trackItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: spacing.md,
    borderBottomWidth: 0.5,
    borderBottomColor: Colors.dark.border,
  },
  trackNumber: {
    width: 40,
    alignItems: "center",
  },
  trackNumberText: {
    color: Colors.dark.textSecondary,
    fontSize: fontSize.md,
    fontFamily: "Cairo-Regular",
  },
  playingIndicator: {
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
  },
  trackInfo: {
    flex: 1,
    marginLeft: spacing.md,
  },
  trackTitle: {
    color: Colors.dark.text,
    fontSize: fontSize.md,
    fontFamily: "Cairo-Regular",
    marginBottom: spacing.xs,
  },
  activeTrack: {
    color: Colors.dark.tint,
    fontFamily: "Cairo-SemiBold",
  },
  trackMeta: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
  },
  trackMetaText: {
    color: Colors.dark.textTertiary || Colors.dark.textSecondary,
    fontSize: fontSize.xs,
    fontFamily: "Cairo-Regular",
  },
  trackActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
  },
  trackDuration: {
    color: Colors.dark.textSecondary,
    fontSize: fontSize.sm,
    fontFamily: "Cairo-Regular",
  },
  actionButton: {
    padding: spacing.xs,
  },
  miniPlayer: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    margin: spacing.md,
    borderRadius: 12,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 10,
  },
  miniPlayerGradient: {
    flexDirection: "row",
    alignItems: "center",
    padding: spacing.sm,
    gap: spacing.md,
  },
  miniPlayerImage: {
    width: 48,
    height: 48,
    borderRadius: 8,
  },
  miniPlayerInfo: {
    flex: 1,
  },
  miniPlayerTitle: {
    color: Colors.dark.text,
    fontSize: fontSize.sm,
    fontFamily: "Cairo-SemiBold",
  },
  miniPlayerArtist: {
    color: Colors.dark.textSecondary,
    fontSize: fontSize.xs,
    fontFamily: "Cairo-Regular",
  },
  miniPlayerPlayButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.dark.tint,
    justifyContent: "center",
    alignItems: "center",
  },
});

export default ElhootAwdScreen;
