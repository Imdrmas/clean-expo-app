// AllSongsOfDayScreen.tsx
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect } from "@react-navigation/native";
import * as Haptics from "expo-haptics";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import React, { useCallback, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  ToastAndroid,
  TouchableOpacity,
  View,
} from "react-native";
import { useAlbums } from "../../context/AlbumContext";
import { useAudio } from "../../context/AudioContext";
import { fontSize, spacing } from "../../utils/responsive";
import { admobService } from "@/src/services/AdMobService";
import AppBanner from "../ads/AppBanner";

interface SongOfDay {
  id: string;
  title: string;
  artist?: string;
  path: string;
  duration: string;
  image?: string;
  backgroundColor?: string;
  description?: string;
  dayOfWeek?: string;
}

interface DayMood {
  ar: string[];
  en: string;
  colors: string[];
}

const dayMoods: Record<string, DayMood> = {
  Monday: {
    ar: ["بداية الأسبوع بحماس", "انطلاقة مليئة بالطاقة", "يوم جديد بروح قوية"],
    en: "Energetic start",
    colors: ["#FF3E6C", "#FF6F3C", "#FFB86B"],
  },
  Tuesday: {
    ar: ["تركيز وإنتاجية", "إنجاز بثقة وثبات", "يوم للعمل بذكاء"],
    en: "Productive focus",
    colors: ["#3A86FF", "#2EC4B6", "#1B9AAA"],
  },
  Wednesday: {
    ar: ["توازن وهدوء", "راحة وسط الأسبوع", "انسجام داخلي وصفاء"],
    en: "Balance & calm",
    colors: ["#A0C4FF", "#BDB2FF", "#B5EAD7"],
  },
  Thursday: {
    ar: ["نشاط وحيوية", "طاقة إيجابية متجددة", "يوم مليء بالحركة"],
    en: "Active & vibrant",
    colors: ["#06D6A0", "#FFD166", "#FF7B54"],
  },
  Friday: {
    ar: ["استرخاء وسعادة", "راحة ونهاية جميلة", "يوم خفيف ومريح"],
    en: "Relax & happy",
    colors: ["#FFD166", "#FFE29A", "#F4A261"],
  },
  Saturday: {
    ar: ["مرح وتسلية", "أجواء ممتعة وخفيفة", "يوم للضحك والاستمتاع"],
    en: "Fun & entertainment",
    colors: ["#9B5DE5", "#F15BB5", "#FEE440"],
  },
  Sunday: {
    ar: ["تأمل واستعداد", "هدوء وبداية جديدة", "ترتيب الأفكار للأسبوع"],
    en: "Reflection & ready",
    colors: ["#98D8C8", "#A0C4FF", "#6C5B7B"],
  },
};

