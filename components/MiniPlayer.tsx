// src/components/MiniPlayer.tsx
import { MaterialIcons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { usePathname, useRouter } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
import {
  Animated,
  Dimensions,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Colors from "../constants/Colors";
import { useAudio } from "../context/AudioContext";

const { width: SCREEN_WIDTH } = Dimensions.get("window");

// Responsive sizing
const scale = (size: number) => (SCREEN_WIDTH / 375) * size;

const MINI_HEIGHT = scale(72);
const TAB_BAR_HEIGHT = scale(90);

// Helper to get gradient colors from background
const getGradientFromColor = (
  bgColor: string | undefined,
): [string, string] => {
  // Default gradient
  const defaultGradient: [string, string] = ["#0F172A", "#6366F1"];

  if (!bgColor || typeof bgColor !== "string") {
    return defaultGradient;
  }

  const color = bgColor.trim();

  // Valid hex color
  if (color.match(/^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/)) {
    // Create a slightly darker version for gradient effect
    if (color.length === 7) {
      const r = parseInt(color.slice(1, 3), 16);
      const g = parseInt(color.slice(3, 5), 16);
      const b = parseInt(color.slice(5, 7), 16);

      // Make darker by 15%
      const darkerR = Math.max(0, Math.floor(r * 0.85));
      const darkerG = Math.max(0, Math.floor(g * 0.85));
      const darkerB = Math.max(0, Math.floor(b * 0.85));

      const darkerColor = `#${darkerR.toString(16).padStart(2, "0")}${darkerG.toString(16).padStart(2, "0")}${darkerB.toString(16).padStart(2, "0")}`;
      return [color, darkerColor];
    }
    return [color, color];
  }

  return defaultGradient;
};

export default function MiniPlayer() {
  const router = useRouter();
  const pathname = usePathname();
  const insets = useSafeAreaInsets();

  const [, setHasError] = useState(false);
  const [, setIsLoading] = useState(true);

  const scrollAnim = useRef(new Animated.Value(0)).current;
  const opacityAnim = useRef(new Animated.Value(1)).current;
  const [textWidth, setTextWidth] = useState(0);
  const [containerWidth, setContainerWidth] = useState(0);

  const {
    currentSong,
    isPlaying,
    playbackPosition,
    duration,
    togglePlayPause,
    skipToNext,
    showMiniPlayer,
    clearCurrentSong,
  } = useAudio();

  // const spinAnim = useRef(new Animated.Value(0)).current;
  const progressAnim = useRef(new Animated.Value(0)).current;

  const animationRef = useRef<Animated.CompositeAnimation | null>(null);

  // Animate progress bar
  useEffect(() => {
    const progressValue = duration > 0 ? playbackPosition / duration : 0;
    Animated.timing(progressAnim, {
      toValue: progressValue,
      duration: 100,
      useNativeDriver: false,
    }).start();
  }, [playbackPosition, duration, progressAnim]);

  // const rotate = spinAnim.interpolate({
  //   inputRange: [0, 1],
  //   outputRange: ["0deg", "360deg"],
  // });
  const rotate = "0deg";

  const progressWidth = progressAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ["0%", "100%"],
  });

  const isPlayerScreen = pathname === "/player" || pathname.endsWith("/player");

  if (!showMiniPlayer || !currentSong || isPlayerScreen) return null;

  // Calculate position from BOTTOM
  const bottomPosition =
    TAB_BAR_HEIGHT + (Platform.OS === "ios" ? insets.bottom : 0) + scale(20);

  // Get gradient colors based on backgroundColor
  const gradientColors = getGradientFromColor(currentSong?.backgroundColor);

  const colors = {
    text: Colors.dark.text,
    artist: Colors.dark.textSecondary,
    icon: Colors.dark.icon,
    playButtonBg: Colors.dark.tint,
    playButtonIcon: Colors.dark.buttonText,
    progressBg: Colors.dark.progressTrack,
    progressFill: Colors.dark.progressBar,
    border: Colors.dark.border,
    shadow: Colors.dark.shadowColor,
  };

  return (
    <Pressable
      onPress={() => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        router.push("/player");
      }}
      style={[
        styles.container,
        {
          bottom: bottomPosition,
          left: 0,
          right: 0,
        },
      ]}
    >
      <LinearGradient
        colors={gradientColors}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[
          styles.card,
          {
            shadowColor: colors.shadow,
            borderColor: colors.border,
            borderWidth: 0,
          },
        ]}
      >
        {/* Album Art with Rotation */}
        <View
          style={[
            styles.artworkWrapper,
            {
              transform: [{ rotate }],
              borderColor: colors.border,
              marginRight: scale(12),
              marginLeft: 0,
            },
          ]}
        >
          <Image
            source={{
              uri: currentSong.artwork
                ? currentSong.artwork
                : "https://i.postimg.cc/QxWMzf4j/icon.png",
            }}
            style={styles.artwork}
            contentFit="cover"
            cachePolicy="memory-disk"
            transition={200}
            onLoadStart={() => setIsLoading(true)}
            onLoadEnd={() => setIsLoading(false)}
            onError={() => {
              console.log(
                `❌ Failed to load image: ${currentSong.artwork} for ${currentSong.title}`,
              );
              setHasError(true);
              setIsLoading(false);
            }}
          />
        </View>
        {/* Song Info */}
        <View style={[styles.infoContainer, { alignItems: "flex-start" }]}>
          <View
            style={{ overflow: "hidden" }}
            onLayout={(e) => setContainerWidth(e.nativeEvent.layout.width)}
          >
            <Animated.View
              style={{
                flexDirection: "row",
                transform: [{ translateX: scrollAnim }],
                width:
                  textWidth > containerWidth
                    ? textWidth * 2 + scale(40)
                    : "100%",
              }}
            >
              <Text
                onLayout={(e) => setTextWidth(e.nativeEvent.layout.width)}
                numberOfLines={1}
                style={[
                  styles.title,
                  {
                    color: colors.text,
                    fontSize: scale(14),
                    textAlign: "left",
                    paddingRight: scale(40), // spacing for smooth loop
                  },
                ]}
              >
                {currentSong.title}
              </Text>
            </Animated.View>
          </View>
          <Animated.Text
            numberOfLines={1}
            style={[
              styles.artist,
              {
                color: colors.text,
                fontSize: scale(12),
                textAlign: "right",
                opacity: opacityAnim,
              },
            ]}
          >
            {currentSong.artist}
          </Animated.Text>
        </View>
        {/* Controls */}
        <View style={[styles.controls, { flexDirection: "row-reverse" }]}>
          {/* Close Button */}
          <Pressable
            onPress={(e) => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              clearCurrentSong();
            }}
            hitSlop={scale(10)}
            style={({ pressed }) => [
              styles.iconButton,
              pressed && styles.buttonPressed,
            ]}
          >
            <MaterialIcons name="close" size={scale(22)} color={colors.text} />
          </Pressable>
          {/* Play/Pause Button */}
          <Pressable
            onPress={(e) => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              togglePlayPause();
            }}
          >
            <MaterialIcons
              name={isPlaying ? "pause" : "play-arrow"}
              size={scale(28)}
              color={colors.playButtonIcon}
            />
          </Pressable>
          {/* Next Button */}
          <Pressable
            onPress={(e) => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              skipToNext();
            }}
            hitSlop={scale(10)}
            style={({ pressed }) => [
              styles.iconButton,
              pressed && styles.buttonPressed,
            ]}
          >
            <MaterialIcons
              name="skip-next"
              size={scale(26)}
              color={colors.text}
            />
          </Pressable>
        </View>
        {/* Progress Bar */}
        <View
          style={[styles.progressTrack, { backgroundColor: colors.progressBg }]}
        >
          <Animated.View
            style={[
              styles.progressFill,
              {
                width: progressWidth,
                backgroundColor: colors.text,
              },
            ]}
          />
        </View>
      </LinearGradient>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    zIndex: 1000,
    elevation: 30,
    marginBottom: scale(-3),
  },
  card: {
    height: MINI_HEIGHT,
    borderRadius: scale(6),
    paddingHorizontal: scale(12),
    flexDirection: "row",
    alignItems: "center",
    shadowOffset: { width: 0, height: scale(-3) },
    shadowOpacity: 0.3,
    shadowRadius: scale(8),
    elevation: 12,
    borderWidth: 0,
    overflow: "hidden",
  },
  progressTrack: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: scale(2),
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
  },
  artworkWrapper: {
    width: scale(48),
    height: scale(48),
    borderRadius: scale(12),
    overflow: "hidden",
    borderWidth: scale(1),
  },
  artwork: {
    width: "100%",
    height: "100%",
  },
  infoContainer: {
    flex: 1,
    justifyContent: "center",
    minWidth: 0,
    paddingHorizontal: scale(8),
  },
  title: {
    fontFamily: "Cairo_700Bold",
    marginBottom: scale(2),
    includeFontPadding: false,
  },
  artist: {
    fontFamily: "Cairo_500Medium",
    includeFontPadding: false,
  },
  controls: {
    flexDirection: "row",
    alignItems: "center",
    gap: scale(6),
    flexShrink: 0,
  },
  iconButton: {
    padding: scale(6),
    borderRadius: scale(20),
  },
  playButton: {
    justifyContent: "center",
    alignItems: "center",
    shadowOffset: { width: 0, height: scale(2) },
    shadowOpacity: 0.5,
    shadowRadius: scale(8),
    elevation: 6,
  },
  buttonPressed: {
    opacity: 0.7,
    transform: [{ scale: 0.95 }],
  },
});
