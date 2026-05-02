import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import Colors from "../constants/Colors";
import { useAudio } from "../context/AudioContext";
import { OptimizedImage } from "./home/OptimizedImage";

const MusicPlayerBar: React.FC = () => {
  const { currentSong, isPlaying, togglePlayPause, playNext, playPrevious } =
    useAudio();

  if (!currentSong) return null;

  return (
    <View style={styles.container}>
      <OptimizedImage
        uri={
          currentSong.artwork
            ? currentSong.artwork
            : "https://i.postimg.cc/QxWMzf4j/icon.png"
        }
        style={styles.artwork}
        resizeMode="cover"
      />

      <View style={styles.info}>
        <Text style={styles.title} numberOfLines={1}>
          {currentSong.title}
        </Text>
        <Text style={styles.artist} numberOfLines={1}>
          {currentSong.artist}
        </Text>
      </View>
      <View style={styles.controls}>
        <TouchableOpacity onPress={playPrevious} style={styles.controlBtn}>
          <Ionicons name="play-skip-back" size={28} color={Colors.dark.text} />
        </TouchableOpacity>
        <TouchableOpacity onPress={togglePlayPause} style={styles.controlBtn}>
          <Ionicons
            name={isPlaying ? "pause" : "play"}
            size={32}
            color={Colors.dark.accent}
          />
        </TouchableOpacity>
        <TouchableOpacity onPress={playNext} style={styles.controlBtn}>
          <Ionicons
            name="play-skip-forward"
            size={28}
            color={Colors.dark.text}
          />
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.dark.cardBackground,
    padding: 10,
    borderTopWidth: 1,
    borderColor: Colors.dark.border,
    elevation: 8,
  },
  artwork: {
    width: 48,
    height: 48,
    borderRadius: 8,
    backgroundColor: Colors.dark.surfaceVariant,
    marginRight: 12,
  },
  info: {
    flex: 1,
    justifyContent: "center",
  },
  title: {
    fontSize: 16,
    fontWeight: "bold",
    color: Colors.dark.text,
  },
  artist: {
    fontSize: 13,
    color: Colors.dark.textSecondary,
  },
  controls: {
    flexDirection: "row",
    alignItems: "center",
    marginLeft: 8,
  },
  controlBtn: {
    marginHorizontal: 4,
    padding: 4,
  },
});

export default MusicPlayerBar;
