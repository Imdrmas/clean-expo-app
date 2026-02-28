import React from "react";
import { View, type ViewProps, StyleSheet } from "react-native";
import { useThemeColor } from "@hooks/useThemeColor";
import Colors from "../constants/Colors"; // adjust path if needed

export type ThemedViewProps = ViewProps & {
  lightColor?: string;
  darkColor?: string;
};

export function ThemedView({
  style,
  lightColor,
  darkColor,
  ...otherProps
}: ThemedViewProps) {
  const backgroundColor =
    useThemeColor({ light: lightColor, dark: darkColor }, "background") ||
    Colors.light.background;

  return (
    <View style={[styles.base, { backgroundColor }, style]} {...otherProps} />
  );
}

const styles = StyleSheet.create({
  base: {
    flexShrink: 1,
  },
});
