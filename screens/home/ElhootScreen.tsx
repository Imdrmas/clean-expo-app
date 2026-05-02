// screens/ElhootScreen.tsx

import * as Haptics from "expo-haptics";
import { Image } from "expo-image";
import { router } from "expo-router";
import React, { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Colors from "../../constants/Colors";
import { useAlbums } from "../../context/AlbumContext";
import { useAudio } from "../../context/AudioContext";
import { fontSize, spacing } from "../../utils/responsive";

// Types
interface Track {
  id: string;
  title: string;
  path: string;
  duration?: number;
  poet?: string;
  lyrics?: string;
  composition?: string;
}

interface Album {
  id: string;
  artist: string;
  backgroundColor: string;
  image: string;
  released: string;
  type: string;
  title: string;
  description?: string;
  product?: string;
  tracks: Track[];
}

// ✅ Simple Image Component with fallback
const AlbumImage = ({
  imageUrl,
  title,
}: {
  imageUrl: string;
  title: string;
}) => {
  const [hasError, setHasError] = useState(false);
  const [, setIsLoading] = useState(true);

  const getValidUrl = () => {
    if (hasError) {
      return `https://via.placeholder.com/300x300/1a1a1a/ffffff?text=${encodeURIComponent(title || "Album")}`;
    }

    if (!imageUrl || imageUrl.trim() === "") {
      return `https://via.placeholder.com/300x300/1a1a1a/ffffff?text=${encodeURIComponent(title || "Album")}`;
    }

    return imageUrl;
  };

  return (
    <View style={styles.imageWrapper}>
      <Image
        source={{ uri: getValidUrl() }}
        style={styles.albumImage}
        contentFit="cover"
        cachePolicy="memory-disk"
        transition={200}
        onLoadStart={() => setIsLoading(true)}
        onLoadEnd={() => setIsLoading(false)}
        onError={() => {
          console.log(`❌ Failed to load image for: ${title}`);
          setHasError(true);
          setIsLoading(false);
        }}
      />
    </View>
  );
};

// ✅ Image Card Component
const ImageCardArtist = ({
  album,
  onPress,
}: {
  album: Album;
  onPress: () => void;
}) => {
  const trackCount = album.tracks?.length || 0;

  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.8}>
      <View style={styles.cardInner}>
        <AlbumImage
          imageUrl={album.image}
          title={album.title || album.artist}
        />

        <View style={styles.cardOverlay}>
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{trackCount}</Text>
          </View>
          <Text style={styles.cardTitle} numberOfLines={1}>
            {album.title || album.artist}
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );
};

