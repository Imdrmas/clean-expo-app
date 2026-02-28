import React from "react";
import { View, Text, Image, TouchableOpacity, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import Colors from "../constants/Colors"; // adjust path

interface Song {
  id: string;
  title: string;
  artist: string;
  duration: number;
  coverArt?: string;
}

interface SongCardProps {
  song: Song;
  onPress: () => void;
  onMenuPress?: () => void;
  isPlaying?: boolean;
  theme?: "light" | "dark"; // for future theming support
}

export function SongCard({
  song,
  onPress,
  onMenuPress,
  isPlaying,
  theme = "light", // default
}: SongCardProps) {
  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  return (
    <TouchableOpacity style={styles.container} onPress={onPress}>
      {song.coverArt ? (
        <Image source={{ uri: song.coverArt }} style={styles.coverArt} />
      ) : (
        <View style={[styles.coverArt, styles.placeholderCover]}>
          <Ionicons name="musical-note" size={24} color={Colors.light.icon} />
        </View>
      )}

      <View style={styles.info}>
        <Text
          style={[
            styles.title,
            { color: isPlaying ? Colors.light.tint : Colors.light.text },
          ]}
          numberOfLines={1}
        >
          {song.title}
        </Text>
        <Text style={styles.artist} numberOfLines={1}>
          {song.artist}
        </Text>
      </View>

      <View style={styles.rightContainer}>
        <Text style={styles.duration}>{formatDuration(song.duration)}</Text>
        {onMenuPress && (
          <TouchableOpacity onPress={onMenuPress} style={styles.menuButton}>
            <Ionicons
              name="ellipsis-vertical"
              size={20}
              color={Colors.light.icon}
            />
          </TouchableOpacity>
        )}
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    padding: 12,
    alignItems: "center",
    backgroundColor: Colors.light.background,
    borderBottomWidth: 1,
    borderBottomColor: Colors.light.border,
  },
  coverArt: {
    width: 50,
    height: 50,
    borderRadius: 8,
    marginRight: 12,
  },
  placeholderCover: {
    backgroundColor: Colors.light.cardBackground,
    justifyContent: "center",
    alignItems: "center",
  },
  info: {
    flex: 1,
    marginRight: 8,
  },
  title: {
    fontSize: 16,
    fontWeight: "500",
    marginBottom: 4,
  },
  artist: {
    fontSize: 14,
    color: Colors.light.icon,
  },
  rightContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  duration: {
    fontSize: 14,
    color: Colors.light.icon,
    marginRight: 8,
  },
  menuButton: {
    padding: 4,
  },
});
