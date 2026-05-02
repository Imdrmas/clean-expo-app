import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import React, { memo, useState } from "react";
import { Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import Colors from "../constants/Colors";
import { Artist } from "../types/artist";
import { fontSize, spacing } from "../utils/responsive";

interface ArtistCardProps {
  artist: Artist;
  onPress: (artist: Artist) => void;
}

const ArtistCard = memo(({ artist, onPress }: ArtistCardProps) => {
  const [imageError, setImageError] = useState(false);

  const formatFollowers = (count: number): string => {
    if (count >= 1000000) {
      return `${(count / 1000000).toFixed(1)}M`;
    }
    if (count >= 1000) {
      return `${(count / 1000).toFixed(1)}K`;
    }
    return count.toString();
  };

  // Get the best available image URL
  const getImageUrl = () => {
    if (!imageError) {
      // Try different possible image fields
      if (artist.imageUrl && artist.imageUrl.trim() !== "") {
        return artist.imageUrl;
      }
      if (artist.coverImage && artist.coverImage.trim() !== "") {
        return artist.coverImage;
      }
      if ((artist as any).image && (artist as any).image.trim() !== "") {
        return (artist as any).image;
      }
    }
    // Fallback image
    return "https://i.postimg.cc/QxWMzf4j/icon.png";
  };

  // Only use uri if it's a valid http/https URL
  const getImageSource = () => {
    const url = getImageUrl();
    if (url && (url.startsWith("http://") || url.startsWith("https://"))) {
      return { uri: url };
    }
    // fallback to icon
    return { uri: "https://i.postimg.cc/QxWMzf4j/icon.png" };
  };

  return (
    <TouchableOpacity
      style={styles.container}
      onPress={() => onPress(artist)}
      activeOpacity={0.8}
    >
      <View style={styles.imageContainer}>
        <Image
          source={getImageSource()}
          style={styles.image}
          resizeMode="cover"
          onError={() => setImageError(true)} // ✅ Handle image load errors
        />
        {artist.isVerified && (
          <View style={styles.verifiedBadge}>
            <Ionicons name="checkmark-circle" size={16} color="#1DA1F2" />
          </View>
        )}
        <LinearGradient
          colors={["transparent", "rgba(0,0,0,0.7)"]}
          style={styles.gradient}
        />
      </View>

      <View style={styles.info}>
        <Text style={styles.name} numberOfLines={1}>
          {artist.name}
        </Text>
        <View style={styles.followersContainer}>
          <Ionicons
            name="people-outline"
            size={12}
            color={Colors.dark.textSecondary}
          />
          <Text style={styles.followers}>
            {formatFollowers(artist.followers)} متابع
          </Text>
        </View>
        {artist.genres && artist.genres.length > 0 && (
          <Text style={styles.genres} numberOfLines={1}>
            {artist.genres.slice(0, 2).join(" • ")}
          </Text>
        )}
      </View>
    </TouchableOpacity>
  );
});

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    backgroundColor: Colors.dark.surface,
    marginHorizontal: spacing.md,
    marginVertical: spacing.xs,
    borderRadius: 12,

  },
  imageContainer: {
    position: "relative",
  },
  image: {
    width: 60,
    height: 60,
    borderRadius: 30,
  },
  gradient: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderRadius: 30,
  },
  verifiedBadge: {
    position: "absolute",
    bottom: -2,
    right: -2,
    backgroundColor: Colors.dark.background,
    borderRadius: 10,
  },
  info: {
    flex: 1,
    marginLeft: spacing.md,
  },
  name: {
    fontSize: fontSize.md,
    fontWeight: "600",
    color: Colors.dark.text,
    marginBottom: 2,
  },
  followersContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginBottom: 2,
  },
  followers: {
    fontSize: fontSize.xs,
    color: Colors.dark.textSecondary,
  },
  genres: {
    fontSize: fontSize.xs,
    color: Colors.dark.textTertiary,
  },
});

ArtistCard.displayName = "ArtistCard";

export default ArtistCard;
