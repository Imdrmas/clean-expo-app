// screens/TambourScreen.tsx
import { SectionHeader } from "@/src/components/home/SectionHeader";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";

import Colors from "@/src/constants/Colors";
import { useAlbums } from "@/src/context/AlbumContext"; // ✅ NOUVEL IMPORT
import { useAudio } from "@/src/context/AudioContext";
import { Album } from "@/src/types/album.types";
import React, { useCallback, useEffect, useState } from "react";
import {
  StyleSheet,
  Text,
  ToastAndroid,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { scale, spacing } from "@/src/utils/responsive";
import { OptimizedImage } from "@/src/components/home/OptimizedImage";

export default function TambourScreen({
  showAll = false,
}: {
  showAll?: boolean;
}) {
  const { albums, loading: albumsLoading } = useAlbums(); // ✅ Utiliser le contexte

  // State for album data
  const [, setAlbum] = useState<any>(null);
  const [, setShuffledArtists] = useState<Album[]>([]);
  const [artists, setArtists] = useState<Album[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { playSong } = useAudio();

  // ✅ Fonction modifiée - extrait les albums Tambour des albums du contexte
  const extractTambourAlbums = useCallback((albumsData: any[]): any[] => {
    const tambourAlbums: any[] = [];

    // Parcourir tous les albums
    albumsData.forEach((albumItem: any) => {
      // Vérifier si cet album a la source "tambour"
      if (albumItem.source === "tambour") {
        if (
          albumItem.artist &&
          albumItem.tracks &&
          albumItem.tracks.length > 0
        ) {
          tambourAlbums.push({
            id: albumItem.id,
            artist: albumItem.artist,
            backgroundColor: albumItem.backgroundColor || Colors.dark.accent,
            image: albumItem.image || "",
            released: albumItem.released || "",
            type: albumItem.type || "tambour",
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

    console.log(`📊 Found ${tambourAlbums.length} Tambour albums from context`);
    return tambourAlbums;
  }, []);

  // ✅ Fonction modifiée - plus d'appel Firebase
  const fetchTambour = useCallback(() => {
    try {
      setLoading(true);
      setError(null);
      console.log("🔍 Fetching Tambour artists from AlbumContext...");

      // ✅ Utiliser les albums du contexte
      if (!albums || albums.length === 0) {
        console.log("❌ No albums data available");
        setError("لا توجد بيانات");
        setArtists([]);
        setShuffledArtists([]);
        setLoading(false);
        return;
      }

      const tambourAlbums = extractTambourAlbums(albums);
      console.log(`✅ Found ${tambourAlbums.length} Tambour albums`);

      if (tambourAlbums.length === 0) {
        setError("لا يوجد فنانين Tambour");
        setArtists([]);
        setShuffledArtists([]);
        setLoading(false);
        return;
      }

      // Filter out any artists with empty names or no tracks
      const validArtists = tambourAlbums.filter(
        (artistItem) =>
          artistItem.artist &&
          artistItem.artist.trim() !== "" &&
          artistItem.tracks &&
          artistItem.tracks.length > 0,
      );

      console.log(`✅ ${validArtists.length} valid artists with content`);

      if (validArtists.length === 0) {
        setError("لا توجد بيانات كاملة لفنانين Tambour");
        setArtists([]);
        setShuffledArtists([]);
        setLoading(false);
        return;
      }

      // Shuffle the artists
      const shuffled = [...validArtists];
      for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
      }

      setArtists(validArtists);
      setShuffledArtists(shuffled.slice(0, 8));

      // If only one album, set it for display
      if (validArtists.length === 1) {
        setAlbum(validArtists[0]);
      } else if (validArtists.length > 1) {
        setAlbum(shuffled[0]);
      } else {
        setAlbum(null);
      }
    } catch (err: any) {
      console.error("❌ Error fetching Tambour artists:", err);
      setError(err.message || "فشل تحميل بيانات Tambour");
      setArtists([]);
      setShuffledArtists([]);
    } finally {
      setLoading(false);
    }
  }, [albums, extractTambourAlbums]);

  // ✅ Charger quand les albums sont prêts
  useEffect(() => {
    if (!albumsLoading && albums.length > 0) {
      fetchTambour();
    }
  }, [albumsLoading, albums.length, fetchTambour]);

  function getRandomAlbums(arr: any[] = [], n: number): any[] {
    if (!Array.isArray(arr)) return [];

    const shuffled = [...arr];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }

    return shuffled.slice(0, n);
  }

  const previewAlbums = getRandomAlbums(artists, 6);

  // Loading state - attendre que les albums du contexte soient chargés
  if ((albumsLoading || loading) && artists.length === 0) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
          backgroundColor: "#121212",
        }}
      >
        <Text style={{ color: Colors.dark.text }}>جاري التحميل...</Text>
      </View>
    );
  }

  // Error state
  if (error && artists.length === 0) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
          backgroundColor: "#121212",
        }}
      >
        <Text style={{ color: Colors.dark.error }}>{error}</Text>
        <TouchableOpacity
          style={{
            marginTop: 16,
            backgroundColor: Colors.dark.accent,
            paddingHorizontal: 20,
            paddingVertical: 10,
            borderRadius: 8,
          }}
          onPress={fetchTambour}
        >
          <Text style={{ color: Colors.dark.text }}>إعادة المحاولة</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const playFromAlbum = (albumItem: any) => {
    try {
      // Comprehensive null check
      if (!albumItem || typeof albumItem !== "object") {
        console.log("❌ Album invalid:", albumItem);
        if (ToastAndroid) {
          ToastAndroid.show("الألبوم غير متوفر", ToastAndroid.SHORT);
        }
        return;
      }

      // Safe album properties with defaults
      const safeAlbum = {
        id: albumItem?.id ?? "unknown",
        title: albumItem?.title ?? "بدون عنوان",
        artist: albumItem?.artist ?? "غير معروف",
        image: albumItem?.image ?? null,
        backgroundColor: albumItem?.backgroundColor ?? null,
      };

      // Get tracks safely
      const tracks = Array.isArray(albumItem?.tracks)
        ? albumItem.tracks.filter((t: any) => t && typeof t === "object")
        : [];

      if (tracks.length === 0) {
        console.log("❌ No valid tracks in album:", safeAlbum.title);
        if (ToastAndroid) {
          ToastAndroid.show("لا يوجد أغاني في هذا الألبوم", ToastAndroid.SHORT);
        }
        return;
      }

      const firstTrackRaw = tracks[0];

      if (!firstTrackRaw) {
        console.log("❌ First track is null");
        return;
      }

      // Safe first track with all possible fallbacks
      const firstTrack = {
        id: firstTrackRaw?.id ?? `${safeAlbum.id}-0`,
        title: firstTrackRaw?.title ?? safeAlbum.title,
        artist:
          firstTrackRaw?.artist ??
          safeAlbum.artist ??
          firstTrackRaw?.poet ??
          "غير معروف",
        artwork: firstTrackRaw?.artwork ?? safeAlbum.image ?? null,
        backgroundColor:
          firstTrackRaw?.backgroundColor ?? safeAlbum.backgroundColor ?? null,
        url: firstTrackRaw?.path ?? firstTrackRaw?.url ?? null,
        duration:
          typeof firstTrackRaw?.duration === "number"
            ? firstTrackRaw.duration
            : 300,
        poet: firstTrackRaw?.poet ?? null,
        composition: firstTrackRaw?.composition ?? null,
      };

      // Map all tracks safely
      const mappedTracks = tracks.map((t: any, i: number) => ({
        id: t?.id ?? `${safeAlbum.id}-${i}`,
        title: t?.title ?? safeAlbum.title,
        artist: t?.artist ?? safeAlbum.artist ?? t?.poet ?? "غير معروف",
        artwork: t?.artwork ?? safeAlbum.image ?? null,
        backgroundColor:
          t?.backgroundColor ?? safeAlbum.backgroundColor ?? null,
        url: t?.path ?? t?.url ?? null,
        duration: typeof t?.duration === "number" ? t.duration : 300,
        poet: t?.poet ?? null,
        composition: t?.composition ?? null,
      }));

      // Haptic feedback with error handling
      try {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      } catch (hapticError) {
        console.log("Haptic feedback error:", hapticError);
      }

      // Navigate to album detail
      if (safeAlbum.id && safeAlbum.id !== "unknown") {
        router.push({
          pathname: "/album-details/[albumId]",
          params: { albumId: String(safeAlbum.id) },
        });
      } else {
        console.log("⚠️ Album ID missing, cannot navigate");
      }

      console.log("✅ Playing from album:", {
        albumTitle: safeAlbum.title,
        trackTitle: firstTrack.title,
        trackCount: mappedTracks.length,
      });

      // Play the song
      playSong(firstTrack, safeAlbum.id, mappedTracks);
    } catch (error) {
      console.error("🔥 playFromAlbum crash:", error);
      if (ToastAndroid) {
        ToastAndroid.show("حدث خطأ أثناء تشغيل الأغنية", ToastAndroid.SHORT);
      }
    }
  };

  // If no preview albums, return null or message
  if (previewAlbums.length === 0) {
    return (
      <SafeAreaView style={styles.container}>
        <SectionHeader
          title="اغانى الطمبور"
          seeAllText={"عرض الكل"}
          onSeeAll={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            setTimeout(() => {
              router.push({
                pathname: "/tambour-albums" as any,
              });
            });
          }}
        />
        <View style={styles.listContent}>
          <Text
            style={{
              color: Colors.dark.textSecondary,
              textAlign: "center",
              padding: 20,
            }}
          >
            لا توجد ألبومات متاحة حالياً
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <SectionHeader
        title="اغانى الطمبور"
        seeAllText={"عرض الكل"}
        onSeeAll={() => {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          setTimeout(() => {
            router.push({
              pathname: "/tambour-albums" as any,
            });
          });
        }}
      />
      {/* Albums Grid */}
      <View
        style={[
          styles.listContent,
          {
            flexDirection: "row",
            flexWrap: "wrap",
            justifyContent: "space-between",
          },
        ]}
      >
        {previewAlbums.map((item: any, idx: number) => (
          <TouchableOpacity
            key={
              item.id
                ? `${item.id}-${idx}-${Math.random().toString(36).substr(2, 5)}`
                : `album-${idx}-${Math.random().toString(36).substr(2, 5)}`
            }
            style={styles.card}
            onPress={async () => {
              await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              playFromAlbum(item);
            }}
          >
            <OptimizedImage uri={item.image} style={styles.image} />
            <View style={styles.overlay} />
            <View style={styles.textContainer}>
              <Text style={styles.title}>{item.title}</Text>
              <Text style={styles.artist}>{item.artist}</Text>
            </View>
          </TouchableOpacity>
        ))}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#121212",
      marginTop: -spacing.lg - spacing.lg - spacing.lg,
      paddingTop: -spacing.lg -spacing.lg -10, // Compensate for negative margin
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 20,
  },
  row: {
    justifyContent: "space-between",
    marginBottom: 16,
  },
  card: {
    width: "48%",
    height: 200,
    borderRadius: scale(4),
    overflow: "hidden",
    marginBottom: 12,
  },
  image: {
    width: "100%",
    height: "100%",
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(242, 243, 184, 0.4)",
  },
  textContainer: {
    position: "absolute",
    bottom: 10,
    left: 10,
    right: 10,
  },
  artist: {
    color: Colors.dark.text,
    fontSize: 12,
    opacity: 0.9,
  },
  title: {
    color: Colors.dark.text,
    fontSize: 14,
    fontWeight: "bold",
    marginTop: 2,
  },
});
