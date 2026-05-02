import React, { useEffect, useRef, useState, useCallback } from "react";
import { Animated, StyleSheet, I18nManager, Pressable } from "react-native";
import { ThemedText } from "./ThemedText";
import Colors from "../constants/Colors";
import { useColorScheme } from "../hooks/use-color-scheme";
import { useResponsive } from "../hooks/useResponsive";

interface HelloWaveProps {
  onWave?: () => void;
  autoPlay?: boolean;
  variant?: "small" | "medium" | "large";
}

export function HelloWave({
  onWave,
  autoPlay = true,
  variant = "medium",
}: HelloWaveProps) {
  const waveAnim = useRef(new Animated.Value(0)).current;
  const rotateAnim = useRef(new Animated.Value(0)).current;
  const colorScheme = useColorScheme();
  const isRTL = I18nManager.isRTL;
  const { scaleFont, responsiveValue } = useResponsive();
  const [isWaving, setIsWaving] = useState(false);

  // Responsive sizes
  const sizes = responsiveValue({
    phone: {
      small: { fontSize: 20, waveHeight: -4, iconSize: 20 },
      medium: { fontSize: 28, waveHeight: -6, iconSize: 28 },
      large: { fontSize: 36, waveHeight: -8, iconSize: 36 },
    },
    tablet: {
      small: { fontSize: 24, waveHeight: -6, iconSize: 24 },
      medium: { fontSize: 32, waveHeight: -8, iconSize: 32 },
      large: { fontSize: 42, waveHeight: -10, iconSize: 42 },
    },
  })[variant];

  const startWaving = useCallback(() => {
    setIsWaving(true);
    Animated.parallel([
      // Wave animation
      Animated.loop(
        Animated.sequence([
          Animated.timing(waveAnim, {
            toValue: sizes.waveHeight,
            duration: 300,
            useNativeDriver: true,
          }),
          Animated.timing(waveAnim, {
            toValue: 0,
            duration: 300,
            useNativeDriver: true,
          }),
        ]),
        { iterations: 3 },
      ),
      // Rotation animation
      Animated.sequence([
        Animated.timing(rotateAnim, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.timing(rotateAnim, {
          toValue: -1,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.timing(rotateAnim, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        }),
      ]),
    ]).start(() => {
      setIsWaving(false);
      if (onWave) onWave();
    });
  }, [sizes.waveHeight, waveAnim, rotateAnim, onWave]);

  useEffect(() => {
    if (autoPlay) {
      startWaving();
    }
  }, [autoPlay, startWaving]);

  const rotation = rotateAnim.interpolate({
    inputRange: [-1, 0, 1],
    outputRange: ["-10deg", "0deg", "10deg"],
  });

  const handlePress = () => {
    if (!isWaving) {
      startWaving();
    }
  };

  return (
    <Pressable onPress={handlePress} disabled={isWaving}>
      <Animated.View
        style={[
          styles.container,
          {
            transform: [
              { translateY: waveAnim },
              { rotate: rotation },
              { scaleX: isRTL ? -1 : 1 },
            ],
          },
        ]}
      >
        <ThemedText
          style={[
            styles.text,
            {
              fontSize: scaleFont(sizes.fontSize),
              lineHeight: scaleFont(sizes.fontSize * 1.2),
              color: Colors.dark.tint,
              writingDirection: isRTL ? "rtl" : "ltr",
            },
          ]}
        >
          {isRTL ? "👋 مرحباً!" : "👋 Hello!"}
        </ThemedText>
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    justifyContent: "center",
    padding: 8,
  },
  text: {
    fontWeight: "700",
    textAlign: "center",
    includeFontPadding: false,
  },
});
