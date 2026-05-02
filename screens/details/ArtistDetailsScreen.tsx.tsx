// artist-details/[artist].tsx
import Colors from "@/src/constants/Colors";
import { useAudio } from "@/src/context/AudioContext";
import { admobService } from "@/src/services/AdMobService";
import { cloudData } from "@/src/services/CloudDataService";
import { Album, Track } from "@/src/types/album";
import { fontSize, scale, spacing } from "@/src/utils/responsive";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

export default function ArtistDetailsScreen() {
  const { artist, name } = useLocalSearchParams();
  const { playSong } = useAudio();
  const [artistAlbums, setArtistAlbums] = useState<Album[]>([]);
  const [allTracks, setAllTracks] = useState<(Track & { album: Album })[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchArtistData();
  }, [artist]);

  const fetchArtistData = async () => {
    try {
      setLoading(true);
      // Fetch all albums
      const albums = await cloudData.fetchAlbums();

      // Filter albums by artist name
      const filteredAlbums = albums.filter(
        (album) => album.artist === artist || album.artist === name,
      );

      setArtistAlbums(filteredAlbums);

      // Collect all tracks from these albums
      const tracks = filteredAlbums.flatMap((album) =>
        (album.tracks || []).map((track) => ({
          ...track,
          album: album,
        })),
      );

      setAllTracks(tracks);
    } catch (error) {
      console.error("Error fetching artist data:", error);
    } finally {
      setLoading(false);
    }
  };

  const playArtistTrack = async (track: Track, album: Album) => {
    const song = {
      id: track.id,
      title: track.title,
      artist: album.artist,
      album: album.title,
      path: track.path,
      url: track.path,
      artwork: album.image,
      duration: track.duration || 180,
      poem: (track as any).poet || "",
      backgroundColor: album.backgroundColor,
    };

    // Get all songs by this artist in order
    const artistSongList = allTracks.map((t) => ({
      id: t.id,
      title: t.title,
      artist: t.album.artist,
      album: t.album.title,
      path: t.path,
      url: t.path,
      artwork: t.album.image,
      duration: t.duration || 180,
      poem: (t as any).poet || "",
      backgroundColor: t.album.backgroundColor,
    }));

    await playSong(song, `artist-${artist}`, artistSongList);
  };

  const renderTrack = ({ item }: { item: Track & { album: Album } }) => (
    <TouchableOpacity
      style={styles.trackItem}
      onPress={() => playArtistTrack(item, item.album)}
    >
      <Image source={{ uri: item.album.image }} style={styles.trackImage} />
      <View style={styles.trackInfo}>
        <Text style={styles.trackTitle}>{item.title}</Text>
        <Text style={styles.trackAlbum}>{item.album.title}</Text>
      </View>
      <TouchableOpacity onPress={() => playArtistTrack(item, item.album)}>
        <View style={styles.playButton}>
          <Text style={styles.playButtonText}>▶</Text>
        </View>
      </TouchableOpacity>
    </TouchableOpacity>
  );

  const renderAlbum = ({ item }: { item: Album }) => (
    <TouchableOpacity
      style={styles.albumCard}
      onPress={() =>
        router.push({
          pathname: "/album-details/[albumId]",
          params: { albumId: item.id, albumTitle: item.title },
        })
      }
    >
      <Image source={{ uri: item.image }} style={styles.albumImage} />
      <Text style={styles.albumTitle}>{item.title}</Text>
      <Text style={styles.albumTrackCount}>
        {item.tracks?.length || 0} أغنية
      </Text>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color={Colors.dark.accent} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={allTracks}
        renderItem={renderTrack}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={() => (
          <>
            <View style={styles.header}>
              {artistAlbums[0]?.image && (
                <Image
                  source={{ uri: artistAlbums[0].image }}
                  style={styles.artistImage}
                />
              )}
              <Text style={styles.artistName}>{artist || name}</Text>
              <Text style={styles.artistStats}>
                {artistAlbums.length} ألبوم • {allTracks.length} أغنية
              </Text>
            </View>

            {artistAlbums.length > 0 && (
              <View style={styles.albumsSection}>
                <Text style={styles.sectionTitle}>الألبومات</Text>
                <FlatList
                  data={artistAlbums}
                  renderItem={renderAlbum}
                  keyExtractor={(item) => item.id}
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.albumsList}
                />
              </View>
            )}

            <Text style={styles.sectionTitle}>جميع الأغاني</Text>
          </>
        )}
        showsVerticalScrollIndicator={false}
      />
      {admobService && (
        <View style={styles.adContainer}>{admobService.createBannerAd()}</View>
      )}
    </View>
  );
}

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
    paddingBottom: 120,
  },
  centerContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  header: {
    alignItems: "center",
    padding: spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: Colors.dark.border,
  },
  artistImage: {
    width: scale(120),
    height: scale(120),
    borderRadius: scale(60),
    marginBottom: spacing.md,
  },
  artistName: {
    fontSize: fontSize.xl,
    fontWeight: "bold",
    color: Colors.dark.text,
    marginBottom: spacing.xs,
  },
  artistStats: {
    fontSize: fontSize.sm,
    color: Colors.dark.textSecondary,
  },
  albumsSection: {
    marginBottom: spacing.lg,
  },
  sectionTitle: {
    fontSize: fontSize.lg,
    fontWeight: "bold",
    color: Colors.dark.text,
    marginHorizontal: spacing.lg,
    marginBottom: spacing.md,
  },
  albumsList: {
    paddingHorizontal: spacing.lg,
    gap: spacing.md,
  },
  albumCard: {
    width: scale(140),
    marginRight: spacing.md,
  },
  albumImage: {
    width: "100%",
    height: scale(140),
    borderRadius: scale(12),
  },
  albumTitle: {
    fontSize: fontSize.sm,
    fontWeight: "600",
    color: Colors.dark.text,
    marginTop: spacing.sm,
  },
  albumTrackCount: {
    fontSize: fontSize.xs,
    color: Colors.dark.textSecondary,
  },
  trackItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    gap: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.dark.border,
  },
  trackImage: {
    width: scale(50),
    height: scale(50),
    borderRadius: scale(8),
  },
  trackInfo: {
    flex: 1,
  },
  trackTitle: {
    fontSize: fontSize.md,
    fontWeight: "500",
    color: Colors.dark.text,
  },
  trackAlbum: {
    fontSize: fontSize.xs,
    color: Colors.dark.textSecondary,
  },
  playButton: {
    width: scale(40),
    height: scale(40),
    borderRadius: scale(20),
    backgroundColor: Colors.dark.accent,
    justifyContent: "center",
    alignItems: "center",
  },
  playButtonText: {
    color: "#fff",
    fontSize: fontSize.md,
  },
});
