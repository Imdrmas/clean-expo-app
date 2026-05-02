// screens/MusicAndMusicScreen.tsx
import { Ionicons, MaterialIcons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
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
  I18nManager,
  Modal,
  PanResponder,
  ScrollView,
  StyleSheet,
  Text,
  ToastAndroid,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
// Import your data and context
import AudioSpinner from "@/src/components/AudioSpinner";
import FloatingPlayPauseButton from "@/src/components/FloatingPlayPauseButton";
import { LoadingSpinner } from "@/src/components/LoadingSpinner";

import Colors from "../../constants/Colors";
import { useAlbums } from "../../context/AlbumContext"; // ✅ NOUVEL IMPORT
import { useAudio } from "../../context/AudioContext";
import {
  BOTTOM_NAV_HEIGHT,
  fontSize,
  scale,
  spacing,
} from "../../utils/responsive";

import { OptimizedImage } from "@/src/components/home/OptimizedImage";
import { LoadingSkeleton } from "@/src/components/LoadingSkeleton";
import SongOptionsPopup from "@/src/components/SongOptionsPopup";
import { useFavorites } from "@/src/hooks/useFavorites";
import { admobService } from "@/src/services/AdMobService";
import BannerAd2 from "../ads/BannerAd2";

const { height: SCREEN_HEIGHT } = Dimensions.get("window");

// Types
interface Track {
  id: string;
  poem: string;
  title: string;
  path: string;
  time: string;
}

interface MusicAlbum {
  id: string;
  artist: string;
  backgroundColor: string;
  image: string;
  released: number;
  title: string;
  description: string;
  tracks: Track[];
}

// Helper function to parse time string to seconds
const parseTimeToSeconds = (time: string): number => {
  if (!time) return 0;
  const parts = time.split(":").map(Number);
  if (parts.length === 2) return parts[0] * 60 + parts[1];
  return Number(time) || 0;
};

const MusicAndMusicScreen = () => {
  const { downloadSong } = useAudio();
  const { albums, loading: albumsLoading } = useAlbums(); // ✅ Utiliser le contexte
  const { toggleFavorite, favorites, refreshFavorites } = useFavorites();
  const [popupVisible, setPopupVisible] = useState(false);
  const [selectedSong, setSelectedSong] = useState<any>(null);
  const [localFavorites, setLocalFavorites] = useState<Set<string>>(new Set());

  const audio = useAudio();
  const [selectedAlbum, setSelectedAlbum] = useState<MusicAlbum | null>(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [activeTab] = useState<"albums" | "tracks">("albums");
  const [selectedYear, setSelectedYear] = useState<number | null>(null);
  const [showYearFilter, setShowYearFilter] = useState(false);
  const [isNavigating, setIsNavigating] = useState(false);
  const [musicAlbums, setMusicAlbums] = useState<MusicAlbum[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const handleWatchAdForDownload = async (): Promise<boolean> => {
    return await admobService.handleDownloadWithRewardedAd();
  };

  const [, setHasError] = useState(false);
  const [, setIsLoading] = useState(true);

  const slideAnim = useRef(new Animated.Value(SCREEN_HEIGHT)).current;

  // Sync localFavorites with global favorites
  useEffect(() => {
    if (favorites && Array.isArray(favorites)) {
      setLocalFavorites(new Set(favorites.map((song) => song.id)));
    }
  }, [favorites]);

  React.useEffect(() => {
    setIsNavigating(audio.isPlaying);
  }, [audio.isPlaying]);

  // ✅ Fonction modifiée - extrait les albums MusicAndMusic des albums du contexte
  const extractMusicAndMusicAlbums = useCallback(
    (albumsData: any[]): MusicAlbum[] => {
      const musicAndMusicAlbums: MusicAlbum[] = [];

      // Parcourir tous les albums
      albumsData.forEach((albumItem: any) => {
        // Vérifier si cet album a la source "musicandmusic"
        if (albumItem.source === "musicandmusic") {
          if (albumItem.tracks && albumItem.tracks.length > 0) {
            musicAndMusicAlbums.push({
              id: albumItem.id,
              artist: albumItem.artist || "Various Artists",
              backgroundColor: albumItem.backgroundColor || Colors.dark.accent,
              image: albumItem.image || "",
              released: Number(albumItem.released) || 0,
              title: albumItem.title || "أغاني و أغاني",
              description: albumItem.description || "",
              tracks: (albumItem.tracks || []).map((track: any) => ({
                id: track.id,
                poem: track.poem || track.poet || "",
                title: track.title || "",
                path: track.path || "",
                time: track.duration || track.time || "0:00",
              })),
            });
          }
        }
      });

      console.log(
        `📊 Found ${musicAndMusicAlbums.length} MusicAndMusic albums from context`,
      );
      return musicAndMusicAlbums;
    },
    [],
  );

  // ✅ Fonction modifiée - plus d'appel Firebase
  const fetchMusicAndMusic = useCallback(() => {
    try {
      setLoading(true);
      setError(null);
      console.log("🔍 Fetching MusicAndMusic from AlbumContext...");

      // ✅ Utiliser les albums du contexte
      if (!albums || albums.length === 0) {
        console.log("❌ No albums data available");
        setError("لا توجد بيانات");
        setMusicAlbums([]);
        setLoading(false);
        return;
      }

      const extractedAlbums = extractMusicAndMusicAlbums(albums);
      console.log(`✅ Found ${extractedAlbums.length} MusicAndMusic albums`);

      if (extractedAlbums.length === 0) {
        setError("لا توجد ألبومات");
        setMusicAlbums([]);
        setLoading(false);
        return;
      }

      // Filtrer les albums valides
      const validAlbums = extractedAlbums.filter(
        (albumItem) => albumItem.tracks && albumItem.tracks.length > 0,
      );

      console.log(`✅ ${validAlbums.length} valid albums with content`);

      if (validAlbums.length === 0) {
        setError("لا توجد بيانات كاملة للألبومات");
        setMusicAlbums([]);
        setLoading(false);
        return;
      }

      setMusicAlbums(validAlbums);
    } catch (err: any) {
      console.error("❌ Error fetching MusicAndMusic albums:", err);
      setError(err.message || "فشل تحميل البيانات");
      setMusicAlbums([]);
    } finally {
      setLoading(false);
    }
  }, [albums, extractMusicAndMusicAlbums]);

  // ✅ Charger quand les albums sont prêts
  useEffect(() => {
    if (!albumsLoading && albums.length > 0) {
      fetchMusicAndMusic();
    }
  }, [albumsLoading, albums.length, fetchMusicAndMusic]);

  // Get unique years
  const years = useMemo(() => {
    const uniqueYears = [...new Set(musicAlbums.map((a) => a.released))];
    return uniqueYears.sort((a, b) => b - a);
  }, [musicAlbums]);

  // Filter albums by year
  const filteredAlbums = useMemo(() => {
    if (!selectedYear) return musicAlbums;
    return musicAlbums.filter((a) => a.released === selectedYear);
  }, [musicAlbums, selectedYear]);

  // Group albums by type
  const albumsByType = useMemo(() => {
    const separated = filteredAlbums.filter((a) => a.title === "أغاني متفرقة");
    const fullEpisodes = filteredAlbums.filter(
      (a) => a.title === "الحلقات الكاملة",
    );
    return { separated, fullEpisodes };
  }, [filteredAlbums]);

  // Get all tracks
  const allTracks = useMemo(() => {
    return musicAlbums.flatMap((album) =>
      (album.tracks || []).map((track) => ({
        id: track.id,
        title: track.title,
        poem: track.poem,
        path: track.path,
        time: track.time,
        duration: parseTimeToSeconds(track.time),
        albumTitle: album.title,
        albumYear: album.released,
        albumImage: album.image,
        albumId: album.id,
        artist: album.artist,
        backgroundColor: album.backgroundColor,
      })),
    );
  }, [musicAlbums]);

  const handleMorePress = (song: any) => {
    setSelectedSong(song);
    setPopupVisible(true);
  };

  // Handle popup close
  const handlePopupClose = () => {
    setPopupVisible(false);
    refreshFavorites();
  };

  const handlePopupDownload = async () => {
    if (!selectedSong) return;

    try {
      await downloadSong(selectedSong);
      if (ToastAndroid) {
        ToastAndroid.show(
          I18nManager.isRTL ? "بدأ تنزيل الأغنية" : "Song download started",
          ToastAndroid.SHORT,
        );
      }
    } catch (error) {
      console.error("Popup download error:", error);
      if (ToastAndroid) {
        ToastAndroid.show(
          I18nManager.isRTL ? "تعذر تنزيل الأغنية" : "Failed to download song",
          ToastAndroid.SHORT,
        );
      }
    }
  };

  const handlePopupToggleFavorite = async () => {
    if (!selectedSong?.id) return;

    const songId = selectedSong.id;
    const currentlyFavorited = localFavorites.has(songId);

    await toggleFavorite(selectedSong);

    if (currentlyFavorited) {
      setLocalFavorites((prev) => {
        const next = new Set(prev);
        next.delete(songId);
        return next;
      });
    } else {
      setLocalFavorites((prev) => new Set([...prev, songId]));
    }

    if (ToastAndroid) {
      ToastAndroid.show(
        currentlyFavorited
          ? "تمت إزالة الأغنية من المفضلة"
          : "تمت إضافة الأغنية إلى المفضلة",
        ToastAndroid.SHORT,
      );
    }
  };

  // Play track function
  const playTrack = async (track: Track, album?: MusicAlbum) => {
    setIsNavigating(true);
    try {
      const song = {
        id: track.id,
        title: track.title,
        artist: album?.artist || "Various Artists",
        album: album?.title,
        path: track.path,
        url: track.path,
        artwork: album?.image,
        poem: track.poem,
        duration: parseTimeToSeconds(track.time),
        backgroundColor: album?.backgroundColor,
      };

      const songList = album?.tracks.map((t) => ({
        id: t.id,
        title: t.title,
        artist: album.artist,
        album: album.title,
        path: t.path,
        url: t.path,
        artwork: album.image,
        poem: t.poem,
        duration: parseTimeToSeconds(t.time),
        backgroundColor: album.backgroundColor,
      })) || [song];

      await audio.playSong(song, album?.id, songList);

      if (album) {
        setSelectedAlbum(album);
      }
    } catch (error) {
      console.error("Error playing track:", error);
    } finally {
      setIsNavigating(false);
    }
  };

  const openAlbumModal = (album: MusicAlbum) => {
    setSelectedAlbum(album);
    setModalVisible(true);
    Animated.spring(slideAnim, {
      toValue: 0,
      useNativeDriver: true,
      tension: 65,
      friction: 11,
    }).start();
  };

  const closeAlbumModal = () => {
    Animated.timing(slideAnim, {
      toValue: SCREEN_HEIGHT,
      duration: 300,
      useNativeDriver: true,
    }).start(() => {
      setModalVisible(false);
      setSelectedAlbum(null);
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
        closeAlbumModal();
      } else {
        Animated.spring(slideAnim, {
          toValue: 0,
          useNativeDriver: true,
        }).start();
      }
    },
  });

  // Render album card
  const renderAlbumCard = ({ item }: { item: MusicAlbum }) => {
    const overlayColor = item.backgroundColor || Colors.dark.accent;

    return (
      <TouchableOpacity
        style={[
          styles.albumCard,
          {
            backgroundColor: item.backgroundColor || Colors.dark.cardBackground,
          },
        ]}
        onPress={async () => {
          await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          openAlbumModal(item);
        }}
        activeOpacity={0.7}
      >
        <OptimizedImage
          uri={item.image}
          style={styles.albumImage}
          resizeMode="cover"
        />
        <LinearGradient
          colors={["transparent", `${overlayColor}80`, overlayColor]}
          locations={[0, 0.5, 1]}
          style={styles.albumOverlay}
        />
        <LinearGradient
          colors={["transparent", "rgba(0,0,0,0.8)"]}
          style={styles.albumGradient}
        >
          <View style={styles.albumInfo}>
            <Text style={styles.albumYear}>{item.released}</Text>
            <View style={styles.albumMeta}>
              <Ionicons
                name="musical-notes"
                size={scale(12)}
                color={Colors.dark.icon}
              />
              <Text style={styles.albumTrackCount}>
                {item.tracks?.length || 0} مقطع
              </Text>
            </View>
          </View>
        </LinearGradient>
      </TouchableOpacity>
    );
  };

  // Loading state - attendre que les albums du contexte soient chargés
  if ((albumsLoading || loading) && musicAlbums.length === 0) {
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
  if (error && musicAlbums.length === 0) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.errorContainer}>
          <Ionicons
            name="alert-circle"
            size={scale(48)}
            color={Colors.dark.error}
          />
          <Text style={styles.errorTitle}>حدث خطأ</Text>
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity
            style={styles.retryButton}
            onPress={async () => {
              await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              fetchMusicAndMusic();
            }}
          >
            <Text style={styles.retryButtonText}>إعادة المحاولة</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const renderTrackItem = ({ item, index }: { item: Track; index: number }) => {
    const isCurrentTrack = audio.currentSong?.id === item.id;

    return (
      <TouchableOpacity
        style={[styles.trackItem, isCurrentTrack && styles.activeTrackItem]}
        onPress={async () => {
          await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          if (isCurrentTrack) {
            audio.togglePlayPause();
          } else {
            playTrack(item, selectedAlbum || undefined);
          }
        }}
        activeOpacity={0.7}
      >
        <View style={styles.trackNumberContainer}>
          {isCurrentTrack && audio.isPlaying ? (
            <Ionicons name="pause" size={scale(16)} color={Colors.dark.icon} />
          ) : isCurrentTrack ? (
            <Ionicons name="play" size={scale(16)} color={Colors.dark.accent} />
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
          {item.poem ? (
            <Text style={styles.trackPoem} numberOfLines={1}>
              {item.poem}
            </Text>
          ) : null}
        </View>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
          <Text style={styles.trackDuration}>{item.time}</Text>
          <TouchableOpacity
            onPress={async () => {
              await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              handleMorePress(item);
            }}
            activeOpacity={0.7}
          >
            <MaterialIcons
              name="more-vert"
              size={20}
              color={Colors.dark.icon}
            />
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    );
  };

  const renderAllTrackItem = ({ item }: { item: any }) => {
    const isCurrentTrack = audio.currentSong?.id === item.id;

    return (
      <TouchableOpacity
        style={[
          styles.allTrackItem,
          isCurrentTrack && styles.activeAllTrackItem,
        ]}
        onPress={async () => {
          await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          if (isCurrentTrack) {
            audio.togglePlayPause();
          } else {
            const album = musicAlbums.find((a) => a.id === item.albumId);
            if (album) {
              setSelectedAlbum(album);
              playTrack(item, album);
              openAlbumModal(album);
            }
          }
        }}
        activeOpacity={0.7}
      >
        <View style={styles.allTrackImageContainer}>
          <OptimizedImage uri={item.albumImage} style={styles.allTrackImage} />
          <LinearGradient
            colors={["transparent", `${item.backgroundColor}40`]}
            style={styles.allTrackImageOverlay}
          />
        </View>
        <View style={styles.allTrackInfo}>
          <Text style={styles.allTrackTitle} numberOfLines={1}>
            {item.title}
          </Text>
          <Text style={styles.allTrackAlbum} numberOfLines={1}>
            {item.albumTitle} • {item.albumYear}
          </Text>
        </View>
        <Text style={styles.allTrackDuration}>{item.time}</Text>
        {isCurrentTrack && (
          <View style={styles.playingIndicator}>
            <Ionicons
              name="volume-high"
              size={scale(16)}
              color={Colors.dark.accent}
            />
          </View>
        )}
      </TouchableOpacity>
    );
  };

  const renderYearFilter = () => (
    <Modal
      animationType="slide"
      transparent={true}
      visible={showYearFilter}
      onRequestClose={() => setShowYearFilter(false)}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.filterModal}>
          <View style={styles.filterHeader}>
            <Text style={styles.filterTitle}>اختر السنة</Text>
            <TouchableOpacity
              onPress={async () => {
                await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                setShowYearFilter(false);
              }}
            >
              <Ionicons
                name="close"
                size={scale(24)}
                color={Colors.dark.text}
              />
            </TouchableOpacity>
          </View>
          <ScrollView>
            <TouchableOpacity
              style={[
                styles.filterItem,
                !selectedYear && styles.filterItemActive,
              ]}
              onPress={async () => {
                await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                setSelectedYear(null);
                setShowYearFilter(false);
              }}
            >
              <Text
                style={[
                  styles.filterItemText,
                  !selectedYear && styles.filterItemTextActive,
                ]}
              >
                جميع السنوات
              </Text>
            </TouchableOpacity>
            {years.map((year, idx) => (
              <TouchableOpacity
                key={`${year}-${idx}`}
                style={[
                  styles.filterItem,
                  selectedYear === year && styles.filterItemActive,
                ]}
                onPress={async () => {
                  await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  setSelectedYear(year);
                  setShowYearFilter(false);
                }}
              >
                <Text
                  style={[
                    styles.filterItemText,
                    selectedYear === year && styles.filterItemTextActive,
                  ]}
                >
                  {year}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );

  const renderAlbumModal = () => (
    <Modal
      animationType="none"
      transparent={true}
      visible={modalVisible}
      onRequestClose={closeAlbumModal}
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
                closeAlbumModal();
              }}
              style={styles.modalCloseButton}
            >
              <Ionicons
                name="close"
                size={scale(24)}
                color={Colors.dark.text}
              />
            </TouchableOpacity>
          </View>

          <FloatingPlayPauseButton />

          {selectedAlbum && (
            <>
              <ScrollView showsVerticalScrollIndicator={false}>
                <View style={styles.modalAlbumHeader}>
                  <Image
                    source={{ uri: selectedAlbum.image }}
                    style={styles.modalAlbumImage}
                    contentFit="cover"
                    cachePolicy="memory-disk"
                    transition={200}
                    onLoadStart={() => setIsLoading(true)}
                    onLoadEnd={() => setIsLoading(false)}
                    onError={() => {
                      console.log(
                        `❌ Failed to load image for: ${selectedAlbum.artist}`,
                      );
                      setHasError(true);
                      setIsLoading(false);
                    }}
                  />
                  <View
                    style={{
                      position: "absolute",
                      top: 0,
                      left: 0,
                      right: 0,
                      bottom: 0,
                      justifyContent: "center",
                      alignItems: "center",
                      zIndex: 10,
                    }}
                  >
                    <AudioSpinner
                      color={Colors.dark.background}
                      isPlaying={audio.isPlaying}
                    />
                  </View>
                  <LinearGradient
                    colors={[
                      "transparent",
                      `${selectedAlbum.backgroundColor}80`,
                      selectedAlbum.backgroundColor,
                    ]}
                    locations={[0, 0.3, 1]}
                    style={styles.modalImageOverlay}
                  />
                  <LinearGradient
                    colors={["transparent", "rgba(0,0,0,0.9)"]}
                    style={styles.modalAlbumGradient}
                  >
                    <Text style={styles.modalAlbumYear}>
                      {selectedAlbum.released}
                    </Text>
                    <Text style={styles.modalAlbumTitle}>
                      {selectedAlbum.title}
                    </Text>
                    <Text style={styles.modalArtist}>
                      {selectedAlbum.artist}
                    </Text>
                    <View style={styles.modalAlbumMeta}>
                      <Ionicons
                        name="musical-notes"
                        size={scale(16)}
                        color={Colors.dark.accent}
                      />
                      <Text style={styles.modalTrackCount}>
                        {selectedAlbum.tracks?.length || 0} أغنية
                      </Text>
                    </View>
                  </LinearGradient>
                </View>

                <Text style={styles.modalDescription} numberOfLines={3}>
                  {selectedAlbum.description}
                </Text>

                <BannerAd2 />

                <View style={styles.modalTracksHeader}>
                  <Text style={styles.modalTracksTitle}>قائمة الأغاني</Text>
                  <Text style={styles.modalTracksCount}>
                    {selectedAlbum.tracks?.length || 0} مقطع
                  </Text>
                </View>

                <FlatList
                  data={selectedAlbum.tracks || []}
                  renderItem={renderTrackItem}
                  keyExtractor={(item, idx) => `${item.id ?? "track"}-${idx}`}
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

  return (
    <SafeAreaView style={styles.container}>
      {audio.isLoading && (
        <View
          style={{
            ...StyleSheet.absoluteFillObject,
            zIndex: 1000,
            justifyContent: "center",
            alignItems: "center",
            backgroundColor: "rgba(0,0,0,0.3)",
          }}
        >
          <LoadingSpinner fullScreen color={Colors.dark.accent} />
          {isNavigating && (
            <View
              style={[
                styles.navigationLoading,
                {
                  backgroundColor: Colors.dark.background,
                },
              ]}
            >
              <ActivityIndicator size="large" color={Colors.dark.tint} />
            </View>
          )}
        </View>
      )}

      {/* Modern Header */}
      <LinearGradient
        colors={["#6EE7B7", "#3B82F6", "#8B5CF6"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.header}
      >
        <View style={styles.headerTop}>
          <TouchableOpacity
            style={styles.headerIconButton}
            onPress={() => {
              // Handle back or menu
            }}
          >
            <Ionicons name="menu" size={24} color="#fff" />
          </TouchableOpacity>
          <View style={styles.headerTitleContainer}>
            <View style={styles.headerIconWrapper}>
              <Ionicons name="musical-notes" size={22} color="#6EE7B7" />
            </View>
            <Text style={styles.headerTitle}>أغاني و أغاني</Text>
          </View>
          <TouchableOpacity
            style={styles.headerIconButton}
            onPress={() => {
              // Handle search or more
            }}
          >
            <Ionicons name="search" size={24} color="#fff" />
          </TouchableOpacity>
        </View>

        <View style={styles.headerMain}>
          <View style={styles.headerBadge}>
            <Text style={styles.headerBadgeText}>برنامج رمضان الفني</Text>
          </View>
          <Text style={styles.headerMainTitle}>أغاني و أغاني</Text>
          <Text style={styles.headerSubtitle}>٢٠٠٦ - ٢٠٢٢</Text>
          <View style={styles.headerStats}>
            <View style={styles.headerStat}>
              <Text style={styles.headerStatNumber}>{musicAlbums.length}</Text>
              <Text style={styles.headerStatLabel}>حلقة</Text>
            </View>
            <View style={styles.headerStatDivider} />
            <View style={styles.headerStat}>
              <Text style={styles.headerStatNumber}>
                {musicAlbums.reduce(
                  (acc: number, album: any) =>
                    acc + (album.tracks?.length || 0),
                  0,
                )}
              </Text>
              <Text style={styles.headerStatLabel}>مقطع</Text>
            </View>
            <View style={styles.headerStatDivider} />
            <View style={styles.headerStat}>
              <Text style={styles.headerStatNumber}>{years.length}</Text>
              <Text style={styles.headerStatLabel}>سنة</Text>
            </View>
          </View>
        </View>

        {/* Decorative Wave */}
        <View style={styles.headerWave}>
          <View style={styles.waveCircle1} />
          <View style={styles.waveCircle2} />
          <View style={styles.waveCircle3} />
        </View>
      </LinearGradient>

      {/* Filter Bar */}
      <View style={styles.filterBar}>
        <TouchableOpacity
          style={styles.filterButton}
          onPress={async () => {
            await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            setShowYearFilter(true);
          }}
        >
          <Ionicons name="calendar" size={scale(18)} color={Colors.dark.icon} />
          <Text style={styles.filterButtonText}>
            {selectedYear ? `سنة ${selectedYear}` : "جميع السنوات"}
          </Text>
          <Ionicons
            name="chevron-down"
            size={scale(16)}
            color={Colors.dark.text}
          />
        </TouchableOpacity>
        <Text style={styles.totalCount}>{filteredAlbums.length} ألبوم</Text>
      </View>

      {/* Main Content */}
      {activeTab === "albums" ? (
        <ScrollView showsVerticalScrollIndicator={false}>
          {/* Full Episodes Section */}
          {albumsByType.fullEpisodes.length > 0 && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>
                <Ionicons
                  name="albums"
                  size={scale(20)}
                  color={Colors.dark.icon}
                />{" "}
                الحلقات الكاملة
              </Text>
              <FlatList
                data={albumsByType.fullEpisodes}
                renderItem={renderAlbumCard}
                keyExtractor={(album, idx) => `${album.id ?? "album"}-${idx}`}
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.albumList}
                snapToInterval={scale(160) + spacing.md}
                decelerationRate="fast"
              />
            </View>
          )}

          {/* Separated Songs Section */}
          {albumsByType.separated.length > 0 && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>
                <Ionicons
                  name="musical-note"
                  size={scale(20)}
                  color={Colors.dark.icon}
                />{" "}
                أغاني متفرقة
              </Text>
              <FlatList
                data={albumsByType.separated}
                renderItem={renderAlbumCard}
                keyExtractor={(album, idx) => `${album.id ?? "album"}-${idx}`}
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.albumList}
                snapToInterval={scale(160) + spacing.md}
                decelerationRate="fast"
              />
            </View>
          )}

          {/* Show message when no albums */}
          {filteredAlbums.length === 0 && (
            <View style={styles.emptyContainer}>
              <Ionicons
                name="musical-notes"
                size={scale(48)}
                color={Colors.dark.textTertiary}
              />
              <Text style={styles.emptyText}>لا توجد ألبومات</Text>
            </View>
          )}
        </ScrollView>
      ) : (
        <FlatList
          data={allTracks}
          renderItem={renderAllTrackItem}
          keyExtractor={(item, idx) => `${item.id ?? "track"}-${idx}`}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.allTracksList}
          ListHeaderComponent={
            <Text style={styles.allTracksHeader}>
              جميع المقاطع ({allTracks.length})
            </Text>
          }
        />
      )}

      {/* Song Options Popup */}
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

      {/* Modals */}
      {renderYearFilter()}
      {renderAlbumModal()}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.dark.background,
    marginTop: -80,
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
    marginTop: spacing.md,
    fontSize: fontSize.md,
    color: Colors.dark.textSecondary,
  },
  errorContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: spacing.lg,
  },
  errorTitle: {
    fontSize: fontSize.xl,
    fontWeight: "bold",
    color: Colors.dark.text,
    marginTop: spacing.md,
    marginBottom: spacing.sm,
  },
  errorText: {
    fontSize: fontSize.md,
    color: Colors.dark.textSecondary,
    textAlign: "center",
    marginBottom: spacing.lg,
  },
  retryButton: {
    backgroundColor: Colors.dark.accent,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: scale(25),
  },
  retryButtonText: {
    color: Colors.dark.background,
    fontSize: fontSize.md,
    fontWeight: "600",
  },
  emptyContainer: {
    paddingVertical: spacing.xl * 2,
    justifyContent: "center",
    alignItems: "center",
  },
  emptyText: {
    fontSize: fontSize.md,
    color: Colors.dark.textTertiary,
    marginTop: spacing.md,
  },
  // Modern Header Styles
  header: {
    borderRadius: 24,
    marginHorizontal: 16,
    marginTop: 16,
    marginBottom: 20,
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 28,
    elevation: 8,
    shadowColor: "#000",
    shadowOpacity: 0.3,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 12,
    overflow: "hidden",
  },
  headerTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  headerIconButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(255,255,255,0.15)",
    justifyContent: "center",
    alignItems: "center",
  },
  headerTitleContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  headerIconWrapper: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "rgba(255,255,255,0.2)",
    justifyContent: "center",
    alignItems: "center",
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#fff",
  },
  headerMain: {
    alignItems: "center",
  },
  headerBadge: {
    backgroundColor: "rgba(255,255,255,0.2)",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    marginBottom: 12,
  },
  headerBadgeText: {
    fontSize: 12,
    color: "#fff",
    fontWeight: "500",
  },
  headerMainTitle: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#fff",
    marginBottom: 4,
    textAlign: "center",
  },
  headerSubtitle: {
    fontSize: 14,
    color: "rgba(255,255,255,0.8)",
    marginBottom: 20,
    textAlign: "center",
  },
  headerStats: {
    flexDirection: "row",
    justifyContent: "space-around",
    backgroundColor: "rgba(255,255,255,0.15)",
    borderRadius: 20,
    paddingVertical: 12,
    paddingHorizontal: 16,
    width: "100%",
  },
  headerStat: {
    alignItems: "center",
    flex: 1,
  },
  headerStatNumber: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#fff",
  },
  headerStatLabel: {
    fontSize: 11,
    color: "rgba(255,255,255,0.7)",
    marginTop: 2,
  },
  headerStatDivider: {
    width: 1,
    height: 30,
    backgroundColor: "rgba(255,255,255,0.2)",
  },
  headerWave: {
    position: "absolute",
    bottom: -10,
    left: 0,
    right: 0,
    flexDirection: "row",
    justifyContent: "center",
    gap: 8,
  },
  waveCircle1: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: "rgba(255,255,255,0.08)",
    position: "absolute",
    bottom: -30,
    left: -20,
  },
  waveCircle2: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "rgba(255,255,255,0.05)",
    position: "absolute",
    bottom: -40,
    right: -10,
  },
  waveCircle3: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(255,255,255,0.1)",
    position: "absolute",
    bottom: -20,
    left: "40%",
  },
  filterBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  filterButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
    backgroundColor: Colors.dark.surfaceVariant,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: scale(20),
  },
  filterButtonText: {
    fontSize: fontSize.sm,
    color: Colors.dark.text,
  },
  totalCount: {
    fontSize: fontSize.sm,
    color: Colors.dark.textSecondary,
  },
  section: {
    marginBottom: spacing.xl,
  },
  sectionTitle: {
    fontSize: fontSize.lg,
    fontWeight: "bold",
    color: Colors.dark.text,
    marginBottom: spacing.md,
    marginHorizontal: spacing.lg,
  },
  albumList: {
    paddingHorizontal: spacing.lg,
    gap: spacing.md,
  },
  albumCard: {
    width: scale(80),
    height: scale(90),
    borderRadius: scale(12),
    overflow: "hidden",
    position: "relative",
  },
  albumImage: {
    width: "100%",
    height: "100%",
    borderRadius: scale(12),
  },
  albumOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  albumGradient: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: "50%",
    justifyContent: "flex-end",
    padding: spacing.sm,
  },
  albumInfo: {
    gap: spacing.xs,
  },
  albumYear: {
    fontSize: fontSize.xs,
    color: Colors.dark.accent,
    fontWeight: "600",
    backgroundColor: Colors.dark.surfaceVariant,
    paddingHorizontal: scale(4),
    paddingVertical: scale(1),
    borderRadius: scale(6),
    alignSelf: "flex-start",
    overflow: "hidden",
  },
  albumMeta: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
  },
  albumTrackCount: {
    fontSize: fontSize.xs,
    color: Colors.dark.textSecondary,
  },
  allTracksList: {
    paddingHorizontal: spacing.lg,
    paddingBottom: BOTTOM_NAV_HEIGHT + spacing.xl,
  },
  allTracksHeader: {
    fontSize: fontSize.lg,
    fontWeight: "bold",
    color: Colors.dark.text,
    marginBottom: spacing.md,
  },
  allTrackItem: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.dark.surface,
    borderRadius: scale(12),
    marginBottom: spacing.sm,
    padding: spacing.sm,
  },
  activeAllTrackItem: {
    backgroundColor: Colors.dark.highlight,
    borderWidth: 1,
    borderColor: Colors.dark.accent,
  },
  allTrackImageContainer: {
    position: "relative",
    width: scale(50),
    height: scale(50),
    marginRight: spacing.sm,
  },
  allTrackImage: {
    width: "100%",
    height: "100%",
    borderRadius: scale(25),
  },
  allTrackImageOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderRadius: scale(25),
  },
  allTrackInfo: {
    flex: 1,
  },
  allTrackTitle: {
    fontSize: fontSize.md,
    color: Colors.dark.text,
    fontWeight: "600",
  },
  allTrackAlbum: {
    fontSize: fontSize.xs,
    color: Colors.dark.textTertiary,
    marginTop: spacing.xs,
  },
  allTrackDuration: {
    fontSize: fontSize.sm,
    color: Colors.dark.textTertiary,
    marginRight: spacing.sm,
  },
  playingIndicator: {
    width: scale(24),
    height: scale(24),
    borderRadius: scale(12),
    backgroundColor: Colors.dark.surfaceVariant,
    justifyContent: "center",
    alignItems: "center",
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "flex-end",
    paddingBottom: BOTTOM_NAV_HEIGHT,
  },
  modalContent: {
    height: SCREEN_HEIGHT * 0.9,
    backgroundColor: Colors.dark.background,
    borderTopLeftRadius: scale(30),
    borderTopRightRadius: scale(30),
    overflow: "hidden",
  },
  modalHeader: {
    alignItems: "center",
    paddingTop: spacing.sm,
    paddingBottom: spacing.xs,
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
  },
  modalAlbumHeader: {
    height: scale(300),
    position: "relative",
  },
  modalAlbumImage: {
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
  modalAlbumGradient: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: "60%",
    justifyContent: "flex-end",
    padding: spacing.lg,
  },
  modalAlbumYear: {
    fontSize: fontSize.sm,
    color: Colors.dark.accent,
    fontWeight: "600",
    marginBottom: spacing.xs,
  },
  modalAlbumTitle: {
    fontSize: fontSize.xxl,
    fontWeight: "bold",
    color: Colors.dark.text,
    marginBottom: spacing.xs,
  },
  modalArtist: {
    fontSize: fontSize.md,
    color: Colors.dark.textSecondary,
    marginBottom: spacing.xs,
  },
  modalAlbumMeta: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
  },
  modalTrackCount: {
    fontSize: fontSize.sm,
    color: Colors.dark.textSecondary,
  },
  modalDescription: {
    fontSize: fontSize.sm,
    color: Colors.dark.textSecondary,
    lineHeight: scale(20),
    margin: spacing.lg,
    padding: spacing.md,
    backgroundColor: Colors.dark.surfaceVariant,
    borderRadius: scale(12),
  },
  modalTracksHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.sm,
  },
  modalTracksTitle: {
    fontSize: fontSize.lg,
    fontWeight: "bold",
    color: Colors.dark.text,
  },
  modalTracksCount: {
    fontSize: fontSize.sm,
    color: Colors.dark.textSecondary,
  },
  modalTrackList: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xl,
  },
  trackItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: scale(12),
    marginBottom: spacing.xs,
    backgroundColor: Colors.dark.surface,
  },
  activeTrackItem: {
    backgroundColor: Colors.dark.highlight,
    borderWidth: 1,
    borderColor: Colors.dark.accent,
  },
  trackNumberContainer: {
    width: scale(30),
    height: scale(30),
    borderRadius: scale(15),
    backgroundColor: Colors.dark.surfaceVariant,
    justifyContent: "center",
    alignItems: "center",
    marginRight: spacing.sm,
  },
  trackNumber: {
    fontSize: fontSize.sm,
    color: Colors.dark.textSecondary,
  },
  trackInfo: {
    flex: 1,
  },
  trackTitle: {
    fontSize: fontSize.md,
    color: Colors.dark.text,
  },
  activeTrackTitle: {
    color: Colors.dark.accent,
    fontWeight: "600",
  },
  trackPoem: {
    fontSize: fontSize.xs,
    color: Colors.dark.textTertiary,
  },
  trackDuration: {
    fontSize: fontSize.sm,
    color: Colors.dark.textTertiary,
    marginLeft: spacing.sm,
  },
  filterModal: {
    backgroundColor: Colors.dark.background,
    borderTopLeftRadius: scale(30),
    borderTopRightRadius: scale(30),
    padding: spacing.lg,
    maxHeight: SCREEN_HEIGHT * 0.7,
  },
  filterHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: spacing.lg,
  },
  filterTitle: {
    fontSize: fontSize.lg,
    fontWeight: "bold",
    color: Colors.dark.text,
  },
  filterItem: {
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    borderRadius: scale(12),
    marginBottom: spacing.xs,
  },
  filterItemActive: {
    backgroundColor: Colors.dark.accent,
  },
  filterItemText: {
    fontSize: fontSize.md,
    color: Colors.dark.text,
    textAlign: "center",
  },
  filterItemTextActive: {
    color: Colors.dark.background,
    fontWeight: "600",
  },
  navigationLoading: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: "center",
    alignItems: "center",
  },
});

export default MusicAndMusicScreen;
