import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { StyleSheet, TouchableOpacity, View, ViewStyle } from "react-native";
import Colors from "../constants/Colors";
import { useAudio } from "../context/AudioContext";
import * as Haptics from "expo-haptics";

interface FloatingPlayPauseButtonProps {
  style?: ViewStyle;
}

const FloatingPlayPauseButton: React.FC<FloatingPlayPauseButtonProps> = ({
  style,
}) => {
  const { isPlaying, togglePlayPause, currentSong } = useAudio();

  if (!currentSong) return null;

  return (
    <View style={[styles.fabWrapper, style]} pointerEvents="box-none">
      <TouchableOpacity
        style={styles.fab}
        onPress={async () => {
          await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          togglePlayPause();
        }}
        activeOpacity={0.85}
      >
        <Ionicons name={isPlaying ? "pause" : "play"} size={32} color="#fff" />
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  fabWrapper: {
    position: "absolute",
    bottom: 40,
    right: 30,
    zIndex: 1000,
    alignItems: "center",
    justifyContent: "center",
    pointerEvents: "box-none",
  },
  fab: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: Colors.dark.accent,
    justifyContent: "center",
    alignItems: "center",
    elevation: 6,
    shadowColor: "#000",
    shadowOpacity: 0.3,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 8,
  },
});

export default FloatingPlayPauseButton;
