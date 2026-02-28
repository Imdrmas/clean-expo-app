import React from "react";
import { View, ActivityIndicator, StyleSheet } from "react-native";
import Colors from "../constants/Colors"; // adjust path

interface LoadingSpinnerProps {
  size?: "small" | "large";
  color?: string;
  fullScreen?: boolean;
}

export function LoadingSpinner({
  size = "large",
  color,
  fullScreen = false,
}: LoadingSpinnerProps) {
  const spinnerColor = color || Colors.light.tint; // use app accent if no color passed

  if (fullScreen) {
    return (
      <View style={styles.fullScreen}>
        <View style={styles.overlay} />
        <ActivityIndicator size={size} color={spinnerColor} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ActivityIndicator size={size} color={spinnerColor} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  fullScreen: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: Colors.light.background,
    opacity: 0.8, // semi-transparent overlay
  },
});
