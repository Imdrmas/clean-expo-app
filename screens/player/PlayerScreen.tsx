// screens/PlayerScreen.tsx
import { MaterialIcons } from "@expo/vector-icons";
import { BlurView } from "expo-blur";
import * as Haptics from "expo-haptics";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  ActivityIndicator,
  Animated,
  Dimensions,
  FlatList,
  ScrollView,
  Share,
  StatusBar,
  StyleSheet,
  Text,
  ToastAndroid,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import SongOptionsPopup from "../../components/SongOptionsPopup";
import Colors from "../../constants/Colors";
import { useAudio } from "../../context/AudioContext";
import { admobService } from "../../services/AdMobService";
import { fontSize, getStatusBarHeight, spacing } from "../../utils/responsive";
import AppBanner from "../ads/AppBanner";
import BannerAd7 from "../ads/BannerAd7";
import BannerAd8 from "../ads/BannerAd8";
import RandomItemsScreen from "../RandomItemsScreen";
import RandomItemsScreen2 from "../RandomItemsScreen2";
import RandomItemsScreen3 from "../RandomItemsScreen3";

const { width, height } = Dimensions.get("window");

// Spotify-like constants
const COVER_SIZE = width * 0.9;

const HEADER_MAX_HEIGHT = height * 0.5;
const HEADER_MIN_HEIGHT = getStatusBarHeight() + spacing.xl * 2;
const HEADER_SCROLL_DISTANCE = HEADER_MAX_HEIGHT - HEADER_MIN_HEIGHT;

interface PlayerScreenProps {
  route?: {
    params?: {
      album?: any;
      albumId?: string;
      song?: any;
    };
  };
  navigation?: any;
}

