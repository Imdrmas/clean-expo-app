// screens/NewSongsScreen.tsx

import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect } from "@react-navigation/native";
import * as Haptics from "expo-haptics";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import React, { useCallback, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Dimensions,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  ToastAndroid,
  TouchableOpacity,
  View,
} from "react-native";

import { router } from "expo-router";
import { useAlbums } from "../context/AlbumContext";
import { useAudio } from "../context/AudioContext";
import { fontSize, spacing } from "../utils/responsive";

const { width } = Dimensions.get("window");

interface NewSong {
  id: string;
  title: string;
  artist: string;
  path: string;
  duration: string;
  image?: string;
  artwork?: string;
  backgroundColor?: string;
}

// ✅ مكون الصورة مع Fallback محسّن
const SongImage = ({
  imageUrl,
  artistName,
  size = 50,
}: {
  imageUrl?: string;
  artistName: string;
  size?: number;
}) => {
  const [hasError, setHasError] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const getValidUrl = () => {
    if (hasError) {
      // إنشاء صورة افتراضية من اسم الفنان
      const encodedArtist = encodeURIComponent(artistName || "فنان");
      return `https://ui-avatars.com/api/?name=${encodedArtist}&background=1DB954&color=fff&size=200&bold=true&length=2&rounded=true`;
    }

    if (!imageUrl || imageUrl.trim() === "") {
      const encodedArtist = encodeURIComponent(artistName || "فنان");
      return `https://ui-avatars.com/api/?name=${encodedArtist}&background=1DB954&color=fff&size=200&bold=true&length=2&rounded=true`;
    }

    // التأكد من أن الرابط صالح
    if (imageUrl.startsWith("http://") || imageUrl.startsWith("https://")) {
      return imageUrl;
    }

    // إذا كان الرابط غير صالح
    const encodedArtist = encodeURIComponent(artistName || "فنان");
    return `https://ui-avatars.com/api/?name=${encodedArtist}&background=1DB954&color=fff&size=200&bold=true&length=2&rounded=true`;
  };

  return (
    <View
      style={[
        styles.thumbnailContainer,
        { width: size, height: size, borderRadius: size / 2 },
      ]}
    >
      <Image
        source={{ uri: getValidUrl() }}
        style={[
          styles.thumbnail,
          { width: size, height: size, borderRadius: size / 2 },
        ]}
        contentFit="cover"
        cachePolicy="memory-disk"
        transition={200}
        onLoadStart={() => setIsLoading(true)}
        onLoadEnd={() => setIsLoading(false)}
        onError={() => {
          console.log(`❌ فشل تحميل الصورة لـ: ${artistName}`);
          setHasError(true);
          setIsLoading(false);
        }}
      />
    </View>
  );
};

