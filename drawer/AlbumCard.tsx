import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import React, { memo, useState } from "react";
import { Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import Colors from "../constants/Colors";
import { Album } from "../types/album";
import { fontSize, spacing } from "../utils/responsive";

interface AlbumCardProps {
  album: Album;
  onPress: (album: Album) => void;
}

const AlbumCard = memo(({ album, onPress }: AlbumCardProps) => {
  const [imageError, setImageError] = useState(false);

  const getImageUrl = () => {
    if (imageError) {
      return "https://i.postimg.cc/QxWMzf4j/icon.png";
    }

    const possibleImageFields = [
      album.imageUrl,
      album.coverImage,
      album.artwork,
      album.image,
      album.cover,
      album.thumbnail,
      (album as any)?.img,
      (album as any)?.picture,
    ];

    for (const field of possibleImageFields) {
      if (typeof field === "string" && field.trim()) {
        if (field.startsWith("http://") || field.startsWith("https://")) {
          return field;
        }
        if (field.startsWith("/") || field.startsWith("./")) {
          return field;
        }
      }
    }

    const seed = album.title || album.artist || "album";
    return `https://via.placeholder.com/200/1a1a1a/ffffff?text=${encodeURIComponent(
      seed.substring(0, 3),
    )}`;
  };

  const trackCount = Number(album.tracks?.length ?? album.trackCount ?? 0);

  const safeArtist =
    album.artist ||
    album.artistName ||
    (typeof album.source === "string" ? album.source : "") ||
    "فنان";

  return (
    <TouchableOpacity
      style={styles.container}
      onPress={() => onPress(album)}
      activeOpacity={0.8}
    >
      <View style={styles.imageContainer}>
        <Image
          source={{ uri: getImageUrl() }}
          style={styles.image}
          resizeMode="cover"
          onError={() => setImageError(true)}
        />

        <LinearGradient
          colors={["transparent", "rgba(0,0,0,0.7)"]}
          style={styles.gradient}
        />

        <View style={styles.trackCountBadge}>
          <Ionicons
            name="musical-notes"
            size={12}
            color="#fff"
            style={{ marginRight: 4 }}
          />
          <Text style={styles.trackCountText}>{String(trackCount)}</Text>
        </View>
      </View>

      <View style={styles.info}>
        <Text style={styles.title} numberOfLines={1}>
          {album.title || "بدون عنوان"}
        </Text>

        <Text style={styles.artist} numberOfLines={1}>
          {safeArtist}
        </Text>

        {!!album.year && (
          <View style={styles.yearContainer}>
            <Ionicons
              name="calendar-outline"
              size={10}
              color={Colors.dark.textSecondary}
              style={{ marginRight: 4 }}
            />
            <Text style={styles.year}>{String(album.year)}</Text>
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
});

const styles = StyleSheet.create({
  container: {
    width: 160,
    marginHorizontal: spacing.sm,
    marginVertical: spacing.sm,
  },
  imageContainer: {
    position: "relative",
    borderRadius: 12,
    overflow: "hidden",
  },
  image: {
    width: 160,
    height: 160,
    borderRadius: 12,
    backgroundColor: Colors.dark.surfaceVariant,
  },
  gradient: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderRadius: 12,
  },
  trackCountBadge: {
    position: "absolute",
    bottom: 8,
    right: 8,
    backgroundColor: "rgba(0,0,0,0.7)",
    borderRadius: 12,
    paddingHorizontal: 6,
    paddingVertical: 2,
    flexDirection: "row",
    alignItems: "center",
  },
  trackCountText: {
    color: "#fff",
    fontSize: 10,
    fontWeight: "bold",
  },
  info: {
    marginTop: spacing.sm,
    paddingHorizontal: spacing.xs,
  },
  title: {
    fontSize: fontSize.sm,
    fontWeight: "600",
    color: Colors.dark.text,
    marginBottom: 2,
  },
  artist: {
    fontSize: fontSize.xs,
    color: Colors.dark.textSecondary,
    marginBottom: 2,
  },
  yearContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  year: {
    fontSize: fontSize.xs,
    color: Colors.dark.textTertiary,
  },
});

AlbumCard.displayName = "AlbumCard";

export default AlbumCard;
