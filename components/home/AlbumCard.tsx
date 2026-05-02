// components/home/AlbumCard.tsx (example)
import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import Colors from "../../constants/Colors";
import { OptimizedImage } from "./OptimizedImage";

interface AlbumCardProps {
  album: any;
  onPress: () => void;
}

export const AlbumCard: React.FC<AlbumCardProps> = ({ album, onPress }) => {
  return (
    <TouchableOpacity
      style={styles.container}
      onPress={onPress}
      activeOpacity={0.8}
    >
      <OptimizedImage
        uri={album.image}
        style={styles.image}
        resizeMode="cover"
        showLoader={true}
      />
      <View style={styles.info}>
        <Text style={styles.title} numberOfLines={1}>
          {album.title}
        </Text>
        <Text style={styles.artist} numberOfLines={1}>
          {album.artist}
        </Text>
        <View style={styles.meta}>
          <Ionicons
            name="musical-notes"
            size={12}
            color={Colors.dark.textSecondary}
          />
          <Text style={styles.trackCount}>
            {album.tracks?.length || 0} أغاني
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    backgroundColor: Colors.dark.surface,
    borderRadius: 12,
    marginHorizontal: 16,
    marginVertical: 8,
    padding: 12,
    alignItems: "center",
  },
  image: {
    width: 60,
    height: 60,
    borderRadius: 8,
    marginRight: 12,
  },
  info: {
    flex: 1,
  },
  title: {
    fontSize: 16,
    fontWeight: "600",
    color: Colors.dark.text,
    marginBottom: 4,
  },
  artist: {
    fontSize: 14,
    color: Colors.dark.textSecondary,
    marginBottom: 4,
  },
  meta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  trackCount: {
    fontSize: 12,
    color: Colors.dark.textTertiary,
  },
});
