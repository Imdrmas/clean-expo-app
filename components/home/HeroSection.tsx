// components/home/HeroSection.tsx
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import Colors from "../../constants/Colors";
import { OptimizedImage } from "./OptimizedImage";
import { Image } from "expo-image";

interface HeroSectionProps {
  featured: any;
  currentSong: any;
  isPlaying: boolean;
  onPlay: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  featured,
  currentSong,
  isPlaying,
  onPlay,
}) => {
  if (!featured) return null;

  return (
    <View style={styles.container}>
      <Image
        source={featured.image}
        style={styles.backgroundImage}
        contentFit="cover"
        cachePolicy="memory-disk"
        transition={200}
      />
      <LinearGradient
        colors={["transparent", "rgba(0,0,0,0.8)"]}
        style={styles.gradient}
      >
        <View style={styles.content}>
          <Text style={styles.albumTitle}>{featured.title}</Text>
          <Text style={styles.artistName}>{featured.artist}</Text>
          <TouchableOpacity style={styles.playButton} onPress={onPlay}>
            <Ionicons
              name={isPlaying ? "pause" : "play"}
              size={24}
              color="#fff"
            />
            <Text style={styles.playButtonText}>
              {isPlaying ? "إيقاف" : "تشغيل"}
            </Text>
          </TouchableOpacity>
        </View>
      </LinearGradient>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    height: 400,
    borderRadius: 16,
    overflow: "hidden",
    marginBottom: 16,
  },
  backgroundImage: {
    width: "100%",
    height: "100%",
  },
  gradient: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: "100%",
    justifyContent: "flex-end",
    padding: 16,
  },
  content: {
    gap: 8,
  },
  albumTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#fff",
  },
  artistName: {
    fontSize: 14,
    color: "rgba(255,255,255,0.8)",
  },
  playButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.dark.accent,
    alignSelf: "flex-start",
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 25,
    gap: 8,
  },
  playButtonText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "600",
  },
});
