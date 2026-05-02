// Replace 'your-source-name' and 'YourType' as needed
// HomeScreen.tsx
import { useRouter, type Href } from "expo-router";
import * as StoreReview from "expo-store-review";
import React, { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Image,
  Linking,
  Platform,
  Share,
  StyleSheet,
  Text,
  ToastAndroid,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { CategoriesSection } from "../components/home/CategoriesSection";
import { DetailsPreview } from "../components/home/DetailsPreview";
import { HeroSection } from "../components/home/HeroSection";
import { RecentTrackCard } from "../components/home/RecentTrackCard";
import { SectionHeader } from "../components/home/SectionHeader";
import { ShareSection } from "../components/home/ShareSection";
import { ThemedText } from "../components/ThemedText";
import { ThemedView } from "../components/ThemedView";
import { useAudio } from "../context/AudioContext";

import { useResponsive } from "../hooks/useResponsive";
import { getStatusBarHeight, spacing } from "../utils/responsive";

import { Ionicons, MaterialIcons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import CategoryFilter from "../components/home/CategoryFilter";
import { HeaderSection } from "../components/home/HeaderSection";
import Colors from "../constants/Colors";

import SocialMediaScreen from "../components/home/SocialMediaScreen";
import BannerAd1 from "./ads/BannerAd1";
import BannerAd3 from "./ads/BannerAd3";
import ArchiveScreen from "./ArchiveScreen";
import FloatingQuickActions from "./FloatingQuickActions";
import AlbumsListScreen from "./home/AbuelsidScreen";
import EightiesGenerationScreen from "./home/EightiesGenerationScreen";
import ElHagibaScreen from "./home/ElhagibaScreen";
import ElhootScreen from "./home/ElhootScreen";
import FirstGenerationScreen from "./home/FirstGenerationScreen";
import GirlsSongsScreen from "./home/GirlsSongsScreen";
import KordofanSongsScreen from "./home/KordofanSongsScreen";
import MadihScreen from "./home/MadihScreen";
import MiscellaneousScreen from "./home/MiscellaneousScreen";
import MusicAndMusicScreen from "./home/MusicAndMusicScreen";
import PatRapSudanScreen from "./home/RapSudanScreen";
import TambourScreen from "./home/TambourScreen";
import YoungArtistsScreen from "./home/YoungArtistsScreen";
import MusicOfTheDayScreen from "./MusicOfTheDayScreen";
import NewSongsScreen from "./NewSongsScreen";

// ✅ Import du contexte
import AsyncStorage from "@react-native-async-storage/async-storage";
import { LinearGradient } from "expo-linear-gradient";
import { LoadingSkeleton } from "../components/LoadingSkeleton";
import { useAlbums } from "../context/AlbumContext";
import { Album } from "../types/album";
import BannerAd10 from "./ads/BannerAd10";
import BannerAd9 from "./ads/BannerAd9";
import { ReusableImageCard } from "./cards/ReusableImageCard";
import RandomItemsScreen3 from "./RandomItemsScreen3";

const youngArtistsData = [
  {
    id: "young-1",
    imageUrl: "https://i.postimg.cc/KvYt2k0q/elhoot-awd.png",
    route: "/elhootawd",
    title: "محمود عبد العزيز",
    description: "أغاني عود",
    cardHeight: 300,
    active: true,
    order: 1,
    category: "young",
  },
  {
    id: "young-2",
    imageUrl: "https://i.postimg.cc/Jz66FLML/naderkhader.jpg",
    route: "/naderkhader",
    title: "نادر خضر",
    description: "جميع اغاني حبيبو",
    cardHeight: 300,
    active: true,
    order: 2,
    category: "young",
  },
  {
    id: "young-3",
    imageUrl: "https://i.postimg.cc/pL14cjsM/moataz-sabahi.jpg",
    route: "/moataz-sabahi",
    title: "معتز صبحي",
    description: "جميع اغاني القيصر",
    cardHeight: 300,
    active: true,
    order: 3,
    category: "young",
  },
  {
    id: "young-4",
    imageUrl: "https://i.postimg.cc/L5G3g5ty/taha%20suleiman.jpg",
    route: "/taha-suleiman",
    title: "طه سليمان",
    description: "جميع اغاني االسلطان",
    cardHeight: 300,
    active: true,
    order: 4,
    category: "young",
  },
];

const womenArtistsData = [
  {
    id: "women-1",
    imageUrl: "https://i.postimg.cc/901G9tXM/insaf-madany.jpg",
    route: "/insaf-madany",
    title: "انصاف مدني",
    description: "جميع اغاني الملكة",
    cardHeight: 400,
    active: false,
    order: 5,
    category: "women",
  },
  {
    id: "women-2",
    imageUrl: "https://i.postimg.cc/0QvCTNbz/nada-qalaa.jpg",
    route: "/nada-qalaa",
    title: "ندى القلعة",
    description: "جميع اغاني ندى",
    cardHeight: 400,
    active: false,
    order: 6,
    category: "women",
  },
  {
    id: "women-3",
    imageUrl: "https://i.postimg.cc/26358Qbq/eman-elshrif.jpg",
    route: "/eman-elshrif",
    title: "إيمان الشريف",
    description: "جميع اغاني إيمان",
    cardHeight: 400,
    active: false,
    order: 7,
    category: "women",
  },
];

const giantsArtistsData = [
  {
    id: "giants-1",
    imageUrl: "https://i.postimg.cc/wTtjKZhV/Muhammadal-Amin.png",
    route: "/muhammad-al-amin",
    title: "محمد الأمين",
    description: "جميع اغاني الباشكاتب",
    cardHeight: 300,
    active: true,
    order: 8,
    category: "giants",
  },
  {
    id: "giants-2",
    imageUrl: "https://i.postimg.cc/Vv92jt5L/wardi.png",
    route: "/mohammed-wardi",
    title: "وردي",
    description: "جميع اغاني فنان افريقيا",
    cardHeight: 300,
    active: true,
    order: 9,
    category: "giants",
  },
  {
    id: "giants-3",
    imageUrl: "https://i.postimg.cc/G3TH4RJN/Al-Kabli.png",
    route: "/al-kabli",
    title: "الكابلي",
    description: "جميع اغاني الموسيقار الكابلي",
    cardHeight: 300,
    active: true,
    order: 10,
    category: "giants",
  },
];

const HomeScreen = () => {
  const [recent, setRecent] = useState<any[]>([]);
  const [isNavigating, setIsNavigating] = useState(false);
  const router = useRouter();

  // Section visibility animation
  const [visibleSections, setVisibleSections] = useState({
    hero: true,
    music: true,
    newSongs: true,
    youngArtists: true,
  });

  useEffect(() => {
    const t1 = setTimeout(() => {
      setVisibleSections((s) => ({ ...s, music: true }));
    }, 200);

    const t2 = setTimeout(() => {
      setVisibleSections((s) => ({ ...s, newSongs: true }));
    }, 400);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, []);

  const { currentSong, isPlaying, playSong, togglePlayPause } = useAudio();
  const { scaleFont, spacing } = useResponsive();
  const [, setAlbum] = useState<any>(null);
  const [, setShuffledArtists] = useState<Album[]>([]);
  const [featured, setFeatured] = useState<any>(null);

  // ✅ Utilisation du contexte - PLUS D'APPELS FIREBASE ICI !
  const { albums, loading } = useAlbums();

  // Use static data directly instead of from context
  const youngCards = youngArtistsData;
  const womenCards = womenArtistsData;
  const giantsCards = giantsArtistsData;

  useEffect(() => {
    youngCards.forEach((item) => {
      Image.prefetch(item.imageUrl);
    });
    womenCards.forEach((item) => {
      Image.prefetch(item.imageUrl);
    });
    giantsCards.forEach((item) => {
      Image.prefetch(item.imageUrl);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Track if component is mounted
  const isMounted = React.useRef(true);

  // Add this temporarily to HomeScreen useEffect to clear old cache
  useEffect(() => {
    const clearCache = async () => {
      await AsyncStorage.removeItem("@music_app_albums");
      await AsyncStorage.removeItem("@music_app_cards");
      await AsyncStorage.removeItem("@music_app_date");
    };
    clearCache();
  }, []);

  useEffect(() => {
    isMounted.current = true;
    return () => {
      isMounted.current = false;
    };
  }, []);

  // ✅ Met à jour les albums aléatoires quand les données arrivent
  useEffect(() => {
    if (albums.length > 0 && isMounted.current) {
      // 🔀 Shuffle (Fisher-Yates) pour les artistes
      const shuffled = [...albums];
      for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
      }
      setShuffledArtists(shuffled.slice(0, 8));

      // 🎯 Choisir un album en vedette
      if (albums.length === 1) {
        setAlbum(albums[0]);
        setFeatured(albums[0]);
      } else {
        const randomIndex = Math.floor(Math.random() * albums.length);
        setFeatured(albums[randomIndex]);
        setAlbum(albums[randomIndex]);
      }
    }
  }, [albums]);

  // Track recently played songs dynamically
  useEffect(() => {
    if (!currentSong) {
      return; // Skip if no song
    }

    setRecent((prev) => {
      // Check if song already exists at the top of the list
      if (prev.length > 0 && prev[0]?.id === currentSong.id) {
        return prev; // Already at top, no need to update
      }

      // Check if song already exists in recent list
      const exists = prev.some((song) => song.id === currentSong.id);

      if (exists) {
        // Move to top if already exists
        const filtered = prev.filter((song) => song.id !== currentSong.id);
        return [currentSong, ...filtered].slice(0, 20);
      } else {
        // Add new song to top
        return [currentSong, ...prev].slice(0, 20);
      }
    });
  }, [currentSong?.id, currentSong]);

  useEffect(() => {
    if (albums.length > 0) {
      // Prefetch all album images
      const imageUrls = albums.map((album) => album.image).filter((url) => url);
      imageUrls.forEach((url) => {
        Image.prefetch(url as any);
      });
    }
  }, [albums]);

  /* -------------------- AUDIO -------------------- */

  const createSongObject = (track: any, album: any, index: number) => ({
    id: track.id || `${album.id}-${index}`,
    title: track.title,
    artist: album.artist,
    album: album.title,
    duration: track.duration,
    url: track.path,
    path: track.path,
    artwork: album.image,
    poet: track.poet,
    composition: track.composition,
    backgroundColor: track.backgroundColor || album.backgroundColor || null,
  });

  // Create all tracks from albums (with optional filtering by source)
  const allTracks = useMemo(() => {
    let filteredAlbums = albums;

    // Option: Filter by source (e.g., "archive", "rap-sudan", "new-songs-1")
    // filteredAlbums = albums.filter(album => album.source === "your-source");

    return filteredAlbums.flatMap((album: any) =>
      (album.tracks || []).map((track: any, idx: number) =>
        createSongObject(track, album, idx),
      ),
    );
  }, [albums]);

  // Remove any other loading conditions that might conflict
  const handlePlaySong = async (track: any, album: any, index: number) => {
    setIsNavigating(true);

    try {
      const song = createSongObject(track, album, index);

      const songs = album.tracks.map((t: any, i: number) =>
        createSongObject(t, album, i),
      );

      await playSong(song, undefined, songs);
    } finally {
      setIsNavigating(false);
    }
  };

  const playFromAlbum = async (album: any) => {
    if (!album?.tracks?.length) return;

    await handlePlaySong(album.tracks[0], album, 0);
  };

  const handleFeaturedPlay = async () => {
    if (!featured) return;

    if (currentSong?.album === featured.title) {
      await togglePlayPause();
      return;
    }

    await playFromAlbum(featured);
  };

  const playRecentTrack = (item: any) => {
    const album = albums.find((a: any) => a.title === item.album);

    if (album) {
      const track =
        album.tracks.find((t: any) => t.title === item.title) ||
        album.tracks[0];

      handlePlaySong(track, album, 0);
    }
  };

  const handleShare = async () => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      await Share.share({
        message:
          "تطبيق نغم السودان – استمع لأجمل الأغاني السودانية، مع كلمات الأغاني، الفيديوهات، والصور في مكان واحد.",
        url: "https://play.google.com/store/apps/details?id=com.sudantunes.issam",
        title: "تطبيق نغم السودان",
      });
    } catch (error) {
      console.error("Error sharing:", error);
    }
  };

  const handleRateApp = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    try {
      // تحقق مما إذا كان طلب المراجعة داخل التطبيق ممكن
      const isAvailable = await StoreReview.isAvailableAsync();
      if (isAvailable) {
        await StoreReview.requestReview();
        return;
      }

      // إذا لم يكن متاح، افتح رابط المتجر مباشرة
      const url =
        Platform.OS === "android"
          ? "https://play.google.com/store/apps/details?id=com.sudantunes.issam"
          : "itms-apps://itunes.apple.com/app/idYOUR_APP_ID"; // ضع App Store ID الصحيح هنا

      const supported = await Linking.canOpenURL(url);
      if (supported) {
        await Linking.openURL(url);
      } else {
        if (Platform.OS === "android") {
          ToastAndroid.show(
            "لا يمكن فتح رابط المتجر. تأكد من تثبيت المتجر على جهازك.",
            ToastAndroid.LONG,
          );
        }
      }
    } catch (error) {
      console.log("Error opening store or requesting review:", error);
      if (Platform.OS === "android") {
        ToastAndroid.show(
          "حدث خطأ أثناء محاولة فتح المتجر أو طلب المراجعة.",
          ToastAndroid.LONG,
        );
      }
    }
  };

  /* -------------------- UI -------------------- */

  // Get status bar height
  const statusBarHeight = getStatusBarHeight();
  const CATEGORY_FILTER_HEIGHT = 60; // Adjust if you change CategoryFilter height

  // Add shuffle and play all handlers
  const handleShuffle = () => {
    if (allTracks.length === 0) return;
    const shuffled = allTracks
      .map((track: any) => ({ track, sort: Math.random() }))
      .sort((a: any, b: any) => a.sort - b.sort)
      .map(({ track }: { track: any }) => track);
    const firstTrack = shuffled[0];
    if (firstTrack) {
      playSong(firstTrack, undefined, shuffled);
    }
  };

  const handlePlayAll = () => {
    if (allTracks.length === 0) return;
    const firstTrack = allTracks[0];
    playSong(firstTrack, undefined, allTracks);
  };

  // Show loading only on first load with no data
  if (loading && albums.length === 0) {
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

  // Show minimal loading indicator
  if (loading && albums.length === 0) {
    return (
      <SafeAreaView
        style={[
          styles.container,
          {
            backgroundColor: Colors.dark.background,
            justifyContent: "center",
            alignItems: "center",
          },
        ]}
      >
        <ActivityIndicator size="large" color={Colors.dark.tint} />
        <Text style={{ color: Colors.dark.textSecondary, marginTop: 16 }}>
          جاري تحميل المحتوى...
        </Text>
        <Text
          style={{
            color: Colors.dark.textTertiary,
            marginTop: 8,
            fontSize: 12,
          }}
        >
          قد يستغرق هذا بضع ثوانٍ...
        </Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: Colors.dark.background }]}
      edges={[]}
    >
      {/* Fixed CategoryFilter at the top */}
      <View
        style={{
          position: "absolute",
          top: statusBarHeight,
          left: 0,
          right: 0,
          zIndex: 10,
        }}
      >
        <CategoryFilter
          onCategoryChange={(cat) => console.log(cat)}
          fixedBelowStatusBar={true}
          spacing={{
            xs: 5,
            sm: 10,
            md: 20,
            lg: 30,
            xl: 40,
            xxl: 50,
          }}
          styles={{
            filterOptions: { marginBottom: 10 },
            filterItem: { borderRadius: 25 },
          }}
        />
      </View>

      <FlatList
        data={[]}
        keyExtractor={() => Math.random().toString()}
        ListHeaderComponent={
          <>
            <View
              style={{
                paddingHorizontal: spacing.md,
                paddingTop:
                  spacing.sm + statusBarHeight + CATEGORY_FILTER_HEIGHT,
              }}
            >
              {visibleSections.hero && (
                <HeroSection
                  featured={featured}
                  currentSong={currentSong}
                  isPlaying={isPlaying}
                  onPlay={handleFeaturedPlay}
                />
              )}

              <HeaderSection username={"نغم السودان"} />
              {visibleSections.music && <MusicOfTheDayScreen />}

              {visibleSections.youngArtists && <YoungArtistsScreen />}

              <ElhootScreen />

              {/* First section - Young Artists */}
              <View style={{ marginTop: 20 }}>
                <Text style={styles.sectionTitle}>أفضل الفنانين الشباب</Text>
                {youngCards.map((card, index) => (
                  <ReusableImageCard
                    key={`${card.id}-young-${index}`}
                    imageUrl={card.imageUrl}
                    route={card.route}
                    cardHeight={card.cardHeight || 300}
                    title={card.title}
                    description={card.description}
                    marginTop={index === 0 ? 10 : 16}
                    marginBottom={16}
                  />
                ))}
              </View>

              <BannerAd1 />
              <SectionHeader
                title="تم الاستماع مؤخراً"
                seeAllText="المزيد"
                onSeeAll={() => {
                  setTimeout(() => {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    router.push("/recent-tracks" as Href);
                  });
                }}
              />
              <ThemedView
                style={[
                  styles.recentContainer,
                  {
                    backgroundColor: Colors.dark.background,
                    borderColor: Colors.dark.border,
                    borderRadius: scaleFont(16),
                    padding: spacing.sm,
                    marginBottom: spacing.lg,
                  },
                ]}
              >
                {recent.length > 0 ? (
                  <>
                    {recent.slice(0, 5).map((item, i) => (
                      <RecentTrackCard
                        key={`${item.id ?? "track"}-${item.path ?? "no-path"}-${i}`}
                        item={item}
                        onPlay={() => playRecentTrack(item)}
                      />
                    ))}

                    {recent.length > 5 && (
                      <TouchableOpacity
                        onPress={() => {
                          Haptics.impactAsync(
                            Haptics.ImpactFeedbackStyle.Light,
                          );
                          setTimeout(() => {
                            router.push("/recent-tracks" as Href);
                          });
                        }}
                        style={[
                          styles.viewMoreButton,
                          {
                            borderTopColor: Colors.dark.border,
                            marginTop: spacing.sm,
                            paddingTop: spacing.sm,
                          },
                        ]}
                      >
                        <Ionicons
                          name="arrow-back"
                          size={scaleFont(16)}
                          color={Colors.dark.text}
                        />
                        <ThemedText
                          type="arabic"
                          style={[
                            styles.viewMoreText,
                            {
                              color: Colors.dark.text,
                              fontSize: scaleFont(14),
                            },
                          ]}
                        >
                          عرض {recent.length - 5} أغنية أخرى
                        </ThemedText>
                      </TouchableOpacity>
                    )}
                  </>
                ) : (
                  <View style={styles.emptyContainer}>
                    <Ionicons
                      name="time-outline"
                      size={scaleFont(48)}
                      color={Colors.dark.icon}
                    />
                    <ThemedText
                      type="arabic"
                      style={[
                        styles.emptyText,
                        {
                          color: Colors.dark.icon,
                          fontSize: scaleFont(16),
                          marginTop: spacing.sm,
                        },
                      ]}
                    >
                      لا توجد أغاني حديثة
                    </ThemedText>
                    <ThemedText
                      type="arabic"
                      style={[
                        styles.emptySubText,
                        {
                          color: Colors.dark.icon,
                          fontSize: scaleFont(14),
                          opacity: 0.7,
                          marginTop: spacing.xs,
                        },
                      ]}
                    >
                      استمع إلى بعض الأغاني لتظهر هنا
                    </ThemedText>
                  </View>
                )}
              </ThemedView>
              <View>
                <View style={{ flex: 1 }}>
                  <NewSongsScreen />

                  <AlbumsListScreen />
                  <PatRapSudanScreen />

                  <GirlsSongsScreen />
                  {/* Second section - Women Artists */}
                  {womenCards.length > 0 && (
                    <View style={{ marginTop: 16 }}>
                      <Text style={styles.sectionTitle}>
                        أصوات نسائية لا تُنسى
                      </Text>
                      <View style={{ paddingBottom: 80 }}>
                        {womenCards.map((card, index) => (
                          <ReusableImageCard
                            key={`${card.id}-women-${index}`}
                            imageUrl={card.imageUrl}
                            route={card.route}
                            cardHeight={card.cardHeight || 400}
                            title={card.title}
                            description={card.description}
                            marginTop={index === 0 ? 0 : 16}
                            marginBottom={4}
                          />
                        ))}
                      </View>
                    </View>
                  )}
                  <MiscellaneousScreen />
                  <MusicAndMusicScreen />
                  <BannerAd9 />
                  <RandomItemsScreen3 />
                  <EightiesGenerationScreen />
                  <FirstGenerationScreen />

                  <View
                    style={[
                      styles.sectionDivider,
                      {
                        backgroundColor: Colors.dark.border,
                        marginTop: -spacing.lg - 30,
                        marginBottom: spacing.lg,
                      },
                    ]}
                  />
                  {/* Third section - Giants Artists */}
                  {giantsCards.length > 0 && (
                    <View style={{ marginTop: 16, marginHorizontal: 16 }}>
                      <Text style={styles.sectionTitle}>
                        عمالقة الفن السوداني
                      </Text>
                      {giantsCards.map((card, index) => (
                        <ReusableImageCard
                          key={`${card.id}-giants-${index}`}
                          imageUrl={card.imageUrl}
                          route={card.route}
                          cardHeight={card.cardHeight || 300}
                          title={card.title}
                          description={card.description}
                          marginTop={index === 0 ? 10 : 16}
                          marginBottom={16}
                        />
                      ))}
                    </View>
                  )}
                  <BannerAd10 />
                  <KordofanSongsScreen />
                  <TambourScreen />
                  <ElHagibaScreen />
                  <MadihScreen />
                  <ArchiveScreen />
                </View>

                <View
                  style={[
                    styles.sectionDivider,
                    { backgroundColor: Colors.dark.border, marginTop: -60 },
                  ]}
                />
                <BannerAd3 />
                <ShareSection />
                {featured && <DetailsPreview album={featured} />}
              </View>

              <View
                style={[
                  styles.sectionDivider,
                  {
                    backgroundColor: Colors.dark.border,
                    marginTop: 30,
                    marginBottom: spacing.lg,
                  },
                ]}
              />
              <SectionHeader
                title="أغاني عشوائية"
                seeAllText="عرض الكل"
                onSeeAll={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  router.push("/random-songs" as Href);
                }}
              />
              <CategoriesSection />
              <View
                style={[
                  styles.actionsContainer,
                  {
                    flexDirection: "row-reverse",
                    paddingHorizontal: spacing.md,
                    marginTop: spacing.lg,
                  },
                ]}
              >
                <TouchableOpacity
                  style={[
                    styles.actionButton,
                    styles.rateButton,
                    {
                      backgroundColor: Colors.dark.warning,
                      flexDirection: "row-reverse",
                    },
                  ]}
                  onPress={(e) => {
                    e.stopPropagation();
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    setTimeout(() => {
                      handleRateApp();
                    });
                  }}
                  activeOpacity={0.9}
                >
                  <MaterialIcons
                    name="star"
                    size={scaleFont(20)}
                    color={Colors.dark.buttonText}
                  />
                  <Text
                    style={[
                      styles.actionButtonText,
                      {
                        color: Colors.dark.buttonText,
                        fontSize: scaleFont(16),
                        marginHorizontal: spacing.xs,
                      },
                    ]}
                  >
                    تقييم التطبيق
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[
                    styles.actionButton,
                    styles.shareButton,
                    {
                      backgroundColor: Colors.dark.success,
                      flexDirection: "row-reverse",
                    },
                  ]}
                  onPress={(e) => {
                    e.stopPropagation();
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    setTimeout(() => {
                      handleShare();
                    });
                  }}
                  activeOpacity={0.9}
                >
                  <MaterialIcons
                    name="share"
                    size={scaleFont(20)}
                    color={Colors.dark.buttonText}
                  />
                  <Text
                    style={[
                      styles.actionButtonText,
                      {
                        color: Colors.dark.buttonText,
                        fontSize: scaleFont(16),
                        marginHorizontal: spacing.xs,
                      },
                    ]}
                  >
                    مشاركة التطبيق
                  </Text>
                </TouchableOpacity>
              </View>

              <SocialMediaScreen />
            </View>
          </>
        }
        renderItem={null}
        showsVerticalScrollIndicator={false}
        ListFooterComponent={<View style={{ height: 120 }} />}
      />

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

      {/* Single Floating Button (hidden when song is playing) */}
      {!isPlaying && (
        <FloatingQuickActions
          songs={allTracks}
          colors={Colors.dark}
          spacing={spacing}
          scaleFont={scaleFont}
          isCurrentSongInFilteredList={currentSong !== null}
          isPlaying={isPlaying}
          onShuffle={handleShuffle}
          onPlayAll={handlePlayAll}
          navigateToPlayer={true}
          position="bottom-right"
          offsetX={20}
          offsetY={20}
          buttonSize={56}
          animationDuration={300}
          backgroundColor={Colors.dark.tint + "cc"}
        />
      )}
    </SafeAreaView>
  );
};