const ElhootScreen: React.FC = () => {
  const { playSong } = useAudio();
  const { albums, loading: albumsLoading } = useAlbums();

  const [randomAlbums, setRandomAlbums] = useState<Album[]>([]);
  const [loading, setLoading] = useState(true);

  // ✅ Extract Elhoot albums
  const extractElhootAlbums = useCallback((albumsData: any[]): Album[] => {
    const elhootAlbums: Album[] = [];

    // Possible identifiers for Elhoot
    const elhootIdentifiers = [
      "elhoot",
      "Elhoot",
      "ELHOOT",
      "elhootawd",
      "elhoot-awd",
      "الحوت",
    ];

    console.log(`🔍 Searching for Elhoot in ${albumsData.length} albums...`);

    albumsData.forEach((album: any) => {
      // Check if this is an Elhoot album
      const isElhoot =
        elhootIdentifiers.includes(album.source) ||
        album.source?.toLowerCase().includes("elhoot") ||
        album.title?.toLowerCase().includes("الحوت") ||
        album.artist?.toLowerCase().includes("محمود عبد العزيز");

      if (isElhoot && album.tracks && album.tracks.length > 0) {
        console.log(`✅ Found Elhoot album: ${album.title || album.artist}`);

        elhootAlbums.push({
          id: album.id || `album_${Date.now()}_${Math.random()}`,
          artist: album.artist || "محمود عبد العزيز",
          backgroundColor: album.backgroundColor || Colors.dark.accent,
          image: album.image || album.artwork || "",
          released: album.released || "",
          type: album.type || "elhoot",
          title: album.title || album.artist || "ألبوم",
          description: album.description,
          product: album.product,
          tracks: (album.tracks || []).map((track: any) => ({
            id: track.id || `track_${Date.now()}_${Math.random()}`,
            title: track.title,
            path: track.path,
            duration: track.duration,
            poet: track.poet,
            lyrics: track.lyrics,
            composition: track.composition,
          })),
        });
      }
    });

    console.log(`📊 Found ${elhootAlbums.length} Elhoot albums`);
    return elhootAlbums;
  }, []);

  // ✅ Load Elhoot albums
  const loadElhootAlbums = useCallback(() => {
    if (!albums || albums.length === 0) {
      console.log("No albums available");
      setRandomAlbums([]);
      setLoading(false);
      return;
    }

    const elhootAlbums = extractElhootAlbums(albums);

    if (elhootAlbums.length === 0) {
      console.log("No Elhoot albums found");
      setRandomAlbums([]);
      setLoading(false);
      return;
    }

    // Shuffle and take first 8
    const shuffled = [...elhootAlbums];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }

    setRandomAlbums(shuffled.slice(0, 8));
    setLoading(false);
  }, [albums, extractElhootAlbums]);

  // Load when albums are ready
  useEffect(() => {
    if (!albumsLoading) {
      loadElhootAlbums();
    }
  }, [albumsLoading, loadElhootAlbums]);

  // ✅ Play album
  const playAlbum = useCallback(
    (album: Album) => {
      try {
        if (!album || !album.tracks || album.tracks.length === 0) {
          console.log("No tracks available");
          return;
        }

        // Prepare first track
        const firstTrack = {
          ...album.tracks[0],
          title: album.tracks[0].title || album.title,
          artist: album.artist,
          artwork: album.image,
          duration: album.tracks[0].duration || 180,
          backgroundColor: album.backgroundColor || Colors.dark.accent,
        };

        // Prepare all tracks
        const allTracks = album.tracks.map((track) => ({
          ...track,
          artist: album.artist,
          artwork: album.image,
          duration: track.duration || 180,
          backgroundColor: album.backgroundColor || Colors.dark.accent,
        }));

        // Navigate to album details
        router.push({
          pathname: "/album-details/[albumId]",
          params: { albumId: album.id },
        });

        // Play the album
        playSong(firstTrack, album.id, allTracks);

        // Haptic feedback
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      } catch (error) {
        console.error("Error playing album:", error);
      }
    },
    [playSong],
  );

  // Handle press
  const handleAlbumPress = useCallback(
    (album: Album) => {
      playAlbum(album);
    },
    [playAlbum],
  );

  // Loading state
  if (albumsLoading || loading) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={Colors.dark.accent} />
          <Text style={styles.loadingText}>جاري التحميل...</Text>
        </View>
      </SafeAreaView>
    );
  }

  // Empty state
  if (randomAlbums.length === 0) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.centerContainer}>
          <Text style={styles.emptyTitle}>لا توجد ألبومات</Text>
          <Text style={styles.emptySubtitle}>
            لم يتم العثور على ألبومات للحوت
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        {/* Header Section */}
        <View style={styles.header}>
          <View style={styles.titleContainer}>
            <Text style={styles.artistName}>محمود عبد العزيز</Text>
            <Text style={styles.artistTitle}>ألبومات الفنان</Text>
          </View>
        </View>

        {/* Albums Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>ألبومات مختارة</Text>
            <TouchableOpacity
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                router.push("/elhoot-albums");
              }}
            >
              <Text style={styles.sectionAction}>عرض الكل</Text>
            </TouchableOpacity>
          </View>

          <FlatList
            data={randomAlbums}
            horizontal
            showsHorizontalScrollIndicator={false}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.flatListContent}
            renderItem={({ item }) => (
              <ImageCardArtist
                album={item}
                onPress={() => handleAlbumPress(item)}
              />
            )}
          />
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.dark.background,
    marginTop: -spacing.xxl,
  },
  container: {
    flex: 1,
  },
  centerContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: spacing.sm,
  },
  loadingText: {
    marginTop: spacing.md,
    fontSize: fontSize.md,
    color: Colors.dark.textSecondary,
  },
  emptyTitle: {
    fontSize: fontSize.lg,
    fontWeight: "bold",
    color: Colors.dark.text,
    marginBottom: spacing.sm,
  },
  emptySubtitle: {
    fontSize: fontSize.sm,
    color: Colors.dark.textSecondary,
    textAlign: "center",
  },
  header: {
    paddingHorizontal: spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: Colors.dark.border,
  },
  titleContainer: {
    marginBottom: spacing.lg,
  },
  artistName: {
    fontSize: fontSize.xl,
    fontWeight: "bold",
    color: Colors.dark.text,
    marginBottom: spacing.xs,
  },
  artistTitle: {
    fontSize: fontSize.md,
    color: Colors.dark.textSecondary,
  },
  statsContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.dark.surfaceVariant,
    borderRadius: 4,
    padding: spacing.sm,
  },
  stat: {
    flex: 1,
    alignItems: "center",
  },
  statNumber: {
    fontSize: fontSize.xl,
    fontWeight: "bold",
    color: Colors.dark.accent,
    marginBottom: spacing.xs,
  },
  statLabel: {
    fontSize: fontSize.xs,
    color: Colors.dark.textSecondary,
  },
  statDivider: {
    width: 1,
    height: 30,
    backgroundColor: Colors.dark.border,
  },
  section: {
    marginTop: spacing.lg,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.md,
  },
  sectionTitle: {
    fontSize: fontSize.lg,
    fontWeight: "600",
    color: Colors.dark.text,
  },
  sectionAction: {
    fontSize: fontSize.sm,
    color: Colors.dark.accent,
  },
  flatListContent: {
    paddingHorizontal: spacing.lg,
    gap: spacing.md,
  },
  card: {
    width: 160,
    marginRight: 0,
  },
  cardInner: {
    borderRadius: 12,
    overflow: "hidden",
    backgroundColor: Colors.dark.surfaceVariant,
  },
  imageWrapper: {
    width: "100%",
    height: 160,
    position: "relative",
    backgroundColor: "#2a2a2a",
  },
  albumImage: {
    width: "100%",
    height: "100%",
  },
  loadingOverlay: {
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
  cardOverlay: {
    padding: spacing.sm,
  },
  badge: {
    position: "absolute",
    top: 8,
    right: 8,
    backgroundColor: "rgba(0,0,0,0.7)",
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  badgeText: {
    color: Colors.dark.accent,
    fontSize: fontSize.xs,
    fontWeight: "bold",
  },
  cardTitle: {
    fontSize: fontSize.sm,
    fontWeight: "600",
    color: Colors.dark.text,
    marginTop: spacing.sm,
    marginBottom: spacing.xs,
  },
});

export default ElhootScreen;
