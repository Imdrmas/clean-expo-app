// screens/details/PlaylistDetailsScreen.tsx (updated to accept id prop)
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  StyleSheet,
  Text,
  ToastAndroid,
  TouchableOpacity,
  View,
} from "react-native";
import {
  GestureHandlerRootView,
  Swipeable,
} from "react-native-gesture-handler";
import { SafeAreaView } from "react-native-safe-area-context";

import { OptimizedImage } from "@/src/components/home/OptimizedImage";
import { admobService } from "@/src/services/AdMobService";
import Colors from "../../constants/Colors";
import { useAudio } from "../../context/AudioContext";
import { usePlaylists } from "../../context/PlaylistContext";
import { Song, useFavorites } from "../../hooks/useFavorites";
import { fontSize, scale, spacing } from "../../utils/responsive";

interface Track {
  id: string;
  title: string;
  artist: string;
  album?: string;
  path: string;
  url?: string;
  artwork?: string;
  duration?: number;
  poet?: string;
  composition?: string;
}

interface PlaylistDetailsScreenProps {
  id: string;
}

const PlaylistDetailsScreen: React.FC<PlaylistDetailsScreenProps> = ({
  id: playlistId,
}) => {
  const { playSong, currentSong, isPlaying, togglePlayPause } = useAudio();
  const { toggleFavorite, isFavorited } = useFavorites();
  const {
    getPlaylist,
    updatePlaylist,
    loading: playlistLoading,
  } = usePlaylists();

  const [playlist, setPlaylist] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [visibleSongsCount, setVisibleSongsCount] = useState(10);

  useEffect(() => {
    loadPlaylist();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playlistId]);

  const loadPlaylist = async () => {
    try {
      setLoading(true);
      const found = getPlaylist(playlistId);
      if (found) {
        setPlaylist(found);
      } else {
        ToastAndroid.show("قائمة التشغيل غير موجودة", ToastAndroid.SHORT);
        router.back();
      }
    } catch (error) {
      console.error("Error loading playlist:", error);
      ToastAndroid.show("حدث خطأ في تحميل قائمة التشغيل", ToastAndroid.SHORT);
    } finally {
      setLoading(false);
    }
  };

  const removeSongFromPlaylist = (songId: string, songTitle: string) => {
    Alert.alert(
      "إزالة أغنية",
      `هل تريد إزالة "${songTitle}" من قائمة التشغيل؟`,
      [
        { text: "إلغاء", style: "cancel" },
        {
          text: "إزالة",
          style: "destructive",
          onPress: async () => {
            if (playlist) {
              const updatedSongs = playlist.songs.filter(
                (song: any) => song.id !== songId,
              );
              const updatedPlaylist = {
                ...playlist,
                songs: updatedSongs,
              };
              await updatePlaylist(playlist.id, { songs: updatedSongs });
              setPlaylist(updatedPlaylist);
              Haptics.notificationAsync(
                Haptics.NotificationFeedbackType.Success,
              );
              ToastAndroid.show("تم إزالة الأغنية", ToastAndroid.SHORT);
            }
          },
        },
      ],
    );
  };

  const playSongFromPlaylist = async (song: Track, index: number) => {
    if (!playlist) return;

    const songs = playlist.songs.map((s: any) => ({
      id: s.id,
      title: s.title,
      artist: s.artist,
      album: s.album || playlist.name,
      path: s.path || s.url,
      url: s.url || s.path,
      artwork: s.artwork || s.albumImage,
      duration: s.duration,
      poet: s.poet,
      composition: s.composition,
    }));

    await playSong(songs[index], playlist.id, songs);
  };

  const playAllSongs = () => {
    if (playlist && playlist.songs.length > 0) {
      playSongFromPlaylist(playlist.songs[0], 0);
    }
  };

  const shufflePlay = () => {
    if (playlist && playlist.songs.length > 0) {
      const shuffled = [...playlist.songs];
      for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
      }
      playSongFromPlaylist(shuffled[0], 0);
    }
  };

  const formatDuration = (seconds?: number): string => {
    if (!seconds) return "0:00";
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  const formatDate = (dateString: string): string => {
    const date = new Date(dateString);
    return date.toLocaleDateString("ar-EG", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const renderRightActions = (songId: string, songTitle: string) => {
    return (
      <TouchableOpacity
        style={styles.deleteAction}
        onPress={() => {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          removeSongFromPlaylist(songId, songTitle);
        }}
      >
        <Ionicons name="trash-outline" size={22} color="#fff" />
        <Text style={styles.deleteActionText}>إزالة</Text>
      </TouchableOpacity>
    );
  };

  const renderSongItem = ({ item, index }: { item: any; index: number }) => {
    const isCurrentlyPlaying = currentSong?.id === item.id;
    const isFav = isFavorited(item.id);

    return (
      <Swipeable
        renderRightActions={() => renderRightActions(item.id, item.title)}
        overshootRight={false}
      >
        <TouchableOpacity
          style={[styles.songItem, isCurrentlyPlaying && styles.songItemActive]}
          onPress={() => {
            if (isCurrentlyPlaying) {
              togglePlayPause();
            } else {
              playSongFromPlaylist(item, index);
            }
          }}
          activeOpacity={0.7}
        >
          <View style={styles.songNumberContainer}>
            {isCurrentlyPlaying && isPlaying ? (
              <View style={styles.playingIndicator}>
                <Ionicons name="pause" size={18} color={Colors.dark.tint} />
              </View>
            ) : isCurrentlyPlaying ? (
              <Ionicons name="play" size={18} color={Colors.dark.tint} />
            ) : (
              <Text style={styles.songNumber}>{index + 1}</Text>
            )}
          </View>

          <View style={styles.songArtworkContainer}>
            {item.artwork || item.albumImage ? (
              <OptimizedImage
                uri={item.artwork || item.albumImage}
                style={styles.songArtwork}
                resizeMode="cover"
              />
            ) : (
              <View style={styles.songArtworkPlaceholder}>
                <Ionicons
                  name="musical-note"
                  size={20}
                  color={Colors.dark.tint}
                />
              </View>
            )}
          </View>

          <View style={styles.songInfo}>
            <Text
              style={[
                styles.songTitle,
                isCurrentlyPlaying && styles.songTitleActive,
              ]}
              numberOfLines={1}
            >
              {item.title}
            </Text>
            <Text style={styles.songArtist} numberOfLines={1}>
              {item.artist}
            </Text>
            {item.poet && (
              <Text style={styles.songPoet} numberOfLines={1}>
                كلمات: {item.poet}
              </Text>
            )}
          </View>

          <View style={styles.songRight}>
            <Text style={styles.songDuration}>
              {formatDuration(item.duration)}
            </Text>
            <TouchableOpacity
              style={styles.favoriteButton}
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                toggleFavorite({
                  id: item.id,
                  title: item.title,
                  artist: item.artist,
                  album: item.album || playlist?.name,
                  duration: item.duration,
                  url: item.url || item.path,
                  artwork: item.artwork || item.albumImage,
                  poet: item.poet,
                  composition: item.composition,
                } as Song);
              }}
            >
              <Ionicons
                name={isFav ? "heart" : "heart-outline"}
                size={18}
                color={isFav ? Colors.dark.error : Colors.dark.textSecondary}
              />
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Swipeable>
    );
  };

  const HeaderComponent = () => (
    <>
      {/* Gradient Header */}
      <LinearGradient
        colors={
          playlist.backgroundType === "gradient" && playlist.gradientColors
            ? [playlist.gradientColors[0], playlist.gradientColors[1]]
            : [
                playlist.backgroundColor || "#0A84FF",
                playlist.backgroundColor || "#0A84FF",
              ]
        }
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.header}
      >
        <View style={styles.headerContent}>
          <TouchableOpacity
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              router.back();
            }}
            style={styles.backButtonHeader}
          >
            <Ionicons name="arrow-forward" size={24} color="#fff" />
          </TouchableOpacity>
          <Text style={styles.headerTitle} numberOfLines={1}>
            {playlist.name}
          </Text>
          <TouchableOpacity
            style={styles.editButton}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              router.push({
                pathname: "/edit-playlist",
                params: { id: playlist.id },
              });
            }}
          >
            <Ionicons name="create-outline" size={22} color="#fff" />
          </TouchableOpacity>
        </View>

        <View style={styles.playlistInfo}>
          <View style={styles.playlistStats}>
            <View style={styles.statBadge}>
              <Ionicons name="musical-notes" size={16} color="#fff" />
              <Text style={styles.statBadgeText}>
                {playlist.songs?.length || 0}{" "}
                {(playlist.songs?.length || 0) === 1 ? "أغنية" : "أغاني"}
              </Text>
            </View>
            <View style={styles.statBadge}>
              <Ionicons name="calendar" size={16} color="#fff" />
              <Text style={styles.statBadgeText}>
                {formatDate(playlist.createdAt)}
              </Text>
            </View>
          </View>

          {playlist.description ? (
            <Text style={styles.playlistDescription}>
              {playlist.description}
            </Text>
          ) : null}
        </View>
      </LinearGradient>

      {/* Action Buttons */}
      {playlist.songs && playlist.songs.length > 0 && (
        <View style={styles.actionButtons}>
          <TouchableOpacity
            style={styles.playAllButton}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              playAllSongs();
            }}
          >
            <Ionicons name="play" size={20} color="#fff" />
            <Text style={styles.playAllButtonText}>تشغيل الكل</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.shuffleButton}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              shufflePlay();
            }}
          >
            <Ionicons name="shuffle" size={18} color={Colors.dark.tint} />
            <Text style={styles.shuffleButtonText}>تشغيل عشوائي</Text>
          </TouchableOpacity>
        </View>
      )}
    </>
  );

  const EmptyState = () => (
    <View style={styles.emptySongsContainer}>
      <Ionicons
        name="musical-notes-outline"
        size={64}
        color={Colors.dark.textSecondary}
      />
      <Text style={styles.emptySongsTitle}>قائمة التشغيل فارغة</Text>
      <Text style={styles.emptySongsText}>
        أضف أغانٍ إلى قائمة التشغيل من خلال زر الإضافة في الأغاني
      </Text>
    </View>
  );

  if (loading || playlistLoading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color={Colors.dark.tint} />
        <Text style={styles.loadingText}>جاري تحميل قائمة التشغيل...</Text>
      </View>
    );
  }

  if (!playlist) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.centerContainer}>
          <Ionicons
            name="alert-circle-outline"
            size={64}
            color={Colors.dark.textSecondary}
          />
          <Text style={styles.errorText}>قائمة التشغيل غير موجودة</Text>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              router.back();
            }}
          >
            <Text style={styles.backButtonText}>رجوع</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaView style={styles.container}>
        <FlatList
          data={playlist.songs || []}
          keyExtractor={(item, index) => `${item.id}-${index}`}
          renderItem={renderSongItem}
          ListHeaderComponent={HeaderComponent}
          ListEmptyComponent={EmptyState}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[
            styles.songsList,
            (!playlist.songs || playlist.songs.length === 0) &&
              styles.emptyList,
          ]}
          onEndReached={() => {
            if (playlist.songs && visibleSongsCount < playlist.songs.length) {
              setVisibleSongsCount((prev) =>
                prev + 10 > playlist.songs.length
                  ? playlist.songs.length
                  : prev + 10,
              );
            }
          }}
          onEndReachedThreshold={0.3}
          initialNumToRender={10}
          maxToRenderPerBatch={10}
          windowSize={10}
        />
      </SafeAreaView>
      {admobService && (
        <View style={styles.adContainer}>{admobService.createBannerAd()}</View>
      )}
    </GestureHandlerRootView>
  );
};