/* -------------------- STYLES -------------------- */

const styles = StyleSheet.create({
  container: {
    flex: 1,
    marginBottom: 20,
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
  recentContainer: {
    borderRadius: 16,
    marginBottom: 20,
    borderWidth: 1,
    padding: 16,
  },
  albumList: {
    marginBottom: 20,
    paddingRight: 20,
  },
  sectionDivider: {
    height: 1,
    opacity: 0.5,
    marginHorizontal: 4,
  },
  photoList: {
    flexGrow: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 20,
  },
  photoCard: {
    borderRadius: 12,
    overflow: "hidden",
  },
  photoImageContainer: {
    width: "100%",
    height: "100%",
    position: "relative",
  },
  photoImage: {
    width: "100%",
    height: "100%",
  },
  photoOverlay: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: 40,
    justifyContent: "flex-end",
    alignItems: "flex-end",
    padding: 8,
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
  viewMoreButton: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    borderTopWidth: 1,
  },
  viewMoreText: {
    fontWeight: "600",
  },
  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 40,
  },
  emptyText: {
    fontWeight: "600",
    textAlign: "center",
  },
  emptySubText: {
    textAlign: "center",
  },
  actionsContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    marginTop: 20,
    marginBottom: 10,
  },
  actionButton: {
    flex: 0.48,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  rateButton: {
    backgroundColor: Colors.dark.warning,
  },
  shareButton: {
    backgroundColor: Colors.dark.success,
  },
  actionButtonText: {
    fontFamily: "Cairo_600SemiBold",
  },
  reminderContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderWidth: 1,
    padding: 16,
    borderRadius: 16,
    marginTop: 20,
  },
  reminderContent: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    gap: 10,
  },
  sectionTitle: {
    color: "#fff",
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 10,
    marginHorizontal: 16,
    marginTop: -spacing.lg,
  },
});

export default HomeScreen;