const PlayerScreen: React.FC<PlayerScreenProps> = ({ route, navigation }) => {
  // Get audio context
  const {
    currentSong,
    isPlaying,
    playbackPosition,
    duration,
    togglePlayPause,
    skipToNext,
    skipToPrevious,
    seekTo,
    shuffle,
    setShuffle,
    repeatMode,
    setRepeatMode,
    toggleLikeSong,
    likedSongs,
    downloadSong,
    isLoading: audioLoading,
    albums,
    playSong,
  } = useAudio();

  // Get album from navigation params
  const navigationAlbum = route?.params?.album;
  const [currentAlbum, setCurrentAlbum] = useState<any>(
    navigationAlbum || null,
  );

  // UI State
  const [popupVisible, setPopupVisible] = useState(false);
  const [selectedSong, setSelectedSong] = useState<any>(null);
  const [isShuffle, setIsShuffle] = useState(shuffle);
  const [isFavorite, setIsFavorite] = useState(false);
  const [isDownloaded] = useState(false);
  const [progress, setProgress] = useState(0);
  const [currentTime, setCurrentTime] = useState("0:00");
  const [totalTime, setTotalTime] = useState("0:00");
  const [showLyrics, setShowLyrics] = useState(false);

  // Animation Values
  const scrollY = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const rotateValue = useRef(new Animated.Value(0)).current;
  const lyricsSlideAnim = useRef(new Animated.Value(height)).current;

  const handleWatchAdForDownload = async (): Promise<boolean> => {
    return await admobService.handleDownloadWithRewardedAd();
  };
  const [, setHasError] = useState(false);
  const [, setIsLoading] = useState(true);

  // ✅ CORRIGÉ : Albums are already flattened in AlbumContext (with source property)
  useEffect(() => {
    if (!currentSong || !albums || albums.length === 0) {
      setCurrentAlbum(null);
      return;
    }

    let foundAlbum = null;

    // First priority: use stored albumId
    if (currentSong.albumId) {
      foundAlbum = albums.find((album) => album.id === currentSong.albumId);
      if (foundAlbum) {
        console.log(`✅ Found album by ID: ${foundAlbum.title}`);
      }
    }

    // Second: try to find by track ID
    if (!foundAlbum) {
      foundAlbum = albums.find((album) =>
        album.tracks?.some((track: any) => track.id === currentSong.id),
      );
      if (foundAlbum) {
        console.log(`✅ Found album by track ID: ${foundAlbum.title}`);
      }
    }

    // Third: try by title and artist
    if (!foundAlbum && currentSong.title) {
      foundAlbum = albums.find((album) =>
        album.tracks?.some(
          (track: any) =>
            track.title === currentSong.title &&
            (!currentSong.artist || track.artist === currentSong.artist),
        ),
      );
      if (foundAlbum) {
        console.log(`✅ Found album by title/artist: ${foundAlbum.title}`);
      }
    }

    // Finally: fallback to title only
    if (!foundAlbum && currentSong.title) {
      foundAlbum = albums.find((album) =>
        album.tracks?.some((track: any) => track.title === currentSong.title),
      );
      if (foundAlbum) {
        console.log(`✅ Found album by title only: ${foundAlbum.title}`);
      }
    }

    // Update state only if album changed
    if (foundAlbum && currentAlbum?.id !== foundAlbum.id) {
      console.log(`📀 Setting current album: ${foundAlbum.title}`);
      setCurrentAlbum(foundAlbum);
    } else if (!foundAlbum) {
      console.log(`❌ No album found for song: ${currentSong.title}`);
      setCurrentAlbum(null);
    }
  }, [currentSong, albums, currentAlbum?.id]);

  // Get current track from album
  const getCurrentTrack = useCallback(() => {
    if (!currentAlbum?.tracks || !currentSong?.id) return null;

    let track = currentAlbum.tracks.find(
      (track: any) => track.id === currentSong.id,
    );

    if (!track && currentSong.albumId) {
      const correctAlbum = albums.find(
        (album) => album.id === currentSong.albumId,
      );
      if (correctAlbum) {
        track = correctAlbum.tracks.find(
          (track: any) =>
            track.id === currentSong.id || track.title === currentSong.title,
        );
        if (track && correctAlbum.id !== currentAlbum?.id) {
          setCurrentAlbum(correctAlbum);
        }
      }
    }

    return track;
  }, [currentAlbum?.tracks, currentSong, albums]);

  const currentTrack = getCurrentTrack();

  // Get lyrics from currentTrack
  const getLyrics = useCallback(() => {
    if (currentTrack?.lyrics) return currentTrack.lyrics;
    if (currentTrack?.poem) return currentTrack.poem;
    return null;
  }, [currentTrack]);

  const lyricsText = getLyrics();

  // Compute up next tracks (excluding current song)
  const upNextTracks = useMemo(() => {
    if (!currentAlbum?.tracks || !currentSong?.id) return [];
    return currentAlbum.tracks.filter(
      (track: any) => track.id !== currentSong?.id,
    );
  }, [currentAlbum?.tracks, currentSong?.id]);

  // Render track function for FlatList
  const renderTrack = useCallback(
    ({ item: track, index }: { item: any; index: number }) => (
      <TouchableOpacity
        style={styles.upNextItem}
        onPress={async () => {
          await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          if (playSong) {
            await playSong(track, currentAlbum?.id, currentAlbum?.tracks);
          }
        }}
        activeOpacity={0.7}
      >
        <Image
          source={{
            uri:
              (track.artwork && track.artwork.trim() !== ""
                ? track.artwork
                : undefined) ||
              (currentAlbum?.image && currentAlbum.image.trim() !== ""
                ? currentAlbum.image
                : undefined) ||
              "https://i.postimg.cc/QxWMzf4j/icon.png",
          }}
          style={styles.upNextImage}
          contentFit="cover"
          cachePolicy="memory-disk"
          transition={200}
          onLoadStart={() => setIsLoading(true)}
          onLoadEnd={() => setIsLoading(false)}
          onError={() => {
            console.log("Error loading background image, using fallback");
            setHasError(true);
            setIsLoading(false);
          }}
        />

        <View style={styles.upNextInfo}>
          <Text style={styles.upNextSongTitle} numberOfLines={1}>
            {track.title}
          </Text>
          <Text style={styles.upNextArtist} numberOfLines={1}>
            {track.artist || currentAlbum?.artist || "فنان غير معروف"}
          </Text>
        </View>
        <MaterialIcons
          name="play-arrow"
          size={24}
          color={Colors.dark.textSecondary}
        />
      </TouchableOpacity>
    ),
    [currentAlbum, playSong, setIsLoading, setHasError],
  );

  // Progress updates
  useEffect(() => {
    if (duration > 0) setProgress(playbackPosition / duration);
  }, [playbackPosition, duration]);

  useEffect(() => {
    setCurrentTime(formatTime(playbackPosition));
    setTotalTime(formatTime(duration));
  }, [playbackPosition, duration]);

  // Favorite check
  useEffect(() => {
    if (currentSong?.id) {
      setIsFavorite(likedSongs.includes(currentSong.id));
    }
  }, [currentSong, likedSongs]);

  // Shuffle/Repeat sync
  useEffect(() => setIsShuffle(shuffle), [shuffle]);

  // Header animations
  const coverScale = scrollY.interpolate({
    inputRange: [0, HEADER_SCROLL_DISTANCE],
    outputRange: [1, 0.5],
    extrapolate: "clamp",
  });

  const coverTranslateY = scrollY.interpolate({
    inputRange: [0, HEADER_SCROLL_DISTANCE],
    outputRange: [0, -HEADER_MIN_HEIGHT / 2],
    extrapolate: "clamp",
  });

  const headerOpacity = scrollY.interpolate({
    inputRange: [0, HEADER_SCROLL_DISTANCE * 0.5, HEADER_SCROLL_DISTANCE],
    outputRange: [1, 0.5, 0],
    extrapolate: "clamp",
  });

  const imageOverlayOpacity = scrollY.interpolate({
    inputRange: [0, HEADER_SCROLL_DISTANCE * 0.3],
    outputRange: [1, 0],
    extrapolate: "clamp",
  });

  const miniPlayerOpacity = scrollY.interpolate({
    inputRange: [HEADER_SCROLL_DISTANCE * 0.8, HEADER_SCROLL_DISTANCE],
    outputRange: [0, 1],
    extrapolate: "clamp",
  });

  const titleOpacity = scrollY.interpolate({
    inputRange: [0, HEADER_SCROLL_DISTANCE * 0.3],
    outputRange: [1, 0],
    extrapolate: "clamp",
  });

  // Rotation animation for play/pause
  const rotate = rotateValue.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "360deg"],
  });

  // Format time
  const formatTime = (seconds: number) => {
    if (!seconds || isNaN(seconds)) return "0:00";
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  // Button press animation
  const animatePress = () => {
    Animated.sequence([
      Animated.timing(scaleAnim, {
        toValue: 0.9,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.timing(scaleAnim, {
        toValue: 1,
        duration: 100,
        useNativeDriver: true,
      }),
    ]).start();
  };

  // Playback handlers
  const handleRepeat = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (repeatMode === "none") setRepeatMode("all");
    else if (repeatMode === "all") setRepeatMode("one");
    else setRepeatMode("none");
  };

  const handlePlayPause = async () => {
    animatePress();
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    await togglePlayPause();

    Animated.timing(rotateValue, {
      toValue: isPlaying ? 0 : 1,
      duration: 400,
      useNativeDriver: true,
    }).start();
  };

  const handlePrevious = async () => {
    animatePress();
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    await skipToPrevious();
  };

  const handleNext = async () => {
    animatePress();
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    await skipToNext();
  };

  const handleShuffle = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setShuffle(!isShuffle);
  };

  const handleShareSong = async (track: any) => {
    try {
      const message = `استمع إلى "${track.title}" للفنان ${track.artist || currentAlbum?.artist || "فنان غير معروف"}\n\nحمل التطبيق من هنا:\nhttps://play.google.com/store/apps/details?id=com.sudantunes.issam`;
      await Share.share({ message });
    } catch (e) {
      console.error("Error sharing song:", e);
      ToastAndroid.show("تعذر مشاركة الأغنية", ToastAndroid.SHORT);
    }
  };

  const handleFavorite = async () => {
    if (!currentSong?.id) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    await toggleLikeSong(currentSong.id);
  };

  const handleShare = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    try {
      const shareText = lyricsText
        ? `كلمات الأغنية:\n${lyricsText}\n\nاستمع إلى "${currentSong?.title || "هذه الأغنية"}" للفنان ${currentSong?.artist || currentAlbum?.artist || "غير معروف"}\n\nحمل التطبيق من هنا:\nhttps://play.google.com/store/apps/details?id=com.sudantunes.issam`
        : `استمع إلى "${currentSong?.title || "هذه الأغنية"}" للفنان ${currentSong?.artist || currentAlbum?.artist || "غير معروف"}\n\nحمل التطبيق من هنا:\nhttps://play.google.com/store/apps/details?id=com.sudantunes.issam`;

      Share.share({ message: shareText });
    } catch (e) {
      console.error("Error sharing lyrics:", e);
      ToastAndroid.show("تعذر مشاركة الكلمات", ToastAndroid.SHORT);
    }
  };

  const handleSeek = async (value: number) => {
    const seconds = value * duration;
    await seekTo(seconds);
  };

  const handleProgressPress = async (event: any) => {
    const { locationX } = event.nativeEvent;
    const newProgress = locationX / (width - spacing.lg * 2);
    const clampedProgress = Math.min(1, Math.max(0, newProgress));
    setProgress(clampedProgress);
    await handleSeek(clampedProgress);
  };

  const handleMorePress = () => {
    if (!currentSong) return;
    setSelectedSong(currentSong);
    setPopupVisible(true);
  };

  // Lyrics handlers
  const toggleLyrics = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    if (showLyrics) {
      Animated.timing(lyricsSlideAnim, {
        toValue: height,
        duration: 300,
        useNativeDriver: true,
      }).start(() => setShowLyrics(false));
    } else {
      setShowLyrics(true);
      Animated.timing(lyricsSlideAnim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }).start();
    }
  };

  // Popup handlers
  const handlePopupClose = () => setPopupVisible(false);
  const handlePopupDownload = async () => {
    if (!selectedSong) return;
    await downloadSong(selectedSong);
  };
  const handlePopupToggleFavorite = async () => {
    if (!selectedSong?.id) return;
    await toggleLikeSong(selectedSong.id);
  };

  const getRepeatIcon = () => {
    if (repeatMode === "one") return "repeat-one-on";
    if (repeatMode === "all") return "repeat-on";
    return "repeat";
  };

  const getRepeatColor = () => {
    if (repeatMode !== "none") return Colors.dark.tint;
    return Colors.dark.textSecondary;
  };

  // Loading state
  if (audioLoading || !currentSong) {
    return (
      <View
        style={[
          styles.loadingContainer,
          { backgroundColor: Colors.dark.background },
        ]}
      >
        <StatusBar
          barStyle="light-content"
          backgroundColor={Colors.dark.background}
        />
        <ActivityIndicator size="large" color={Colors.dark.tint} />
        <Text style={styles.loadingText}>جاري التحميل...</Text>
      </View>
    );
  }

  // Get album artwork
  const artwork =
    currentSong?.artwork ||
    currentAlbum?.image ||
    "https://i.postimg.cc/w7gHyQYr/kadelastol.jpg";

  return (
    <View
      style={[styles.container, { backgroundColor: Colors.dark.background }]}
    >
      {/* Full-screen background image with overlay */}
      <Animated.View
        style={[StyleSheet.absoluteFill, { opacity: imageOverlayOpacity }]}
        pointerEvents="none"
      >
        <Image
          source={{
            uri:
              artwork && artwork.trim() !== ""
                ? artwork
                : "https://i.postimg.cc/w7gHyQYr/kadelastol.jpg",
          }}
          style={styles.backgroundImage}
          contentFit="cover"
          cachePolicy="memory-disk"
          transition={200}
          onLoadStart={() => setIsLoading(true)}
          onLoadEnd={() => setIsLoading(false)}
          onError={() => {
            console.log("Error loading background image, using fallback");
            setHasError(true);
            setIsLoading(false);
          }}
        />

        <LinearGradient
          colors={["transparent", Colors.dark.background]}
          style={styles.backgroundGradient}
          start={{ x: 0.5, y: 0 }}
          end={{ x: 0.5, y: 1 }}
        />
      </Animated.View>

      {/* Animated Header that collapses on scroll */}
      <Animated.View
        style={[
          styles.header,
          {
            opacity: headerOpacity,
            transform: [
              {
                translateY: scrollY.interpolate({
                  inputRange: [0, HEADER_SCROLL_DISTANCE],
                  outputRange: [0, -HEADER_MIN_HEIGHT],
                  extrapolate: "clamp",
                }),
              },
            ],
          },
        ]}
        pointerEvents="box-none"
      >
        <SafeAreaView style={styles.headerTop}>
          <TouchableOpacity
            style={styles.headerButton}
            onPress={async () => {
              await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              router.back();
            }}
            hitSlop={{ top: 15, bottom: 15, left: 15, right: 15 }}
          >
            <MaterialIcons
              name="arrow-downward"
              size={24}
              color={Colors.dark.text}
            />
          </TouchableOpacity>

          <Animated.View
            style={{ opacity: titleOpacity, flex: 1, alignItems: "center" }}
          >
            <Text style={styles.headerTitle} numberOfLines={1}>
              {currentAlbum?.title || "الآن playing"}
            </Text>
          </Animated.View>

          <TouchableOpacity
            style={styles.headerButton}
            onPress={async () => {
              await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              handleMorePress();
            }}
            hitSlop={{ top: 15, bottom: 15, left: 15, right: 15 }}
          >
            <MaterialIcons
              name="more-horiz"
              size={24}
              color={Colors.dark.text}
            />
          </TouchableOpacity>
        </SafeAreaView>

        <View style={styles.coverWrapper}>
          <Animated.View
            style={[
              styles.coverContainer,
              {
                transform: [
                  { scale: coverScale },
                  { translateY: coverTranslateY },
                ],
              },
            ]}
          >
            {/* Cover image inside animated view */}
            <Image
              source={{
                uri: artwork,
              }}
              style={styles.coverArt}
              contentFit="cover"
              cachePolicy="memory-disk"
              transition={200}
            />
          </Animated.View>
        </View>
      </Animated.View>

      {/* Mini Player View (appears on scroll) */}
      <Animated.View
        style={[
          styles.miniPlayer,
          {
            opacity: miniPlayerOpacity,
            transform: [
              {
                translateY: scrollY.interpolate({
                  inputRange: [
                    HEADER_SCROLL_DISTANCE * 0.8,
                    HEADER_SCROLL_DISTANCE,
                  ],
                  outputRange: [-100, 0],
                  extrapolate: "clamp",
                }),
              },
            ],
          },
        ]}
        pointerEvents="box-none"
      >
        <SafeAreaView style={styles.miniPlayerContent} edges={["top"]}>
          <TouchableOpacity
            onPress={async () => {
              await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              scrollY.setValue(0);
              Animated.timing(scrollY, {
                toValue: 0,
                duration: 300,
                useNativeDriver: true,
              }).start();
            }}
            style={styles.miniCoverContainer}
            activeOpacity={0.7}
          >
            <Image
              source={{
                uri:
                  artwork && artwork.trim() !== ""
                    ? artwork
                    : "https://i.postimg.cc/w7gHyQYr/kadelastol.jpg",
              }}
              style={styles.miniCover}
              contentFit="cover"
              cachePolicy="memory-disk"
              transition={200}
              onLoadStart={() => setIsLoading(true)}
              onLoadEnd={() => setIsLoading(false)}
              onError={() => {
                console.log("Error loading background image, using fallback");
                setHasError(true);
                setIsLoading(false);
              }}
            />
            <LinearGradient
              colors={["transparent", "rgba(0,0,0,0.9)"]}
              style={styles.miniInfoOverlay}
              start={{ x: 0.5, y: 0 }}
              end={{ x: 0.5, y: 1 }}
            >
              <View style={styles.miniInfo}>
                <Text style={styles.miniTitle} numberOfLines={1}>
                  {currentSong?.title}
                </Text>
                <Text style={styles.miniArtist} numberOfLines={1}>
                  {currentSong?.artist ||
                    currentAlbum?.artist ||
                    "فنان غير معروف"}
                </Text>
              </View>
            </LinearGradient>
          </TouchableOpacity>

          <View style={styles.miniControls}>
            <TouchableOpacity
              onPress={async () => {
                await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                handleFavorite();
              }}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <MaterialIcons
                name={isFavorite ? "favorite" : "favorite-border"}
                size={22}
                color={isFavorite ? Colors.dark.tint : Colors.dark.text}
              />
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </Animated.View>

      {/* Main FlatList with all content */}
      <Animated.FlatList
        style={styles.flatList}
        contentContainerStyle={styles.scrollContent}
        scrollEventThrottle={16}
        showsVerticalScrollIndicator={false}
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { y: scrollY } } }],
          { useNativeDriver: true },
        )}
        data={[{ key: "content" }]} // Single item to render all content
        renderItem={() => (
          <>
            {/* Spacer for header */}
            <View style={styles.headerSpacer} />

            {/* Song Info */}
            <View style={styles.songInfo}>
              <Text
                style={[
                  styles.songTitle,
                  {
                    backgroundColor:
                      currentAlbum?.backgroundColor + "50" || "transparent",
                    borderRadius: 15,
                    paddingHorizontal: 8,
                    paddingVertical: 4,
                  },
                ]}
                numberOfLines={2}
              >
                {currentSong?.title}
              </Text>
              <Text
                style={[
                  styles.songArtist,
                  {
                    backgroundColor:
                      currentAlbum?.backgroundColor + "40" || "transparent",
                    borderRadius: 15,
                    paddingHorizontal: 8,
                    paddingVertical: 4,
                  },
                ]}
                numberOfLines={1}
              >
                {currentSong?.artist ||
                  currentAlbum?.artist ||
                  "فنان غير معروف"}
              </Text>
            </View>

            {/* Progress Bar */}
            <View style={styles.progressContainer}>
              <TouchableWithoutFeedback onPress={handleProgressPress}>
                <View style={styles.progressBar}>
                  <Animated.View
                    style={[
                      styles.progressFill,
                      {
                        width: `${progress * 100}%`,
                      },
                    ]}
                  />
                  <View
                    style={[
                      styles.progressHandle,
                      { left: `${progress * 100}%` },
                    ]}
                  />
                </View>
              </TouchableWithoutFeedback>

              <View style={styles.timeContainer}>
                <Text style={styles.timeText}>{currentTime}</Text>
                <Text style={styles.timeText}>{totalTime}</Text>
              </View>
            </View>

            {/* Main Controls */}
            <View style={styles.controlsContainer}>
              <TouchableOpacity
                style={[
                  styles.controlButton,
                  isShuffle && styles.activeControl,
                ]}
                onPress={handleShuffle}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                <MaterialIcons
                  name="shuffle"
                  size={24}
                  color={
                    isShuffle ? Colors.dark.tint : Colors.dark.textSecondary
                  }
                />
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.controlButton}
                onPress={async () => {
                  await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  handlePrevious();
                }}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                <MaterialIcons
                  name="skip-previous"
                  size={32}
                  color={Colors.dark.text}
                />
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.playButton,
                  { transform: [{ scale: scaleAnim }] },
                ]}
                onPress={async () => {
                  await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  handlePlayPause();
                }}
                activeOpacity={0.7}
              >
                <Animated.View style={{ transform: [{ rotate }] }}>
                  <MaterialIcons
                    name={isPlaying ? "pause" : "play-arrow"}
                    size={36}
                    color={Colors.dark.background}
                  />
                </Animated.View>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.controlButton}
                onPress={async () => {
                  await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  handleNext();
                }}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                <MaterialIcons
                  name="skip-next"
                  size={32}
                  color={Colors.dark.text}
                />
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.controlButton,
                  repeatMode !== "none" && styles.activeControl,
                ]}
                onPress={async () => {
                  await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  handleRepeat();
                }}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                <MaterialIcons
                  name={getRepeatIcon() as any}
                  size={24}
                  color={getRepeatColor()}
                />
              </TouchableOpacity>
            </View>

            {/* Bottom Controls */}
            <View style={styles.bottomControls}>
              <TouchableOpacity
                style={styles.bottomButton}
                onPress={async () => {
                  await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  toggleLyrics();
                }}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                <MaterialIcons
                  name="lyrics"
                  size={22}
                  color={
                    showLyrics ? Colors.dark.tint : Colors.dark.textSecondary
                  }
                />
                <Text
                  style={[
                    styles.bottomButtonText,
                    showLyrics && { color: Colors.dark.tint },
                  ]}
                >
                  كلمات
                </Text>
              </TouchableOpacity>

              <View style={styles.bottomRightControls}>
                <TouchableOpacity
                  style={styles.iconButton}
                  onPress={async () => {
                    await Haptics.impactAsync(
                      Haptics.ImpactFeedbackStyle.Light,
                    );
                    handleMorePress();
                  }}
                  hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                >
                  <MaterialIcons
                    name={isDownloaded ? "cloud-done" : "cloud-download"}
                    size={22}
                    color={
                      isDownloaded
                        ? Colors.dark.tint
                        : Colors.dark.textSecondary
                    }
                  />
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.iconButton}
                  onPress={async () => {
                    await Haptics.impactAsync(
                      Haptics.ImpactFeedbackStyle.Light,
                    );
                    handleShareSong(currentSong);
                  }}
                  hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                >
                  <MaterialIcons
                    name="share"
                    size={22}
                    color={Colors.dark.textSecondary}
                  />
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.iconButton}
                  onPress={async () => {
                    await Haptics.impactAsync(
                      Haptics.ImpactFeedbackStyle.Light,
                    );
                    handleMorePress();
                  }}
                  hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                >
                  <MaterialIcons
                    name="playlist-add"
                    size={22}
                    color={Colors.dark.textSecondary}
                  />
                </TouchableOpacity>
              </View>
            </View>

            <RandomItemsScreen3 />
            <BannerAd8 />
            <RandomItemsScreen />

            {/* Up Next Section */}
            <View style={styles.upNextSection}>
              <Text style={styles.upNextTitle}>التالي</Text>

              {upNextTracks.length > 0 ? (
                <FlatList
                  data={upNextTracks.slice(0, 3)}
                  renderItem={renderTrack}
                  keyExtractor={(item, index) => item.id || index.toString()}
                  scrollEnabled={false} // Disable scrolling within this FlatList
                />
              ) : (
                <Text
                  style={{
                    color: Colors.dark.textSecondary,
                    textAlign: "center",
                    marginVertical: 12,
                  }}
                >
                  لا توجد أغانٍ تالية في هذا الألبوم
                </Text>
              )}
            </View>

            <BannerAd7 />
            <RandomItemsScreen2 />

            {/* Extra bottom padding */}
            <View style={{ height: spacing.xxl }} />
          </>
        )}
      />

      {/* Lyrics Bottom Sheet */}
      {showLyrics && (
        <Animated.View
          style={[
            styles.lyricsContainer,
            {
              transform: [{ translateY: lyricsSlideAnim }],
            },
          ]}
        >
          {/* Backdrop: only this closes the modal on press */}
          <TouchableWithoutFeedback
            onPress={async () => {
              await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              toggleLyrics();
            }}
          >
            <View style={StyleSheet.absoluteFill} pointerEvents="auto">
              <BlurView
                intensity={95}
                tint="dark"
                style={StyleSheet.absoluteFill}
              />
            </View>
          </TouchableWithoutFeedback>

          {/* Lyrics content: does NOT close modal on scroll/tap */}
          <SafeAreaView
            style={[
              styles.lyricsContent,
              {
                backgroundColor: Colors.dark.cardBackground,
              },
            ]}
            pointerEvents="box-none"
          >
            {/* AdMob Banner inside modal */}

            <View style={styles.lyricsHeader}>
              <TouchableOpacity
                onPress={async () => {
                  await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  toggleLyrics();
                }}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                <MaterialIcons
                  name="close"
                  size={24}
                  color={Colors.dark.text}
                />
              </TouchableOpacity>
              <Text style={styles.lyricsHeaderTitle}>كلمات الأغنية</Text>
              <TouchableOpacity
                onPress={async () => {
                  await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  handleShare();
                }}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                <MaterialIcons
                  name="share"
                  size={24}
                  color={Colors.dark.text}
                />
              </TouchableOpacity>
            </View>

            <ScrollView
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.lyricsScrollContent}
            >
              {lyricsText ? (
                lyricsText.split("\n").map((line: string, index: number) => {
                  if (!line.trim()) return null;

                  const isChorus =
                    line.includes("الله يكون في عونك") ||
                    line.includes("عدت سنة") ||
                    line.includes("برتاح ليك") ||
                    line.includes("زمني الخاين") ||
                    line.includes("يا زول يا طيب") ||
                    line.includes("نور العيون") ||
                    line.includes("ما تشيلي هم") ||
                    line.includes("سبب الريد") ||
                    line.includes("عاش من شافك") ||
                    line.includes("على النجيلة") ||
                    line.includes("لهيب الشوق") ||
                    line.includes("قائد الأسطول") ||
                    line.includes("جواب للبلد") ||
                    line.includes("سيب عنادك") ||
                    line.includes("خوف الوجع") ||
                    line.includes("ساب البلد") ||
                    line.includes("مرت الايام") ||
                    line.includes("الحنين") ||
                    line.includes("الحجل بالرجل") ||
                    line.includes("ياعمر") ||
                    line.includes("الودعوا ارتحلوا") ||
                    line.includes("القطار المر") ||
                    line.includes("في بالي") ||
                    line.includes("اكتبي لي") ||
                    line.includes("خلي بالك") ||
                    line.includes("شايل جراح") ||
                    line.includes("عامل كيف") ||
                    line.includes("اتفضلي") ||
                    line.includes("يامدهشة");

                  return (
                    <Text
                      key={index}
                      style={[
                        styles.lyricsLine,
                        isChorus && styles.chorusLyricsLine,
                      ]}
                    >
                      {line.trim()}
                    </Text>
                  );
                })
              ) : (
                <Text
                  style={[
                    styles.lyricsLine,
                    { color: Colors.dark.textSecondary },
                  ]}
                >
                  لا توجد كلمات متاحة لهذه الأغنية
                </Text>
              )}
            </ScrollView>
          </SafeAreaView>
        </Animated.View>
      )}

      {/* Options Popup */}
      <SongOptionsPopup
        visible={popupVisible}
        onClose={handlePopupClose}
        song={selectedSong}
        isFavorite={
          selectedSong?.id ? likedSongs.includes(selectedSong.id) : false
        }
        onToggleFavorite={handlePopupToggleFavorite}
        onDownload={handlePopupDownload}
        isDownloaded={false}
        showAdForDownload={true}
        onWatchAdForDownload={handleWatchAdForDownload}
      />
      {/* AdMob Banner at bottom of screen */}
      <View style={{ alignItems: "center", marginVertical: 0 }}>
        <AppBanner />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 0,
    marginBottom: 50,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    color: Colors.dark.text,
    fontSize: fontSize.md,
    marginTop: spacing.md,
    fontFamily: "Cairo-Regular",
  },
  backgroundImage: {
    width: "100%",
    height: "100%",
  },
  backgroundGradient: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    height: "100%",
  },
  header: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    zIndex: 20,
    backgroundColor: "transparent",
  },
  headerTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    backgroundColor: "transparent",
  },
  headerTitle: {
    color: Colors.dark.text,
    fontSize: fontSize.xxl,
    fontFamily: "Cairo-SemiBold",
    textAlign: "center",
  },
  headerButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.3)",
  },
  coverWrapper: {
    alignItems: "center",
    marginTop: -40,
  },
  coverContainer: {
    alignItems: "center",
  },
  coverArt: {
    width: COVER_SIZE,
    height: COVER_SIZE,
    borderRadius: 12,
    backgroundColor: Colors.dark.surface,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 10,
  },
  miniPlayer: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    backgroundColor: "rgba(18, 18, 18, 0.98)",
    zIndex: 25,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(255,255,255,0.1)",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 15,
  },
  miniPlayerContent: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    height: 140,
  },
  miniCoverContainer: {
    position: "relative",
    width: 50,
    height: 50,
    marginRight: spacing.md,
    borderRadius: 6,
    overflow: "hidden",
  },
  miniCover: {
    width: "100%",
    height: "100%",
  },
  miniInfoOverlay: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
  },
  miniInfo: {
    flex: 1,
  },
  miniTitle: {
    color: Colors.dark.text,
    fontSize: fontSize.xs,
    fontFamily: "Cairo-SemiBold",
  },
  miniArtist: {
    color: Colors.dark.textSecondary,
    fontSize: 10,
    fontFamily: "Cairo-Regular",
  },
  miniControls: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    marginLeft: "auto",
  },
  miniPlayButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.dark.tint,
    justifyContent: "center",
    alignItems: "center",
  },
  flatList: {
    flex: 1,
    zIndex: 10,
  },
  scrollContent: {
    paddingBottom: spacing.xxl,
  },
  headerSpacer: {
    height: HEADER_MAX_HEIGHT,
  },
  songInfo: {
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.xl,
    marginTop: spacing.lg + 10,
  },
  songTitle: {
    color: Colors.dark.text,
    fontSize: fontSize.xxl,
    fontFamily: "Cairo-Bold",
    textAlign: "left",
    marginBottom: spacing.xs,
    textShadowColor: "rgba(0, 0, 0, 0.5)",
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  songArtist: {
    color: Colors.dark.textSecondary,
    fontSize: fontSize.lg,
    fontFamily: "Cairo-Regular",
    textAlign: "left",
    textShadowColor: "rgba(0, 0, 0, 0.3)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  progressContainer: {
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.xl,
  },
  progressBar: {
    height: 4,
    backgroundColor: "rgba(255,255,255,0.2)",
    borderRadius: 2,
    marginBottom: spacing.xs,
    position: "relative",
  },
  progressFill: {
    height: "100%",
    backgroundColor: Colors.dark.text,
    borderRadius: 2,
    position: "absolute",
    left: 0,
    top: 0,
  },
  progressHandle: {
    position: "absolute",
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: Colors.dark.text,
    top: -5,
    marginLeft: -7,
  },
  timeContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: spacing.xs,
  },
  timeText: {
    color: Colors.dark.textSecondary,
    fontSize: fontSize.xs,
    fontFamily: "Cairo-Regular",
  },
  controlsContainer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: spacing.xl,
    paddingHorizontal: spacing.lg,
  },
  controlButton: {
    padding: spacing.sm,
    marginHorizontal: spacing.xs,
    borderRadius: 20,
  },
  playButton: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: Colors.dark.tint,
    justifyContent: "center",
    alignItems: "center",
    marginHorizontal: spacing.md,
    shadowColor: Colors.dark.tint,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  activeControl: {
    backgroundColor: "rgba(30, 215, 96, 0.15)",
  },
  bottomControls: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.xxl,
  },
  bottomButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
    padding: spacing.xs,
    backgroundColor: "rgba(0,0,0,0.3)",
    borderRadius: 20,
    paddingHorizontal: spacing.md,
  },
  bottomButtonText: {
    color: Colors.dark.textSecondary,
    fontSize: fontSize.sm,
    fontFamily: "Cairo-Regular",
  },
  bottomRightControls: {
    flexDirection: "row",
    gap: spacing.md,
  },
  iconButton: {
    padding: spacing.xs,
    backgroundColor: "rgba(0,0,0,0.3)",
    borderRadius: 20,
    width: 40,
    height: 40,
    justifyContent: "center",
    alignItems: "center",
  },
  upNextSection: {
    paddingHorizontal: spacing.lg,
  },
  upNextTitle: {
    color: Colors.dark.text,
    fontSize: fontSize.lg,
    fontFamily: "Cairo-SemiBold",
    marginBottom: spacing.md,
  },
  upNextItem: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: spacing.md,
    backgroundColor: "rgba(255,255,255,0.05)",
    padding: spacing.sm,
    borderRadius: 8,
  },
  upNextImage: {
    width: 48,
    height: 48,
    borderRadius: 6,
    marginRight: spacing.md,
  },
  upNextInfo: {
    flex: 1,
  },
  upNextSongTitle: {
    color: Colors.dark.text,
    fontSize: fontSize.sm,
    fontFamily: "Cairo-Regular",
  },
  upNextArtist: {
    color: Colors.dark.textSecondary,
    fontSize: fontSize.xs,
    fontFamily: "Cairo-Regular",
  },
  lyricsContainer: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 30,
  },
  lyricsContent: {
    flex: 1,
  },
  lyricsHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: "#701705",
  },
  lyricsHeaderTitle: {
    color: Colors.dark.text,
    fontSize: fontSize.lg,
    fontFamily: "Cairo-SemiBold",
  },
  lyricsScrollContent: {
    padding: spacing.lg,
    paddingBottom: spacing.xxl * 2,
  },
  chorusLyricsLine: {
    color: Colors.dark.tint,
    fontSize: fontSize.lg,
    fontFamily: "Cairo-Bold",
    textAlign: "center",
    marginBottom: spacing.lg,
    lineHeight: spacing.xl * 1.4,
  },
  lyricsLine: {
    color: "rgba(255,255,255,0.6)",
    fontSize: fontSize.lg,
    fontFamily: "Cairo-Regular",
    textAlign: "center",
  },
  activeLyricsLine: {
    color: Colors.dark.tint,
    fontSize: fontSize.xl,
    fontFamily: "Cairo-Bold",
    transform: [{ scale: 1.05 }],
  },
});

export default PlayerScreen;
