import { Ionicons } from "@expo/vector-icons";
import Slider from "@react-native-community/slider";
import * as Haptics from "expo-haptics";
import React, { useEffect, useRef, useState } from "react";
import {
  Animated,
  I18nManager,
  StyleSheet,
  TouchableOpacity,
  View,
} from "react-native";
import Colors from "../constants/Colors";
import { useAudio } from "../context/AudioContext";
import { useColorScheme } from "../hooks/use-color-scheme";
import { useResponsive } from "../hooks/useResponsive";
import { ThemedText } from "./ThemedText";
import { ThemedView } from "./ThemedView";

interface SongProgressProps {
  showControls?: boolean;
  showTime?: boolean;
  height?: number;
  variant?: "full" | "mini" | "compact";
}

const SongProgress: React.FC<SongProgressProps> = ({
  showControls = true,
  showTime = true,
  height = 4,
  variant = "full",
}) => {
  const {
    currentSong,
    isPlaying,
    playbackPosition,
    duration,
    seekTo,
    togglePlayPause,
    skipToNext,
    skipToPrevious,
  } = useAudio();

  const systemColorScheme = useColorScheme();
  const [isDarkMode, setIsDarkMode] = useState(systemColorScheme === "dark");
  const { scaleFont, spacing } = useResponsive();
  const isRTL = I18nManager.isRTL;
  const [isSeeking, setIsSeeking] = useState(false);
  const [seekValue, setSeekValue] = useState(0);
  const progressAnimation = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    setIsDarkMode(systemColorScheme === "dark");
  }, [systemColorScheme]);

  // Format time (mm:ss)
  const formatTime = (seconds: number): string => {
    if (isNaN(seconds) || seconds < 0) return "0:00";
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  // Update seek value when not seeking
  useEffect(() => {
    if (!isSeeking) {
      setSeekValue(playbackPosition);
      // Animate progress bar
      Animated.timing(progressAnimation, {
        toValue: duration > 0 ? playbackPosition / duration : 0,
        duration: 100,
        useNativeDriver: false,
      }).start();
    }
  }, [playbackPosition, isSeeking, duration, progressAnimation]);

  const handleSeekStart = () => {
    setIsSeeking(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  const handleSeekComplete = (value: number) => {
    seekTo(value);
    setIsSeeking(false);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  const handleSeekChange = (value: number) => {
    setSeekValue(value);
  };

  if (!currentSong) return null;

  // Variant styles
  const getContainerStyle = () => {
    switch (variant) {
      case "mini":
        return {
          padding: spacing.xs,
          borderRadius: scaleFont(8),
        };
      case "compact":
        return {
          padding: spacing.sm,
          borderRadius: scaleFont(10),
        };
      default:
        return {
          padding: spacing.md,
          borderRadius: scaleFont(12),
        };
    }
  };

  const progressWidth = progressAnimation.interpolate({
    inputRange: [0, 1],
    outputRange: ["0%", "100%"],
  });

  return (
    <ThemedView
      style={[
        styles.container,
        {
          backgroundColor: Colors.dark.cardBackground,
          borderColor: Colors.dark.border,
        },
      ]}
    >
      {/* Progress Bar - Custom for better control */}
      <View
        style={[
          styles.progressContainer,
          { marginBottom: showControls ? spacing.sm : 0 },
        ]}
      >
        {showTime && (
          <ThemedText
            style={[
              styles.timeText,
              {
                fontSize: scaleFont(variant === "mini" ? 10 : 12),
                color: Colors.dark.icon,
                width: scaleFont(45),
                textAlign: "center",
              },
            ]}
          >
            {formatTime(seekValue)}
          </ThemedText>
        )}

        <View
          style={[styles.sliderContainer, { marginHorizontal: spacing.xs }]}
        >
          {/* Custom Progress Bar */}
          <View
            style={[
              styles.customProgressBarBackground,
              {
                height: scaleFont(variant === "mini" ? 3 : 4),
                backgroundColor: Colors.dark.border,
                borderRadius: scaleFont(2),
              },
            ]}
          >
            <Animated.View
              style={[
                styles.customProgressBarFill,
                {
                  width: progressWidth,
                  backgroundColor: Colors.dark.tint,
                  height: "100%",
                  borderRadius: scaleFont(2),
                },
              ]}
            />
          </View>

          {/* Invisible Slider for interaction */}
          <Slider
            style={{
              position: "absolute",
              width: "100%",
              height: scaleFont(variant === "mini" ? 30 : 40),
              left: 0,
              top: 0,
            }}
            minimumValue={0}
            maximumValue={duration || 1}
            value={seekValue}
            onSlidingStart={handleSeekStart}
            onValueChange={handleSeekChange}
            onSlidingComplete={handleSeekComplete}
            minimumTrackTintColor="transparent"
            maximumTrackTintColor="transparent"
            thumbTintColor={Colors.dark.tint}
            thumbImage={undefined}
            step={0.1}
          />
        </View>

        {showTime && (
          <ThemedText
            style={[
              styles.timeText,
              {
                fontSize: scaleFont(variant === "mini" ? 10 : 12),
                color: Colors.dark.icon,
                width: scaleFont(45),
                textAlign: "center",
              },
            ]}
          >
            {formatTime(duration)}
          </ThemedText>
        )}
      </View>

      {/* Controls */}
      {showControls && variant !== "mini" && (
        <View
          style={[
            styles.controlsContainer,
            {
              marginTop: spacing.xs,
              flexDirection: isRTL ? "row" : "row",
            },
          ]}
        >
          {/* Previous Button */}
          <TouchableOpacity
            style={[
              styles.controlButton,
              {
                padding: variant === "compact" ? spacing.xs : spacing.sm,
                borderRadius: scaleFont(8),
              },
            ]}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              setTimeout(() => {
                skipToPrevious();
              });
            }}
          >
            <Ionicons
              name={isRTL ? "play-skip-forward" : "play-skip-back"}
              size={scaleFont(variant === "compact" ? 20 : 24)}
              color={Colors.dark.icon}
            />
          </TouchableOpacity>

          {/* Play/Pause Button */}
          <TouchableOpacity
            style={[
              styles.playButton,
              {
                // لون ثابت مع اختلاف بسيط
                backgroundColor: Colors.dark.tint,

                width: scaleFont(variant === "compact" ? 40 : 50),
                height: scaleFont(variant === "compact" ? 40 : 50),
                borderRadius: scaleFont(variant === "compact" ? 20 : 25),
                marginHorizontal:
                  variant === "compact" ? spacing.sm : spacing.md,

                // ظل محسن حسب الوضع
                shadowColor: Colors.dark.tint,
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: isDarkMode ? 0.5 : 0.3,
                shadowRadius: 4,
                elevation: 3,
              },
            ]}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              setTimeout(() => {
                togglePlayPause();
              });
            }}
          >
            <Ionicons
              name={isPlaying ? "pause" : "play"}
              size={scaleFont(variant === "compact" ? 18 : 24)}
              color={Colors.dark.background}
            />
          </TouchableOpacity>

          {/* Next Button */}
          <TouchableOpacity
            style={[
              styles.controlButton,
              {
                padding: variant === "compact" ? spacing.xs : spacing.sm,
                borderRadius: scaleFont(8),
              },
            ]}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              setTimeout(() => {
                skipToNext();
              });
            }}
          >
            <Ionicons
              name={isRTL ? "play-skip-back" : "play-skip-forward"}
              size={scaleFont(variant === "compact" ? 20 : 24)}
              color={Colors.dark.icon}
            />
          </TouchableOpacity>
        </View>
      )}

      {/* Mini variant just shows progress bar */}
      {variant === "mini" && showControls && (
        <TouchableOpacity
          style={[
            styles.miniPlayButton,
            {
              position: "absolute",
              right: isRTL ? "auto" : spacing.sm,
              left: isRTL ? spacing.sm : "auto",
              top: "50%",
              transform: [{ translateY: -scaleFont(15) }],
              backgroundColor: Colors.dark.tint,
              width: scaleFont(30),
              height: scaleFont(30),
              borderRadius: scaleFont(15),
              justifyContent: "center",
              alignItems: "center",
            },
          ]}
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            setTimeout(() => {
              togglePlayPause();
            });
          }}
        >
          <Ionicons
            name={isPlaying ? "pause" : "play"}
            size={scaleFont(14)}
            color={Colors.dark.icon}
          />
        </TouchableOpacity>
      )}
    </ThemedView>
  );
};

const styles = StyleSheet.create({
  container: {
    marginHorizontal: 16,
    marginVertical: 8,
    borderWidth: 1,
  },
  progressContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  sliderContainer: {
    flex: 1,
    position: "relative",
  },
  customProgressBarBackground: {
    width: "100%",
    overflow: "hidden",
  },
  customProgressBarFill: {
    // Animated styles applied via component
  },
  timeText: {
    includeFontPadding: false,
  },
  controlsContainer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
  },
  controlButton: {
    justifyContent: "center",
    alignItems: "center",
  },
  playButton: {
    justifyContent: "center",
    alignItems: "center",
  },
  miniPlayButton: {
    // Dynamic styles
  },
});

export default SongProgress;
