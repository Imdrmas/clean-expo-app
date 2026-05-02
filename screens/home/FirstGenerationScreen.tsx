// screens/FirstGenerationScreen.tsx

import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useCallback, useEffect, useState } from "react";
import {
  FlatList,
  StyleSheet,
  Text,
  ToastAndroid,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Colors from "../../constants/Colors";
import { useAlbums } from "../../context/AlbumContext"; // ✅ NOUVEL IMPORT
import { useAudio } from "../../context/AudioContext";
import { fontSize, spacing } from "../../utils/responsive";
import ImageCardArtist from "../images/ImageCardArtist";

const FirstGenerationScreen: React.FC = () => {
  const { playSong } = useAudio();
  const { albums, loading: albumsLoading } = useAlbums(); // ✅ Utiliser le contexte

  const [randomAlbums, setRandomAlbums] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // ✅ Fonction modifiée - extrait les albums FirstGeneration des albums du contexte
  const extractFirstGenerationAlbums = useCallback(
    (albumsData: any[]): any[] => {
      const firstGenerationAlbums: any[] = [];

      // Parcourir tous les albums
      albumsData.forEach((albumItem: any) => {
        // Vérifier si cet album a la source "first-generation"
        if (albumItem.source === "first-generation") {
          if (
            albumItem.artist &&
            albumItem.tracks &&
            albumItem.tracks.length > 0
          ) {
            firstGenerationAlbums.push({
              id: albumItem.id,
              artist: albumItem.artist,
              backgroundColor: albumItem.backgroundColor || Colors.dark.accent,
              image: albumItem.image || "",
              released: albumItem.released || "",
              type: albumItem.type || "first-generation",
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

      console.log(
        `📊 Found ${firstGenerationAlbums.length} FirstGeneration albums from context`,
      );
      return firstGenerationAlbums;
    },
    [],
  );

  // ✅ Fonction modifiée - plus d'appel Firebase
  const fetchFirstGeneration = useCallback(() => {
    try {
      setLoading(true);
      setError(null);
      console.log("🔍 Fetching FirstGeneration from AlbumContext...");

      // ✅ Utiliser les albums du contexte
      if (!albums || albums.length === 0) {
        console.log("❌ No albums data available");
        setError("لا توجد بيانات");
        setRandomAlbums([]);
        setLoading(false);
        return;
      }

      // Extraire les albums FirstGeneration
      const firstGenerationAlbums = extractFirstGenerationAlbums(albums);
      console.log(
        `✅ Found ${firstGenerationAlbums.length} FirstGeneration albums`,
      );

      if (firstGenerationAlbums.length === 0) {
        setError("لا يوجد فنانين");
        setRandomAlbums([]);
        setLoading(false);
        return;
      }

      // Filtrer les albums valides
      const validAlbums = firstGenerationAlbums.filter(
        (albumItem) =>
          albumItem.artist &&
          albumItem.artist.trim() !== "" &&
          albumItem.tracks &&
          albumItem.tracks.length > 0,
      );

      console.log(`✅ ${validAlbums.length} valid albums with content`);

      if (validAlbums.length === 0) {
        setError("لا توجد بيانات كاملة للفنانين");
        setRandomAlbums([]);
        setLoading(false);
        return;
      }

      // Mélanger les albums
      const shuffled = [...validAlbums];
      for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
      }

      setRandomAlbums(shuffled.slice(0, 8));
    } catch (err: any) {
      console.error("❌ Error fetching FirstGeneration albums:", err);
      setError(err.message || "فشل تحميل البيانات");
      setRandomAlbums([]);
    } finally {
      setLoading(false);
    }
  }, [albums, extractFirstGenerationAlbums]);

  // ✅ Charger quand les albums sont prêts
  useEffect(() => {
    if (!albumsLoading && albums.length > 0) {
      fetchFirstGeneration();
    }
  }, [albumsLoading, albums.length, fetchFirstGeneration]);

  const handlePlayFromAlbum = (album: any) => {
    setTimeout(() => playFromAlbum(album), 0);
  };

  const playFromAlbum = (album: any) => {
    try {
      // Comprehensive null check
      if (!album || typeof album !== "object") {
        console.log("❌ Album invalid:", album);
        if (ToastAndroid) {
          ToastAndroid.show("الألبوم غير متوفر", ToastAndroid.SHORT);
        }
        return;
      }

      // Safe album properties with defaults
      const safeAlbum = {
        id: album?.id ?? `album-${Date.now()}`,
        title: album?.title ?? "بدون عنوان",
        artist: album?.artist ?? album?.type ?? "غير معروف",
        image: album?.image ?? null,
        backgroundColor: album?.backgroundColor ?? null,
        released: album?.released ?? null,
      };

      // Get tracks safely - ensure tracks is an array
      const tracks = Array.isArray(album?.tracks)
        ? album.tracks.filter((t: any) => t && typeof t === "object" && t.path)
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
        title: firstTrackRaw?.title || safeAlbum.title || "بدون عنوان",
        artist:
          album?.artist || firstTrackRaw?.artist || album?.type || "غير معروف",
        artwork: firstTrackRaw?.artwork || album?.image || null,
        url: firstTrackRaw?.path || firstTrackRaw?.url || null,
        duration:
          typeof firstTrackRaw?.duration === "number"
            ? firstTrackRaw.duration
            : 300,
        poet: firstTrackRaw?.poet || null,
        composition: firstTrackRaw?.composition || null,
        backgroundColor:
          firstTrackRaw?.backgroundColor || album?.backgroundColor || null,
      };

      // Map all tracks safely
      const mappedTracks = tracks.map((t: any, i: number) => ({
        id: t?.id ?? `${safeAlbum.id}-${i}`,
        title: t?.title || safeAlbum.title || "بدون عنوان",
        artist: album?.artist || t?.artist || album?.type || "غير معروف",
        artwork: t?.artwork || album?.image || null,
        url: t?.path || t?.url || null,
        duration: typeof t?.duration === "number" ? t.duration : 300,
        poet: t?.poet || null,
        composition: t?.composition || null,
        backgroundColor: t?.backgroundColor || album?.backgroundColor || null,
      }));

      // Validate URL exists for first track
      if (!firstTrack.url) {
        console.log("❌ First track has no URL:", firstTrack.title);
        if (ToastAndroid) {
          ToastAndroid.show("مسار الأغنية غير متوفر", ToastAndroid.SHORT);
        }
        return;
      }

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

      // Play the song
      playSong(firstTrack, safeAlbum.id, mappedTracks);
    } catch (error) {
      console.error("🔥 playFromAlbum crash:", error);
      if (ToastAndroid) {
        ToastAndroid.show("حدث خطأ أثناء تشغيل الأغنية", ToastAndroid.SHORT);
      }
    }
  };

  // Loading state - attendre que les albums du contexte soient chargés
  if ((albumsLoading || loading) && randomAlbums.length === 0) {
    return (
      <SafeAreaView
        style={[styles.safeArea, { backgroundColor: "transparent" }]}
      >
        <View style={styles.container}>
          <View style={styles.header}>
            <Text
              style={[
                styles.headerSubtitle,
                { color: Colors.dark.textSecondary },
              ]}
            >
              جاري التحميل...
            </Text>
          </View>
        </View>
      </SafeAreaView>
    );
  }

  // Error state
  if (error && randomAlbums.length === 0) {
    return (
      <SafeAreaView
        style={[styles.safeArea, { backgroundColor: "transparent" }]}
      >
        <View style={styles.container}>
          <View style={styles.header}>
            <Text style={[styles.headerSubtitle, { color: Colors.dark.error }]}>
              {error}
            </Text>
            <TouchableOpacity
              style={{
                marginTop: spacing.md,
                backgroundColor: Colors.dark.accent,
                paddingHorizontal: spacing.lg,
                paddingVertical: spacing.sm,
                borderRadius: 8,
                alignSelf: "center",
              }}
              onPress={fetchFirstGeneration}
            >
              <Text style={{ color: Colors.dark.text, fontWeight: "bold" }}>
                إعادة المحاولة
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: "transparent" }]}>
      <View style={styles.container}>
        <View
          style={[
            styles.sectionDivider,
            { backgroundColor: Colors.dark.border },
          ]}
        />
        {/* Header */}
        <View style={styles.header}>
          <Text
            style={[
              styles.headerSubtitle,
              { color: Colors.dark.textSecondary },
            ]}
          >
            ألبومات مختارة لك
          </Text>
        </View>

        {/* Horizontal Albums List */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View style={{ flex: 1, minWidth: 0 }}>
              <Text
                style={[
                  styles.sectionTitle,
                  { color: Colors.dark.text, flexShrink: 1, flexWrap: "wrap" },
                ]}
                numberOfLines={2}
                ellipsizeMode="tail"
              >
                الجيل الاول للأغنية السودانية
              </Text>
            </View>
            <TouchableOpacity
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                router.push("/first-generation-albums");
              }}
              activeOpacity={0.7}
            >
              <Text
                style={[
                  styles.sectionAction,
                  { color: Colors.dark.tint, fontSize: 22 },
                ]}
              >
                الكل
              </Text>
            </TouchableOpacity>
          </View>

          <FlatList
            data={randomAlbums}
            horizontal
            showsHorizontalScrollIndicator={false}
            keyExtractor={(item) => item.id || `album-${Math.random()}`}
            contentContainerStyle={styles.flatListContent}
            renderItem={({ item }) => (
              <ImageCardArtist
                artist={item}
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  playFromAlbum(item);
                }}
              />
            )}
            // RTL support for Arabic
            inverted={true}
            ListEmptyComponent={
              <View style={{ padding: spacing.lg }}>
                <Text style={{ color: Colors.dark.textSecondary }}>
                  لا توجد ألبومات متاحة
                </Text>
              </View>
            }
          />
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  container: {
    flex: 1,
    marginTop: -spacing.lg - spacing.lg,
    marginBottom: -spacing.lg,
  },
  sectionDivider: {
    height: 1,
    opacity: 0.5,
    marginHorizontal: 4,
    marginBottom: spacing.sm,
  },
  header: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xs,
  },
  headerTitle: {
    fontSize: fontSize.xxxl,
    fontWeight: "bold",
    marginBottom: spacing.xs,
  },
  headerSubtitle: {
    fontSize: fontSize.md,
  },
  section: {
    marginBottom: spacing.xl,
    marginTop: 0,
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
  },
  sectionAction: {
    fontSize: fontSize.sm,
    fontWeight: "500",
  },
  flatListContent: {
    paddingHorizontal: spacing.lg,
    gap: spacing.sm,
  },
});

export default FirstGenerationScreen;
