import React, { useEffect, useRef } from "react";
import {
  Animated,
  Easing,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import Colors from "../constants/Colors";
import { useAudio } from "../context/AudioContext";
import { useResponsive } from "../hooks/useResponsive";

type SpinnerSize = "small" | "medium" | "large";

interface AudioSpinnerProps {
  size?: SpinnerSize;
  color?: string;
  isPlaying?: boolean; // Optional prop to control spinner visibility
}

const AudioSpinner: React.FC<AudioSpinnerProps> = ({
  size = "large",
  color,
  isPlaying: propIsPlaying,
}) => {
  const {
    currentSong,
    isPlaying: contextIsPlaying,
    togglePlayPause,
  } = useAudio();
  const { scaleFont } = useResponsive();

  const isPlaying =
    propIsPlaying !== undefined ? propIsPlaying : contextIsPlaying;

  // Equalizer bars animation values
  const barHeights = [
    useRef(new Animated.Value(0.3)).current,
    useRef(new Animated.Value(0.7)).current,
    useRef(new Animated.Value(0.5)).current,
    useRef(new Animated.Value(0.9)).current,
    useRef(new Animated.Value(0.4)).current,
    useRef(new Animated.Value(0.8)).current,
    useRef(new Animated.Value(0.6)).current,
  ];

  const animationRef = useRef<Animated.CompositeAnimation | null>(null);

  const sizes: Record<SpinnerSize, number> = {
    small: scaleFont(40),
    medium: scaleFont(55),
    large: scaleFont(70),
  };

  const containerSize = sizes[size];
  const mainColor = color || Colors.dark.tint;

  useEffect(() => {
    if (isPlaying) {
      // Reset all bars
      barHeights.forEach((bar) => bar.setValue(0.3));

      // Create animated sequence for each bar with different timing
      const animations = barHeights.map((bar, index) =>
        Animated.loop(
          Animated.sequence([
            Animated.timing(bar, {
              toValue: 1.2 + Math.random() * 0.8,
              duration: 300 + index * 50,
              easing: Easing.inOut(Easing.ease),
              useNativeDriver: true,
            }),
            Animated.timing(bar, {
              toValue: 0.3 + Math.random() * 0.5,
              duration: 300 + index * 50,
              easing: Easing.inOut(Easing.ease),
              useNativeDriver: true,
            }),
          ]),
        ),
      );

      // Stagger the animations for a more realistic equalizer effect
      animationRef.current = Animated.parallel(animations);
      animationRef.current.start();
    } else {
      animationRef.current?.stop();
      // Reset bars to minimum
      barHeights.forEach((bar) => bar.setValue(0.3));
    }

    return () => {
      animationRef.current?.stop();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isPlaying]);

  if (!currentSong) return null;

  const renderEqualizer = () => {
    const barWidth = (containerSize * 0.6) / barHeights.length;
    const maxBarHeight = containerSize * 0.4;

    return (
      <View
        style={[
          styles.equalizerContainer,
          {
            width: containerSize * 0.8,
            height: maxBarHeight + 10,
          },
        ]}
      >
        {barHeights.map((barHeight, index) => (
          <Animated.View
            key={index}
            style={[
              styles.equalizerBar,
              {
                width: barWidth,
                height: maxBarHeight, // fixed
                backgroundColor: mainColor,
                marginHorizontal: barWidth * 0.3,
                transform: [{ scaleY: barHeight }], // 🔥 animate this
              },
            ]}
          />
        ))}
      </View>
    );
  };

  return (
    <TouchableOpacity
      onPress={togglePlayPause}
      activeOpacity={0.7}
      style={{ alignItems: "center" }}
    >
      <View
        style={[
          styles.wrapper,
          {
            width: containerSize,
            height: containerSize,
            borderRadius: containerSize / 2,
          },
        ]}
      >
        {/* Transparent background with subtle gradient effect */}
        <View style={[styles.transparentBackground]} />

        {/* Equalizer bars - shown only when playing */}
        {isPlaying && renderEqualizer()}
      </View>

      <Text
        style={[styles.songTitle, { color: Colors.dark.text }]}
        numberOfLines={1}
      >
        {currentSong.title}
      </Text>
    </TouchableOpacity>
  );
};

export default AudioSpinner;

const styles = StyleSheet.create({
  wrapper: {
    justifyContent: "center",
    alignItems: "center",
    position: "relative",
  },

  transparentBackground: {
    position: "absolute",
    width: "100%",
    height: "100%",
    borderRadius: 999,
    backgroundColor: "transparent",
  },

  equalizerContainer: {
    position: "absolute",
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "flex-end",
    bottom: -5,
    zIndex: 2,
  },

  equalizerBar: {
    borderRadius: 2,
    opacity: 0.9,
  },

  center: {
    justifyContent: "center",
    alignItems: "center",
    overflow: "hidden",
    zIndex: 3,
    backgroundColor: "transparent",
  },

  glassEffect: {
    width: "100%",
    height: "100%",
    borderRadius: 999,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    backgroundColor: "rgba(255, 255, 255, 0.05)", // Subtle glass effect
    backdropFilter: "blur(5px)", // For web support
  },

  songTitle: {
    fontSize: 14,
    marginTop: 8,
    maxWidth: 120,
    textAlign: "center",
    opacity: 0.9,
  },
});
