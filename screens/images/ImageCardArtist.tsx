import { OptimizedImage } from "@/src/components/home/OptimizedImage";
import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import Colors from "../../constants/Colors";
import { fontSize, spacing } from "../../utils/responsive";

interface ImageCardArtistProps {
  artist: any;
  onPress: () => void;
}

const ImageCardArtist: React.FC<ImageCardArtistProps> = ({
  artist,
  onPress,
}) => {
  if (!artist) return null;

  const imageUrl = artist.image || artist.imageUrl || artist.coverImage;

  const title = artist.title || artist.name || artist.artist || "بدون عنوان";

  const subtitle = artist.artist || artist.name || artist.type || "";

  return (
    <TouchableOpacity
      style={styles.container}
      onPress={onPress}
      activeOpacity={0.85}
    >
      <View style={styles.imageContainer}>
        {imageUrl ? (
          <OptimizedImage
            uri={imageUrl}
            style={styles.image}
            resizeMode="cover"
          />
        ) : (
          <View style={styles.placeholderImage}>
            <Ionicons
              name="musical-notes"
              size={30}
              color={Colors.dark.textSecondary}
            />
          </View>
        )}
      </View>

      <View style={styles.info}>
        <Text style={styles.title} numberOfLines={1}>
          {title}
        </Text>

        {!!subtitle && subtitle !== title && (
          <Text style={styles.subtitle} numberOfLines={1}>
            {subtitle}
          </Text>
        )}

        {!!artist.tracks?.length && (
          <View style={styles.trackCountContainer}>
            <Ionicons
              name="musical-notes-outline"
              size={10}
              color={Colors.dark.textTertiary}
            />
            <Text style={styles.trackCount}>
              {artist.tracks.length}{" "}
              {artist.tracks.length === 1 ? "أغنية" : "أغاني"}
            </Text>
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    width: 140,
    marginHorizontal: spacing.xs,
    backgroundColor: Colors.dark.surface,
    borderRadius: 12,
    overflow: "hidden",
  },
  imageContainer: {
    position: "relative",
    width: "100%",
    height: 140,
    backgroundColor: Colors.dark.surfaceVariant,
  },
  image: {
    width: "100%",
    height: "100%",
  },
  imageLoader: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.3)",
  },
  placeholderImage: {
    width: "100%",
    height: "100%",
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: Colors.dark.surfaceVariant,
  },
  info: {
    padding: spacing.sm,
  },
  title: {
    fontSize: fontSize.sm,
    fontWeight: "600",
    color: Colors.dark.text,
    marginBottom: 2,
    textAlign: "center",
  },
  subtitle: {
    fontSize: fontSize.xs,
    color: Colors.dark.textSecondary,
    textAlign: "center",
    marginBottom: 4,
  },
  trackCountContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
  },
  trackCount: {
    fontSize: fontSize.xs,
    color: Colors.dark.textTertiary,
  },
});

export default ImageCardArtist;
