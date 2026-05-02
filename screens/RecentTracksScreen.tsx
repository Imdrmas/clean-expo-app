// src/screens/RecentTracksScreen.tsx
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Haptics from "expo-haptics";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { router, useLocalSearchParams } from "expo-router";
import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  FlatList,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Colors from "../constants/Colors";
import { useAudio } from "../context/AudioContext";
import { useResponsive } from "../hooks/useResponsive";
import BannerAd6 from "./ads/BannerAd6";

const RecentTracksScreen = () => {
  const params = useLocalSearchParams();
  const { responsiveValue, scaleFont, spacing } = useResponsive();

  const { playSong, currentSong, isPlaying, togglePlayPause } = useAudio();
  const [recentTracks, setRecentTracks] = useState<any[]>([]);
  const [filteredTracks, setFilteredTracks] = useState<any[]>([]);
  const [filter, setFilter] = useState("all"); // 'all', 'artists', 'albums'
  const [searchQuery, setSearchQuery] = useState("");
  const recentTracksRef = useRef(recentTracks);

  const [, setHasError] = useState(false);
  const [, setIsLoading] = useState(true);

  // Responsive values
  const statNumberSize = scaleFont(
    responsiveValue({ phone: 24, tablet: 28, desktop: 32 }),
  );
  const headerTitleSize = scaleFont(
    responsiveValue({ phone: 18, tablet: 20, desktop: 22 }),
  );
  const trackImageSize = responsiveValue({
    phone: 52,
    tablet: 60,
    desktop: 70,
  });
  const artistAvatarSize = responsiveValue({
    phone: 52,
    tablet: 60,
    desktop: 70,
  });

  useEffect(() => {
    const loadRecentTracks = async () => {
      if (params.recent) {
        try {
          const parsedTracks = JSON.parse(params.recent as string);
          setRecentTracks(parsedTracks);
          setFilteredTracks(parsedTracks);
          return;
        } catch (error) {
          console.error("Error parsing recent tracks:", error);
        }
      }
      try {
        const recentRaw = await AsyncStorage.getItem("recentTracks");
        if (recentRaw) {
          const parsedTracks = JSON.parse(recentRaw);
          setRecentTracks(parsedTracks);
          setFilteredTracks(parsedTracks);
        }
      } catch (e) {
        console.warn("Failed to load recent tracks from storage", e);
      }
    };
    loadRecentTracks();
  }, [params.recent]);

  const playTrack = (track: any) => {
    if (currentSong && currentSong.id === track.id) {
      togglePlayPause();
    } else {
      playSong(track);
    }
  };

  const getUniqueArtists = () => {
    const artists = recentTracks.map((track) => track.artist);
    return [...new Set(artists)];
  };

  const getUniqueAlbums = () => {
    const albums = recentTracks.map((track) => ({
      title: track.album,
      artist: track.artist,
      artwork: track.artwork,
      backgroundColor: track.backgroundColor ?? null,
    }));
    return albums.filter(
      (album, index, self) =>
        index ===
        self.findIndex(
          (a) =>
            a.title === album.title &&
            a.artist === album.artist &&
            a.backgroundColor === album.backgroundColor,
        ),
    );
  };

  const filterByArtist = (artist: string) => {
    setFilter("artists");
    setFilteredTracks(recentTracks.filter((track) => track.artist === artist));
  };

  const filterByAlbum = (albumTitle: string) => {
    setFilter("albums");
    setFilteredTracks(
      recentTracks.filter((track) => track.album === albumTitle),
    );
  };

  const clearFilter = () => {
    setFilter("all");
    setFilteredTracks(recentTracks);
    setSearchQuery("");
  };

  useEffect(() => {
    recentTracksRef.current = recentTracks;
  }, [recentTracks]);

  const handleSearch = useCallback((text: string) => {
    setSearchQuery(text);
    if (text.trim() === "") {
      setFilteredTracks(recentTracksRef.current);
    } else {
      const filtered = recentTracksRef.current.filter(
        (track) =>
          (track.title?.toLowerCase() ?? "").includes(text.toLowerCase()) ||
          (track.artist?.toLowerCase() ?? "").includes(text.toLowerCase()) ||
          (track.album?.toLowerCase() ?? "").includes(text.toLowerCase()),
      );
      setFilteredTracks(filtered);
    }
  }, []);

  const TrackItem = ({ item, index }: any) => {
    const isCurrent = currentSong && currentSong.id === item.id;
    return (
      <TouchableOpacity
        style={[
          styles.trackItem,
          {
            backgroundColor: Colors.dark.cardBackground,
            borderColor: isCurrent ? Colors.dark.tint : Colors.dark.border,
          },
        ]}
        onPress={() => {
          setTimeout(() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            playTrack(item);
          });
        }}
        activeOpacity={0.8}
      >
        <View
          style={[
            styles.trackNumber,
            { backgroundColor: Colors.dark.highlight },
          ]}
        >
          <Text
            style={[
              styles.trackNumberText,
              { color: Colors.dark.textSecondary, fontSize: scaleFont(14) },
            ]}
          >
            {index + 1}
          </Text>
        </View>


        <Image
          source={{
            uri: item.artwork?.trim()?.startsWith("http")
              ? item.artwork.trim()
              : "https://i.postimg.cc/QxWMzf4j/icon.png",
          }}
          style={[
            styles.trackImage,
            { width: trackImageSize, height: trackImageSize },
          ]}
          contentFit="cover"
          cachePolicy="memory-disk"
          transition={200}
          onLoadStart={() => setIsLoading(true)}
          onLoadEnd={() => setIsLoading(false)}
          onError={() => {
            console.log(`❌ Failed to load image for: ${item.title}`);
            setHasError(true);
            setIsLoading(false);
          }}
        />

        <View style={[styles.trackInfo, { alignItems: "flex-start" }]}>
          <Text
            style={[
              styles.trackTitle,
              {
                color: isCurrent ? Colors.dark.tint : Colors.dark.text,
                fontSize: scaleFont(15),
              },
            ]}
            numberOfLines={1}
          >
            {item.title}
          </Text>
          <Text
            style={[
              styles.trackArtist,
              { color: Colors.dark.textSecondary, fontSize: scaleFont(13) },
            ]}
            numberOfLines={1}
          >
            {item.artist}
          </Text>
          <Text
            style={[
              styles.trackAlbum,
              { color: Colors.dark.placeholder, fontSize: scaleFont(11) },
            ]}
            numberOfLines={1}
          >
            {item.album}
          </Text>
          {item.poet && (
            <View
              style={[
                styles.metaTag,
                { backgroundColor: Colors.dark.notification + "50" },
              ]}
            >
              <Text
                style={[
                  styles.metaTagText,
                  { color: Colors.dark.text, fontSize: scaleFont(10) },
                ]}
              >
                {item.poet}
              </Text>
            </View>
          )}
        </View>

        <View style={[styles.trackMeta, { flexDirection: "row-reverse" }]}>
          <Ionicons
            name={isCurrent && isPlaying ? "pause-circle" : "play-circle"}
            size={scaleFont(28)}
            color={Colors.dark.notification + "50"}
          />
        </View>
      </TouchableOpacity>
    );
  };

  const renderHeader = () => (
    <>
      {/* Header */}
      <LinearGradient
        colors={[Colors.dark.background, Colors.dark.background]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={styles.header}
      >
        <View style={[styles.headerContent, { flexDirection: "row-reverse" }]}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={(e) => {
              e.stopPropagation();
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              setTimeout(() => {
                router.back();
              });
            }}
            activeOpacity={0.8}
          >
            <Ionicons
              name="arrow-back"
              size={scaleFont(24)}
              color={Colors.dark.buttonText}
            />
          </TouchableOpacity>

          <Text
            style={[
              styles.headerTitle,
              { color: Colors.dark.buttonText, fontSize: headerTitleSize },
            ]}
          >
            {filter === "all"
              ? "تم الاستماع مؤخراً"
              : filter === "artists"
                ? "الفنانين"
                : "الألبومات"}
          </Text>

          <View style={{ width: scaleFont(40) }} />
        </View>
      </LinearGradient>

      {/* Stats Bar */}
      <View
        style={[
          styles.statsBar,
          {
            backgroundColor: Colors.dark.cardBackground,
            borderColor: Colors.dark.border,
          },
        ]}
      >
        <View style={styles.statItem}>
          <Text
            style={[
              styles.statNumber,
              { color: Colors.dark.error, fontSize: statNumberSize },
            ]}
          >
            {recentTracks.length}
          </Text>
          <Text
            style={[
              styles.statLabel,
              { color: Colors.dark.textSecondary, fontSize: scaleFont(12) },
            ]}
          >
            {"الأغاني"}
          </Text>
        </View>
        <View
          style={[styles.statDivider, { backgroundColor: Colors.dark.border }]}
        />
        <View style={styles.statItem}>
          <Text
            style={[
              styles.statNumber,
              { color: Colors.dark.tint, fontSize: statNumberSize },
            ]}
          >
            {getUniqueArtists().length}
          </Text>
          <Text
            style={[
              styles.statLabel,
              { color: Colors.dark.textSecondary, fontSize: scaleFont(12) },
            ]}
          >
            {"الفنانين"}
          </Text>
        </View>
        <View
          style={[styles.statDivider, { backgroundColor: Colors.dark.border }]}
        />
        <View style={styles.statItem}>
          <Text
            style={[
              styles.statNumber,
              { color: Colors.dark.warning, fontSize: statNumberSize },
            ]}
          >
            {getUniqueAlbums().length}
          </Text>
          <Text
            style={[
              styles.statLabel,
              { color: Colors.dark.textSecondary, fontSize: scaleFont(12) },
            ]}
          >
            {"الألبومات"}
          </Text>
        </View>
      </View>

      {/* Search Bar */}
      <View
        style={[
          styles.searchContainer,
          {
            backgroundColor: Colors.dark.cardBackground,
            borderColor: Colors.dark.border,
            flexDirection: "row-reverse",
          },
        ]}
      >
        <Ionicons
          name="search"
          size={scaleFont(20)}
          color={Colors.dark.placeholder}
          style={styles.searchIconRTL}
        />
        <TextInput
          style={[
            styles.searchInput,
            {
              color: Colors.dark.text,
              textAlign: "right",
              fontSize: scaleFont(14),
            },
          ]}
          placeholder={"ابحث عن أغنية، فنان، أو ألبوم..."}
          placeholderTextColor={Colors.dark.placeholder}
          value={searchQuery}
          onChangeText={handleSearch}
        />
        {searchQuery !== "" && (
          <TouchableOpacity
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              handleSearch("");
            }}
            activeOpacity={0.8}
          >
            <Ionicons
              name="close-circle"
              size={scaleFont(20)}
              color={Colors.dark.placeholder}
            />
          </TouchableOpacity>
        )}
      </View>

      {/* Filter Buttons */}
      <View style={[styles.filterContainer, { paddingHorizontal: spacing.md }]}>
        <TouchableOpacity
          style={[
            styles.filterButton,
            {
              backgroundColor:
                filter === "all"
                  ? Colors.dark.tint
                  : Colors.dark.cardBackground,
              borderColor:
                filter === "all" ? Colors.dark.tint : Colors.dark.border,
            },
          ]}
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

            setTimeout(() => {
              clearFilter();
            });
          }}
          activeOpacity={0.8}
        >
          <Text
            style={[
              styles.filterButtonText,
              {
                color:
                  filter === "all"
                    ? Colors.dark.buttonText
                    : Colors.dark.textSecondary,
                fontSize: scaleFont(14),
              },
            ]}
          >
            {"الكل"}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.filterButton,
            {
              backgroundColor:
                filter === "artists"
                  ? Colors.dark.tint
                  : Colors.dark.cardBackground,
              borderColor:
                filter === "artists" ? Colors.dark.tint : Colors.dark.border,
            },
          ]}
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            setTimeout(() => {
              setFilter("artists");
              setFilteredTracks(recentTracks);
            });
          }}
          activeOpacity={0.8}
        >
          <Text
            style={[
              styles.filterButtonText,
              {
                color:
                  filter === "artists"
                    ? Colors.dark.background
                    : Colors.dark.textSecondary,
                fontSize: scaleFont(14),
              },
            ]}
          >
            {"الفنانين"}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.filterButton,
            {
              backgroundColor:
                filter === "albums"
                  ? Colors.dark.tint
                  : Colors.dark.cardBackground,
              borderColor:
                filter === "albums" ? Colors.dark.tint : Colors.dark.border,
            },
          ]}
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            setTimeout(() => {
              setFilter("albums");
              setFilteredTracks(recentTracks);
            });
          }}
          activeOpacity={0.8}
        >
          <Text
            style={[
              styles.filterButtonText,
              {
                color:
                  filter === "albums"
                    ? Colors.dark.background
                    : Colors.dark.textSecondary,
                fontSize: scaleFont(14),
              },
            ]}
          >
            {"الألبومات"}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Active Filter */}
      {filter !== "all" && (
        <View
          style={[
            styles.activeFilter,
            {
              backgroundColor: Colors.dark.notification + "10",
              borderColor: Colors.dark.notification + "30",
              marginHorizontal: spacing.md,
              marginBottom: spacing.sm,
            },
          ]}
        >
          <Text
            style={[
              styles.activeFilterText,
              { color: Colors.dark.text, fontSize: scaleFont(14) },
            ]}
          >
            {filter === "artists" ? "الفنانين" : "الألبومات"}
          </Text>
          <TouchableOpacity
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

              setTimeout(() => {
                clearFilter();
              });
            }}
            activeOpacity={0.8}
            style={[
              styles.clearFilterButton,
              { backgroundColor: Colors.dark.notification + "20" },
            ]}
          >
            <Text
              style={[
                styles.clearFilterText,
                { color: Colors.dark.text, fontSize: scaleFont(12) },
              ]}
            >
              {"إلغاء التصفية"}
            </Text>
          </TouchableOpacity>
        </View>
      )}
    </>
  );

  const data =
    filter === "all"
      ? filteredTracks
      : filter === "artists"
        ? getUniqueArtists()
        : getUniqueAlbums();

  const renderItem = ({ item, index }: { item: any; index: number }) => {
    if (filter === "all") return <TrackItem item={item} index={index} />;

    if (filter === "artists") {
      if (!item) return null;
      return (
        <TouchableOpacity
          style={[
            styles.artistItem,
            {
              backgroundColor: Colors.dark.cardBackground,
              borderColor: Colors.dark.border,
              flexDirection: "row-reverse",
            },
          ]}
          onPress={() =>
            setTimeout(() => {
              filterByArtist(item);
            })
          }
          activeOpacity={0.8}
        >
          <View
            style={[
              styles.artistAvatar,
              {
                width: artistAvatarSize,
                height: artistAvatarSize,
                backgroundColor: Colors.dark.tint,
                marginRight: 0,
                marginLeft: 12,
              },
            ]}
          >
            <Text
              style={[
                styles.artistAvatarText,
                { color: Colors.dark.background, fontSize: scaleFont(20) },
              ]}
            >
              {typeof item === "string" && item.length > 0
                ? item.charAt(0).toUpperCase()
                : "?"}
            </Text>
          </View>
          <Text
            style={[
              styles.artistName,
              { color: Colors.dark.text, fontSize: scaleFont(16) },
            ]}
          >
            {item}
          </Text>
        </TouchableOpacity>
      );
    }

    if (filter === "albums")
      return (
        <TouchableOpacity
          style={[
            styles.albumItem,
            {
              backgroundColor: Colors.dark.cardBackground,
              borderColor: Colors.dark.border,
              flexDirection: "row-reverse",
            },
          ]}
          onPress={() => {
            setTimeout(() => {
              filterByAlbum(item.title);
            });
          }}
          activeOpacity={0.8}
        >
          <Image
            source={{
              uri: item.artwork?.trim()?.startsWith("http")
                ? item.artwork.trim()
                : "https://i.postimg.cc/QxWMzf4j/icon.png",
            }}
            style={[
              styles.albumItemImage,
              {
                width: trackImageSize,
                height: trackImageSize,
                marginRight: 0,
                marginLeft: 12,
              },
            ]}
          />
          <View style={[styles.albumItemInfo, { alignItems: "flex-end" }]}>
            <Text
              style={[
                styles.albumItemTitle,
                { color: Colors.dark.text, fontSize: scaleFont(15) },
              ]}
            >
              {item.title}
            </Text>
            <Text
              style={[
                styles.albumItemArtist,
                { color: Colors.dark.textSecondary, fontSize: scaleFont(13) },
              ]}
            >
              {item.artist}
            </Text>
          </View>
        </TouchableOpacity>
      );

    return null;
  };

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: Colors.dark.background }]}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 0}
    >
      <SafeAreaView style={styles.safeArea}>
        <BannerAd6 />
        <FlatList
          data={data}
          renderItem={renderItem}
          keyExtractor={(item, index) =>
            filter === "all"
              ? item.id
                ? item.id.toString()
                : index.toString()
              : filter === "artists"
                ? `${item}-${index}`
                : `${item.title}-${item.artist}-${index}`
          }
          ListHeaderComponent={renderHeader}
          contentContainerStyle={[styles.listContent, { paddingBottom: 150 }]}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Ionicons
                name="musical-notes-outline"
                size={scaleFont(64)}
                color={Colors.dark.placeholder}
              />
              <Text
                style={[
                  styles.emptyStateTitle,
                  { color: Colors.dark.text, fontSize: scaleFont(18) },
                ]}
              >
                {"لا توجد أغنيات"}
              </Text>
              <Text
                style={[
                  styles.emptyStateText,
                  { color: Colors.dark.textSecondary, fontSize: scaleFont(14) },
                ]}
              >
                {"ابدأ الاستماع إلى بعض الأغنيات وسيظهر تاريخ الاستماع هنا"}
              </Text>
            </View>
          }
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
        />
      </SafeAreaView>

      {/* Quick Actions */}
      <SafeAreaView
        edges={["bottom"]}
        style={[
          styles.quickActions,
          {
            backgroundColor: Colors.dark.background,
            borderTopColor: Colors.dark.border,
            flexDirection: "row-reverse",
          },
        ]}
      >
        <TouchableOpacity
          style={[
            styles.actionButton,
            {
              backgroundColor: Colors.dark.cardBackground,
              borderColor: Colors.dark.border,
              flexDirection: "row-reverse",
            },
          ]}
          onPress={() => {
            if (filteredTracks.length > 0) {
              const randomTrack =
                filteredTracks[
                  Math.floor(Math.random() * filteredTracks.length)
                ];
              setTimeout(() => {
                playTrack(randomTrack);
              });
            }
          }}
        >
          <Ionicons
            name="shuffle"
            size={scaleFont(20)}
            color={Colors.dark.icon}
          />
          <Text
            style={[
              styles.actionButtonText,
              { color: Colors.dark.textSecondary, fontSize: scaleFont(14) },
            ]}
          >
            {"عشوائي"}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.actionButton,
            styles.actionButtonPrimary,
            {
              backgroundColor: Colors.dark.tint,
              borderColor: Colors.dark.tint,
              flexDirection: "row-reverse",
            },
          ]}
          onPress={() => {
            if (filteredTracks.length > 0) {
              setTimeout(() => {
                playTrack(filteredTracks[0]);
              });
            }
          }}
          activeOpacity={0.9}
        >
          {currentSong &&
          currentSong.id === filteredTracks[0]?.id &&
          isPlaying ? (
            <Ionicons
              name="pause"
              size={scaleFont(20)}
              color={Colors.dark.background}
            />
          ) : (
            <Ionicons
              name="play"
              size={scaleFont(20)}
              color={Colors.dark.background}
            />
          )}
          <Text
            style={[
              styles.actionButtonText,
              styles.actionButtonPrimaryText,
              { color: Colors.dark.background, fontSize: scaleFont(14) },
            ]}
          >
            {"تشغيل الكل"}
          </Text>
        </TouchableOpacity>
      </SafeAreaView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  headerContent: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: "center",
    alignItems: "center",
  },
  headerTitle: {
    fontWeight: "700",
    fontFamily: "Cairo_700Bold",
  },
  statsBar: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginHorizontal: 20,
    marginTop: 16,
    borderRadius: 16,
    paddingVertical: 16,
    borderWidth: 1,
  },
  statItem: {
    alignItems: "center",
  },
  statNumber: {
    fontWeight: "700",
    fontFamily: "Cairo_700Bold",
  },
  statLabel: {
    marginTop: 4,
    fontFamily: "Cairo_400Regular",
  },
  statDivider: {
    width: 1,
    height: "100%",
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginHorizontal: 20,
    marginTop: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
  },
  searchIcon: {
    marginRight: 12,
  },
  searchIconRTL: {
    marginLeft: 12,
  },
  searchInput: {
    flex: 1,
    fontFamily: "Cairo_400Regular",
  },
  filterContainer: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: 20,
    marginBottom: 10,
  },
  filterButton: {
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 20,
    marginHorizontal: 6,
    borderWidth: 1,
  },
  filterButtonText: {
    fontFamily: "Cairo_500Medium",
  },
  listContent: {
    paddingBottom: 150,
  },
  trackItem: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    borderRadius: 16,
    marginBottom: 12,
    marginHorizontal: 16,
    borderWidth: 1,
  },
  trackNumber: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  trackNumberText: {
    fontWeight: "600",
    fontFamily: "Cairo_600SemiBold",
  },
  trackImage: {
    borderRadius: 12,
    marginRight: 12,
  },
  trackInfo: {
    flex: 1,
  },
  trackTitle: {
    fontWeight: "600",
    fontFamily: "Cairo_600SemiBold",
  },
  trackArtist: {
    marginTop: 2,
    fontFamily: "Cairo_400Regular",
  },
  trackAlbum: {
    marginTop: 2,
    fontFamily: "Cairo_400Regular",
  },
  trackMeta: {
    flexDirection: "row",
    alignItems: "center",
    marginLeft: 12,
  },
  metaTag: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    marginTop: 6,
  },
  metaTagText: {
    fontFamily: "Cairo_500Medium",
  },
  activeFilter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
  },
  activeFilterText: {
    fontWeight: "600",
    fontFamily: "Cairo_600SemiBold",
  },
  clearFilterButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  clearFilterText: {
    fontFamily: "Cairo_500Medium",
  },
  artistItem: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    borderRadius: 16,
    marginBottom: 12,
    marginHorizontal: 16,
    borderWidth: 1,
  },
  artistAvatar: {
    borderRadius: 26,
    justifyContent: "center",
    alignItems: "center",
  },
  artistAvatarText: {
    fontWeight: "700",
    fontFamily: "Cairo_700Bold",
  },
  artistName: {
    fontWeight: "600",
    flex: 1,
    fontFamily: "Cairo_600SemiBold",
  },
  albumItem: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    borderRadius: 16,
    marginBottom: 12,
    marginHorizontal: 16,
    borderWidth: 1,
  },
  albumItemImage: {
    borderRadius: 12,
  },
  albumItemInfo: {
    flex: 1,
  },
  albumItemTitle: {
    fontWeight: "600",
    fontFamily: "Cairo_600SemiBold",
  },
  albumItemArtist: {
    marginTop: 2,
    fontFamily: "Cairo_400Regular",
  },
  emptyState: {
    alignItems: "center",
    justifyContent: "center",
    paddingTop: 80,
  },
  emptyStateTitle: {
    fontWeight: "600",
    marginTop: 16,
    fontFamily: "Cairo_600SemiBold",
  },
  emptyStateText: {
    textAlign: "center",
    marginTop: 8,
    paddingHorizontal: 40,
    fontFamily: "Cairo_400Regular",
  },
  quickActions: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderTopWidth: 1,
    marginBottom: 0,
  },
  actionButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    flex: 0.48,
    justifyContent: "center",
  },
  actionButtonPrimary: {
    borderWidth: 1,
  },
  actionButtonText: {
    marginHorizontal: 8,
    fontFamily: "Cairo_500Medium",
  },
  actionButtonPrimaryText: {
    fontWeight: "600",
    fontFamily: "Cairo_600SemiBold",
  },
});

export default RecentTracksScreen;
