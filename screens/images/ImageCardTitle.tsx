// components/ImageCardTitle.tsx
import { OptimizedImage } from "@/src/components/home/OptimizedImage";
import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import Colors from "../../constants/Colors";
import { fontSize, scale, scaleFont, spacing } from "../../utils/responsive";

interface ImageCardTitleProps {
  item: any; // This should be the full album object
  onPlay: (album: any) => void;
}

const ImageCardTitle: React.FC<ImageCardTitleProps> = ({ item, onPlay }) => {
  // Add a check to ensure item is valid
  if (!item || typeof item !== "object" || !item.image) {
    console.warn("Invalid or missing image in item for ImageCardTitle:", item);
    return null;
  }

  return (
    <TouchableOpacity
      style={[
        styles.container,
        {
          backgroundColor: Colors.dark.cardBackground,
          borderColor: Colors.dark.border,
        },
      ]}
      onPress={() => onPlay(item)}
      activeOpacity={0.9}
    >
      <View style={styles.imageWrapper}>
        <OptimizedImage
          uri={item.image}
          style={styles.image}
          resizeMode="cover"
        />
        <View
          style={[styles.playButton, { backgroundColor: Colors.dark.tint }]}
        >
          <Ionicons name="play" size={scaleFont(20)} color="#FFFFFF" />
        </View>
      </View>

      <View style={styles.content}>
        <Text
          style={[styles.title, { color: Colors.dark.text }]}
          numberOfLines={1}
        >
          {item.artist}
        </Text>
        <Text
          style={[styles.artist, { color: Colors.dark.textSecondary }]}
          numberOfLines={1}
        >
          جميع الاغاني
        </Text>
        <Text
          style={[styles.year, { color: Colors.dark.textTertiary }]}
          numberOfLines={1}
        >
          {item.released}
        </Text>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    width: scale(160),
    marginHorizontal: spacing.xs,
    borderRadius: scale(12),
    borderWidth: 1,
    overflow: "hidden",
  },
  imageWrapper: {
    position: "relative",
    width: "100%",
    aspectRatio: 1,
  },
  image: {
    width: "100%",
    height: "100%",
  },
  playButton: {
    position: "absolute",
    bottom: spacing.sm,
    right: spacing.sm,
    width: scale(36),
    height: scale(36),
    borderRadius: scale(18),
    justifyContent: "center",
    alignItems: "center",
    opacity: 0.9,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  content: {
    padding: spacing.sm,
  },
  title: {
    fontSize: fontSize.sm,
    fontWeight: "600",
    marginBottom: spacing.xs,
  },
  artist: {
    fontSize: fontSize.xs,
    marginBottom: spacing.xs,
  },
  year: {
    fontSize: fontSize.xs,
  },
});

export default ImageCardTitle;