const styles = StyleSheet.create({
  adContainer: {
    position: "absolute",
    bottom: 50,
    left: 0,
    right: 0,
    alignItems: "center",
    backgroundColor: "transparent",
  },
  container: {
    flex: 1,
    backgroundColor: Colors.dark.background,
  },
  centerContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: spacing.lg,
    backgroundColor: Colors.dark.background,
  },
  loadingText: {
    marginTop: spacing.md,
    fontSize: fontSize.md,
    color: Colors.dark.textSecondary,
    fontFamily: "Cairo_400Regular",
  },
  errorText: {
    marginTop: spacing.md,
    fontSize: fontSize.md,
    color: Colors.dark.textSecondary,
    textAlign: "center",
    marginBottom: spacing.lg,
    fontFamily: "Cairo_400Regular",
  },
  backButton: {
    backgroundColor: Colors.dark.tint,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: scale(25),
  },
  backButtonText: {
    color: Colors.dark.background,
    fontSize: fontSize.md,
    fontWeight: "600",
    fontFamily: "Cairo_600SemiBold",
  },
  header: {
    paddingTop: spacing.md,
    paddingBottom: spacing.lg,
    borderBottomLeftRadius: scale(30),
    borderBottomRightRadius: scale(30),
  },
  headerContent: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.md,
  },
  backButtonHeader: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(255,255,255,0.2)",
    justifyContent: "center",
    alignItems: "center",
  },
  headerTitle: {
    fontSize: fontSize.xl,
    fontWeight: "bold",
    color: "#fff",
    flex: 1,
    textAlign: "center",
    marginHorizontal: spacing.sm,
    fontFamily: "Cairo_700Bold",
  },
  editButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(255,255,255,0.2)",
    justifyContent: "center",
    alignItems: "center",
  },
  playlistInfo: {
    paddingHorizontal: spacing.lg,
  },
  playlistStats: {
    flexDirection: "row",
    gap: spacing.md,
    marginBottom: spacing.md,
  },
  statBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
    backgroundColor: "rgba(255,255,255,0.2)",
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: scale(20),
  },
  statBadgeText: {
    fontSize: fontSize.xs,
    color: "#fff",
    fontFamily: "Cairo_400Regular",
  },
  playlistDescription: {
    fontSize: fontSize.sm,
    color: "rgba(255,255,255,0.9)",
    lineHeight: 20,
    fontFamily: "Cairo_400Regular",
  },
  actionButtons: {
    flexDirection: "row",
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    gap: spacing.md,
  },
  playAllButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.sm,
    backgroundColor: Colors.dark.tint,
    paddingVertical: spacing.md,
    borderRadius: scale(30),
  },
  playAllButtonText: {
    fontSize: fontSize.md,
    fontWeight: "600",
    color: "#fff",
    fontFamily: "Cairo_600SemiBold",
  },
  shuffleButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.sm,
    backgroundColor: Colors.dark.surface,
    paddingVertical: spacing.md,
    borderRadius: scale(30),
    borderWidth: 1,
    borderColor: Colors.dark.tint,
  },
  shuffleButtonText: {
    fontSize: fontSize.md,
    fontWeight: "600",
    color: Colors.dark.tint,
    fontFamily: "Cairo_600SemiBold",
  },
  emptySongsContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xxl,
  },
  emptySongsTitle: {
    fontSize: fontSize.lg,
    fontWeight: "bold",
    color: Colors.dark.text,
    marginTop: spacing.md,
    marginBottom: spacing.sm,
    fontFamily: "Cairo_700Bold",
  },
  emptySongsText: {
    fontSize: fontSize.md,
    color: Colors.dark.textSecondary,
    textAlign: "center",
    fontFamily: "Cairo_400Regular",
  },
  songsList: {
    flexGrow: 1,
  },
  emptyList: {
    flex: 1,
  },
  songItem: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.dark.surface,
    borderRadius: scale(14),
    marginBottom: spacing.sm,
    marginHorizontal: spacing.lg,
    padding: spacing.sm,
    gap: spacing.sm,
  },
  songItemActive: {
    backgroundColor: Colors.dark.highlight,
    borderWidth: 1,
    borderColor: Colors.dark.tint,
  },
  songNumberContainer: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.dark.surface,
    justifyContent: "center",
    alignItems: "center",
  },
  playingIndicator: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.dark.tint + "20",
    justifyContent: "center",
    alignItems: "center",
  },
  songNumber: {
    fontSize: fontSize.sm,
    color: Colors.dark.textSecondary,
    fontFamily: "Cairo_500Medium",
  },
  songArtworkContainer: {
    width: 44,
    height: 44,
    borderRadius: 8,
    overflow: "hidden",
  },
  songArtwork: {
    width: "100%",
    height: "100%",
  },
  songArtworkPlaceholder: {
    width: "100%",
    height: "100%",
    backgroundColor: Colors.dark.surface,
    justifyContent: "center",
    alignItems: "center",
  },
  songInfo: {
    flex: 1,
  },
  songTitle: {
    fontSize: fontSize.md,
    fontWeight: "600",
    color: Colors.dark.text,
    marginBottom: 2,
    fontFamily: "Cairo_600SemiBold",
  },
  songTitleActive: {
    color: Colors.dark.tint,
  },
  songArtist: {
    fontSize: fontSize.xs,
    color: Colors.dark.textSecondary,
    fontFamily: "Cairo_400Regular",
  },
  songPoet: {
    fontSize: fontSize.xs,
    color: Colors.dark.textTertiary,
    fontFamily: "Cairo_400Regular",
  },
  songRight: {
    alignItems: "flex-end",
    gap: spacing.xs,
  },
  songDuration: {
    fontSize: fontSize.xs,
    color: Colors.dark.textTertiary,
    fontFamily: "Cairo_400Regular",
  },
  favoriteButton: {
    padding: spacing.xs,
  },
  deleteAction: {
    backgroundColor: Colors.dark.error,
    justifyContent: "center",
    alignItems: "center",
    width: 70,
    marginVertical: spacing.xs,
    marginRight: spacing.lg,
    borderRadius: scale(14),
  },
  deleteActionText: {
    color: "#fff",
    fontSize: fontSize.xs,
    marginTop: 4,
    fontFamily: "Cairo_400Regular",
  },
});

export default PlaylistDetailsScreen;
