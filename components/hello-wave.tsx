import React, { useEffect, useRef } from "react";
import { Animated, StyleSheet } from "react-native";
import { ThemedText } from "./ThemedText";
import Colors from "../constants/Colors"; // adjust path

export function HelloWave() {
  const waveAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Simple up/down wave animation
    Animated.loop(
      Animated.sequence([
        Animated.timing(waveAnim, {
          toValue: -6,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.timing(waveAnim, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
        }),
      ]),
    ).start();
  }, [waveAnim]);

  return (
    <Animated.View style={{ transform: [{ translateY: waveAnim }] }}>
      <ThemedText style={styles.text}>👋 Hello!</ThemedText>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  text: {
    fontSize: 28,
    lineHeight: 32,
    fontWeight: "700",
    color: Colors.light.tint, // use app accent color
    marginTop: -6,
    textAlign: "center",
  },
});