const AllSongsOfDayScreen = () => {
  const router = useRouter();
  const [songsOfDay, setSongsOfDay] = useState<SongOfDay[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [imageErrors] = useState<Record<string, boolean>>({});
  const [currentMood, setCurrentMood] = useState<{ ar: string; color: string }>(
    { ar: "", color: "#FFA500" },
  );

  const placeholderImage = "https://i.postimg.cc/QxWMzf4j/icon.png";
  const { playSong } = useAudio();
  const { albums, loading: albumsLoading } = useAlbums();

  // Get current day of week
  const getCurrentDayInfo = () => {
    const days = [
      { en: "Sunday", ar: "الأحد" },
      { en: "Monday", ar: "الإثنين" },
      { en: "Tuesday", ar: "الثلاثاء" },
      { en: "Wednesday", ar: "الأربعاء" },
      { en: "Thursday", ar: "الخميس" },
      { en: "Friday", ar: "الجمعة" },
      { en: "Saturday", ar: "السبت" },
    ];

    const today = new Date();
    const dayIndex = today.getDay();
    const dayEn = days[dayIndex].en;
    const dayAr = days[dayIndex].ar;
    const mood = dayMoods[dayEn] || {
      ar: ["أغاني مميزة"],
      colors: ["#FFA500"],
    };

    const moodText = Array.isArray(mood.ar)
      ? mood.ar[Math.floor(Math.random() * mood.ar.length)]
      : mood.ar;

    const colorArr = mood.colors;
    const color = colorArr[Math.floor(Math.random() * colorArr.length)];

    return {
      en: dayEn,
      ar: dayAr,
      mood: moodText,
      color: color,
      fullDate: today.toLocaleDateString("ar-EG", {
        year: "numeric",
        month: "long",
        day: "numeric",
      }),
    };
  };

  const getGreeting = () => {
    const now = new Date();
    const hours = now.getHours();

    if (hours >= 4 && hours < 12) {
      return "صباح الخير";
    } else if (hours >= 12 && hours < 17) {
      return "نهارك سعيد";
    } else if (hours >= 17 && hours < 20) {
      return "مساء الخير";
    } else {
      return "مساء النور";
    }
  };

  // Extract all songs from albums
  const extractAllSongs = useCallback((albumsData: any[]): SongOfDay[] => {
    const allSongsArray: SongOfDay[] = [];

    albumsData.forEach((album: any) => {
      if (
        album.tracks &&
        Array.isArray(album.tracks) &&
        album.tracks.length > 0
      ) {
        album.tracks.forEach((track: any, idx: number) => {
          if (track && track.title) {
            allSongsArray.push({
              id: track.id || `song-${idx}`,
              title: track.title || "بدون عنوان",
              artist: track.artist || album.artist || "فنان",
              path: track.path || track.url,
              duration: track.duration || "0:00",
              image: track.image || album.image,
              backgroundColor: album.backgroundColor,
              description: `أغنية من ${album.title || album.source || "الأرشيف"}`,
            });
          }
        });
      }
    });

    return allSongsArray;
  }, []);

  const fetchMusicOfTheDay = useCallback(() => {
    try {
      setLoading(true);
      setError(null);

      const dayInfo = getCurrentDayInfo();
      setCurrentMood({ ar: dayInfo.mood, color: dayInfo.color });

      if (!albums || albums.length === 0) {
        console.log("❌ No albums data available");
        setError("لا توجد بيانات");
        setSongsOfDay([]);
        setLoading(false);
        return;
      }

      const allSongsArray = extractAllSongs(albums);

      if (allSongsArray.length === 0) {
        setError(`لا توجد أغاني لعرضها`);
        setSongsOfDay([]);
        setLoading(false);
        return;
      }

      // Randomly select 20 songs for the day
      const shuffled = [...allSongsArray];
      for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
      }

      const dailySongs = shuffled.slice(0, 20);
      console.log(`✅ Selected ${dailySongs.length} songs for ${dayInfo.ar}`);

      setSongsOfDay(dailySongs);
    } catch (err: any) {
      console.error("❌ Error:", err);
      setError(err.message || "فشل تحميل البيانات");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [albums, extractAllSongs]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchMusicOfTheDay();
  }, [fetchMusicOfTheDay]);

  useFocusEffect(
    useCallback(() => {
      if (!albumsLoading && albums.length > 0) {
        fetchMusicOfTheDay();
      }
    }, [fetchMusicOfTheDay, albumsLoading, albums.length]),
  );

  const handlePlaySong = (song: SongOfDay, queue: SongOfDay[]) => {
    console.log("🎵 Playing song:", song.title);
    ToastAndroid.show(`تشغيل: ${song.title}`, ToastAndroid.SHORT);

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    playSong(
      {
        id: song.id,
        title: song.title,
        artist: song.artist,
        artwork: song.image,
        backgroundColor: song.backgroundColor || currentMood.color,
        duration: convertDurationToSeconds(song.duration),
        url: song.path,
      },
      undefined,
      queue.map((s) => ({
        id: s.id,
        title: s.title,
        artist: s.artist,
        artwork: s.image,
        backgroundColor: s.backgroundColor || currentMood.color,
        duration: convertDurationToSeconds(s.duration),
        url: s.path,
      })),
    );
  };

  const handlePlayAll = () => {
    if (songsOfDay.length === 0) return;
    handlePlaySong(songsOfDay[0], songsOfDay);
  };

  const handleShufflePlay = () => {
    if (songsOfDay.length === 0) return;
    const shuffled = [...songsOfDay];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    handlePlaySong(shuffled[0], shuffled);
  };

  const convertDurationToSeconds = (
    duration: string | undefined | null,
  ): number => {
    if (!duration || typeof duration !== "string") return 300;
    const parts = duration.split(":");
    if (parts.length === 2) {
      const mins = parseInt(parts[0], 10);
      const secs = parseInt(parts[1], 10);
      return mins * 60 + secs;
    }
    const asNumber = parseInt(duration, 10);
    return isNaN(asNumber) ? 300 : asNumber;
  };

  const formatDuration = (duration: string): string => duration;

  const getImageUrl = (song: SongOfDay): string => {
    if (imageErrors[song.id]) {
      return placeholderImage;
    }

    const imageUrl = song.image;
    if (imageUrl && typeof imageUrl === "string" && imageUrl.trim() !== "") {
      if (imageUrl.startsWith("http://") || imageUrl.startsWith("https://")) {
        return imageUrl;
      }
    }

    const encodedArtist = encodeURIComponent(song?.artist || "فنان");
    return `https://ui-avatars.com/api/?name=${encodedArtist}&background=${currentMood.color.substring(1)}&color=fff&size=200&bold=true&length=2`;
  };

  if ((albumsLoading || loading) && songsOfDay.length === 0) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator
          size="large"
          color={currentMood.color || "#FFA500"}
        />
        <Text style={styles.loadingText}>جاري تحميل أغاني اليوم...</Text>
      </View>
    );
  }

  if (error && songsOfDay.length === 0) {
    return (
      <View style={styles.centerContainer}>
        <Ionicons name="alert-circle-outline" size={48} color="#FF4444" />
        <Text style={styles.errorText}>{error}</Text>
        <TouchableOpacity
          style={styles.retryButton}
          onPress={fetchMusicOfTheDay}
        >
          <Text style={styles.retryButtonText}>حاول مرة أخرى</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const HeaderComponent = () => {
    const dayInfo = getCurrentDayInfo();
    const greeting = getGreeting();

    return (
      <LinearGradient
        colors={[dayInfo.color, dayInfo.color + "CC", "#121212"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.header}
      >
        <View style={styles.headerContent}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => router.back()}
          >
            <Ionicons name="arrow-back" size={24} color="#fff" />
          </TouchableOpacity>

          <View style={styles.dayBadge}>
            <Ionicons name="calendar" size={20} color={dayInfo.color} />
            <Text style={styles.dayBadgeText}>{dayInfo.fullDate}</Text>
          </View>

          <Text style={styles.greeting}>{greeting}</Text>
          <Text style={styles.dayTitle}>{dayInfo.ar}</Text>
          <Text style={styles.daySubtitle}>{dayInfo.mood}</Text>

          <View style={styles.statsContainer}>
            <View style={styles.statItem}>
              <Ionicons name="musical-notes" size={18} color="#fff" />
              <Text style={styles.statNumber}>{songsOfDay.length}</Text>
              <Text style={styles.statLabel}>أغنية</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Ionicons name="time-outline" size={18} color="#fff" />
              <Text style={styles.statNumber}>
                {Math.floor(
                  songsOfDay.reduce(
                    (acc, s) => acc + convertDurationToSeconds(s.duration),
                    0,
                  ) / 60,
                )}
              </Text>
              <Text style={styles.statLabel}>دقيقة</Text>
            </View>
          </View>

          <View style={styles.buttonContainer}>
            <TouchableOpacity
              style={[styles.playAllButton, { backgroundColor: dayInfo.color }]}
              onPress={handlePlayAll}
            >
              <Ionicons name="play-circle" size={24} color="#121212" />
              <Text style={styles.playAllText}>تشغيل الكل</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.shuffleButton, { borderColor: dayInfo.color }]}
              onPress={handleShufflePlay}
            >
              <Ionicons name="shuffle" size={20} color={dayInfo.color} />
              <Text style={[styles.shuffleText, { color: dayInfo.color }]}>
                تشغيل عشوائي
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </LinearGradient>
    );
  };

  const renderSongItem = ({
    item,
    index,
  }: {
    item: SongOfDay;
    index: number;
  }) => (
    <TouchableOpacity
      style={styles.songItem}
      onPress={() => handlePlaySong(item, songsOfDay)}
      activeOpacity={0.7}
    >
      <View style={styles.songNumberContainer}>
        <Text
          style={[styles.songNumber, { color: currentMood.color || "#FFA500" }]}
        >
          {index + 1}
        </Text>
      </View>

      <Image
        source={{ uri: getImageUrl(item) }}
        style={styles.thumbnail}
        contentFit="cover"
        cachePolicy="memory-disk"
        transition={200}
      />

      <View style={styles.songInfo}>
        <Text style={styles.songTitle} numberOfLines={1}>
          {item.title}
        </Text>
        <Text style={styles.songArtist} numberOfLines={1}>
          {item.artist}
        </Text>
        {item.description && (
          <Text
            style={[
              styles.songDescription,
              { color: currentMood.color || "#FFA500" },
            ]}
            numberOfLines={1}
          >
            {item.description}
          </Text>
        )}
      </View>

      <View style={styles.songActions}>
        <Text style={styles.duration}>{formatDuration(item.duration)}</Text>
        <TouchableOpacity
          style={styles.playButton}
          onPress={() => handlePlaySong(item, songsOfDay)}
        >
          <Ionicons
            name="play-circle"
            size={28}
            color={currentMood.color || "#FFA500"}
          />
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <FlatList
        data={songsOfDay}
        keyExtractor={(item) => item.id}
        renderItem={renderSongItem}
        ListHeaderComponent={HeaderComponent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={currentMood.color || "#FFA500"}
          />
        }
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
        initialNumToRender={10}
        maxToRenderPerBatch={10}
        windowSize={10}
        removeClippedSubviews={true}
        updateCellsBatchingPeriod={50}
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
    marginBottom: spacing.xl,
    paddingBottom: spacing.md,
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
  },
  retryButton: {
    backgroundColor: "#FFA500",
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
  backButton: {
    position: "absolute",
    left: spacing.lg,
    top: spacing.md,
    zIndex: 1,
  },
  dayBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.15)",
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: 20,
    gap: spacing.xs,
    marginBottom: spacing.md,
    marginTop: spacing.lg,
  },
  dayBadgeText: {
    fontSize: fontSize.sm,
    color: "#fff",
  },
  greeting: {
    fontSize: fontSize.md,
    color: "rgba(255,255,255,0.9)",
    marginBottom: spacing.xs,
  },
  dayTitle: {
    fontSize: 42,
    fontWeight: "bold",
    color: "#fff",
    marginBottom: spacing.xs,
  },
  daySubtitle: {
    fontSize: fontSize.md,
    color: "rgba(255,255,255,0.8)",
    marginBottom: spacing.md,
  },
  statsContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.3)",
    borderRadius: 20,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    marginBottom: spacing.md,
  },
  statItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
  },
  statNumber: {
    fontSize: fontSize.md,
    fontWeight: "bold",
    color: "#fff",
  },
  statLabel: {
    fontSize: fontSize.xs,
    color: "rgba(255,255,255,0.8)",
  },
  statDivider: {
    width: 1,
    height: 20,
    backgroundColor: "rgba(255,255,255,0.3)",
    marginHorizontal: spacing.md,
  },
  buttonContainer: {
    flexDirection: "row",
    gap: spacing.md,
    marginTop: spacing.sm,
  },
  playAllButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: 30,
    gap: spacing.sm,
  },
  playAllText: {
    fontSize: fontSize.md,
    fontWeight: "bold",
    color: "#121212",
  },
  shuffleButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: 30,
    gap: spacing.sm,
    borderWidth: 1,
  },
  shuffleText: {
    fontSize: fontSize.md,
    fontWeight: "bold",
  },
  songItem: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#1e1e1e",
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
  songDescription: {
    fontSize: fontSize.xs,
    marginTop: 2,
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

export default AllSongsOfDayScreen;