const NewSongsScreen = () => {
  const { albums, loading: albumsLoading } = useAlbums();
  const [allSongs, setAllSongs] = useState<NewSong[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isShuffling, setIsShuffling] = useState(false);
  const [displayCount, setDisplayCount] = useState(12); // عرض 12 أغنية

  const { playSong, currentSong } = useAudio();

  // ✅ استخراج الأغاني الجديدة من الألبومات
  const extractNewSongs = useCallback((albumsData: any[]): NewSong[] => {
    const songs: NewSong[] = [];

    if (!Array.isArray(albumsData)) {
      console.warn("extractNewSongs: albumsData is not an array");
      return songs;
    }

    albumsData.forEach((album: any) => {
      if (!album) return;

      // التحقق من الألبومات الجديدة
      const isNewSongs =
        album.source === "new-songs" ||
        album.source === "new-songs-1" ||
        album.source === "new-songs-2" ||
        album.source === "newsongs" ||
        album.category === "new" ||
        (typeof album.title === "string" &&
          (album.title.toLowerCase().includes("جديد") ||
            album.title.toLowerCase().includes("new")));

      if (
        isNewSongs &&
        Array.isArray(album.tracks) &&
        album.tracks.length > 0
      ) {
        album.tracks.forEach((track: any) => {
          if (!track) return;

          // استخدام الصورة من track أو album
          const imageUrl =
            track.image || track.artwork || album.image || album.artwork;

          songs.push({
            id: track.id || `song-${Date.now()}-${Math.random()}`,
            title: track.title || "بدون عنوان",
            artist: track.artist || album.artist || "فنان",
            path: track.path || track.url,
            duration: track.duration || track.time || "0:00",
            image: imageUrl,
            artwork: imageUrl,
            backgroundColor:
              album.backgroundColor || track.backgroundColor || "#1DB954",
          });
        });
      }
    });

    console.log(`✅ تم استخراج ${songs.length} أغنية جديدة`);
    return songs;
  }, []);

  // ✅ جلب الأغاني الجديدة
  const fetchNewSongs = useCallback(() => {
    try {
      setLoading(true);
      setError(null);

      if (!albums || albums.length === 0) {
        setAllSongs([]);
        setLoading(false);
        return;
      }

      const extractedSongs = extractNewSongs(albums);

      // خلط الأغاني للتنوع
      const shuffled = [...extractedSongs];
      for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
      }

      setAllSongs(shuffled);
    } catch (err: any) {
      console.error("❌ خطأ في جلب الأغاني:", err);
      setError(err.message || "فشل تحميل البيانات");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [albums, extractNewSongs]);

  // ✅ تحديث عند التركيز على الشاشة
  useFocusEffect(
    useCallback(() => {
      if (!albumsLoading) {
        fetchNewSongs();
      }
    }, [fetchNewSongs, albumsLoading]),
  );
  // ✅ عرض عنصر الأغنية
  const renderSongItem = useCallback(
    ({ item, index }: { item: NewSong; index: number }) => (
      <TouchableOpacity
        style={styles.songItem}
        onPress={() => handlePlaySong(item, index)}
        activeOpacity={0.7}
      >
        <View style={styles.songNumberContainer}>
          <Text style={styles.songNumber}>{index + 1}</Text>
        </View>

        <SongImage
          imageUrl={item.image || item.artwork}
          artistName={item.artist}
          size={50}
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
            onPress={() => handlePlaySong(item, index)}
          >
            <Ionicons name="play-circle" size={28} color="#1DB954" />
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    ),
    [],
  );

  // ✅ تحويل المدة إلى ثواني
  const convertDurationToSeconds = useCallback((duration: string): number => {
    if (!duration) return 300;
    const parts = duration.split(":");
    if (parts.length === 2) {
      const mins = parseInt(parts[0], 10);
      const secs = parseInt(parts[1], 10);
      return mins * 60 + secs;
    }
    return parseInt(duration, 10) || 300;
  }, []);

  // ✅ تشغيل أغنية
  const handlePlaySong = useCallback(
    (song: NewSong, index: number) => {
      if (!song.path) {
        ToastAndroid.show("لا يمكن تشغيل هذه الأغنية", ToastAndroid.SHORT);
        return;
      }

      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

      const playlist = allSongs.map((s) => ({
        id: s.id,
        title: s.title,
        artist: s.artist,
        artwork: s.image || s.artwork,
        backgroundColor: s.backgroundColor || "#1DB954",
        duration: convertDurationToSeconds(s.duration),
        url: s.path,
      }));

      playSong(
        {
          id: song.id,
          title: song.title,
          artist: song.artist,
          artwork: song.image || song.artwork,
          backgroundColor: song.backgroundColor || "#1DB954",
          duration: convertDurationToSeconds(song.duration),
          url: song.path,
        },
        "new-songs",
        playlist,
      );

      ToastAndroid.show(`تشغيل: ${song.title}`, ToastAndroid.SHORT);
    },
    [allSongs, playSong, convertDurationToSeconds],
  );

  // ✅ تشغيل عشوائي
  const handleShuffleAll = useCallback(() => {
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
      handlePlaySong(shuffled[0], 0);
    }
    setTimeout(() => setIsShuffling(false), 500);
  }, [allSongs, handlePlaySong]);

  // ✅ عرض المزيد
  const loadMore = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (displayCount + 12 <= allSongs.length) {
      setDisplayCount((prev) => prev + 12);
    } else {
      setDisplayCount(allSongs.length);
    }
  }, [displayCount, allSongs.length]);

  // ✅ تنسيق المدة
  const formatDuration = useCallback((duration: string): string => {
    if (!duration) return "0:00";
    if (duration.includes(":")) return duration;
    const mins = parseInt(duration);
    return `${mins}:00`;
  }, []);

  // ✅ الأغاني المعروضة
  const displayedSongs = useMemo(() => {
    return allSongs.slice(0, displayCount);
  }, [allSongs, displayCount]);

  const hasMore = displayCount < allSongs.length;

  // ✅ حالة التحميل
  if ((albumsLoading || loading) && allSongs.length === 0) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#1DB954" />
        <Text style={styles.loadingText}>جاري تحميل الأغاني الجديدة...</Text>
      </View>
    );
  }

  // ✅ حالة الخطأ
  if (error && allSongs.length === 0) {
    return (
      <View style={styles.centerContainer}>
        <Ionicons name="alert-circle-outline" size={48} color="#FF4444" />
        <Text style={styles.errorText}>{error}</Text>
        <TouchableOpacity style={styles.retryButton} onPress={fetchNewSongs}>
          <Text style={styles.retryButtonText}>حاول مرة أخرى</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // ✅ حالة عدم وجود بيانات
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

  // ✅ رأس القائمة
  const HeaderComponent = () => (
    <LinearGradient
      colors={["#1DB954", "#121212"]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.header}
    >
      <View style={styles.headerContent}>
        <Text style={styles.headerTitle}>🎵 أغاني جديدة</Text>
        <Text style={styles.headerSubtitle}>
          {allSongs.length} أغنية • أحدث الإصدارات
        </Text>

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

  return (
    <View style={styles.container}>
      <FlatList
        data={displayedSongs.slice(0, 5)}
        keyExtractor={(item, index) => `${item.id}-${index}`}
        renderItem={renderSongItem}
        ListHeaderComponent={HeaderComponent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={fetchNewSongs}
            tintColor="#1DB954"
          />
        }
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
        ListFooterComponent={
          hasMore ? (
            <TouchableOpacity onPress={loadMore} style={styles.loadMoreButton}>
              <Text style={styles.loadMoreText}>
                تحميل المزيد ({allSongs.length - displayCount} متبقية)
              </Text>
            </TouchableOpacity>
          ) : null
        }
      />
      {displayedSongs.length > 5 && (
        <TouchableOpacity
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            setTimeout(() => {
              router.push("/all-new-songs");
            });
          }}
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
            borderBottomWidth: 1,
            borderBottomColor: "#333",
            marginTop: spacing.sm,
            paddingTop: spacing.sm,
            paddingBottom: spacing.lg,
          }}
        >
          <Ionicons
            name="chevron-forward"
            size={fontSize.md}
            color="#fff"
            style={{ marginLeft: 8 }}
          />
          <Text style={{ color: "#fff", fontSize: fontSize.md }}>
            عرض {displayedSongs.length - 5} أغنية أخرى
          </Text>
        </TouchableOpacity>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#121212",
  },
  listContent: {
    paddingBottom: spacing.xl,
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
    marginTop: spacing.md,
  },
  emptyText: {
    fontSize: fontSize.md,
    color: "#888",
    textAlign: "center",
    marginTop: spacing.md,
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
  songItem: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#282828",
    marginHorizontal: spacing.md,
    marginVertical: spacing.xs,
    padding: spacing.sm,
    borderRadius: 12,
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
  thumbnailContainer: {
    position: "relative",
    marginRight: spacing.md,
    overflow: "hidden",
    backgroundColor: "#333",
  },
  thumbnail: {
    backgroundColor: "#333",
  },
  imageLoadingOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.5)",
    zIndex: 1,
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
  loadMoreButton: {
    alignItems: "center",
    paddingVertical: spacing.md,
    marginHorizontal: spacing.md,
    backgroundColor: "#2a2a2a",
    borderRadius: 12,
    marginTop: spacing.sm,
    marginBottom: spacing.md,
  },
  loadMoreText: {
    color: "#fff",
    fontSize: fontSize.md,
    fontWeight: "600",
  },
});

export default NewSongsScreen;
