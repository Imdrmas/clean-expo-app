import React from "react";
import { View, Text, StyleSheet, I18nManager } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import Colors from "../constants/Colors"; // adjust path if needed

interface EmptyStateProps {
  icon?: keyof typeof Ionicons.glyphMap;
  title: string;
  message?: string;
}

export function EmptyState({
  icon = "musical-notes-outline",
  title,
  message,
}: EmptyStateProps) {
  const isRTL = I18nManager.isRTL;

  return (
    <View style={styles.container}>
      <Ionicons
        name={icon}
        size={80}
        color={Colors.dark.tint} // modern accent color
        style={styles.icon}
      />
      <Text style={[styles.title, { textAlign: isRTL ? "right" : "center" }]}>
        {title}
      </Text>
      {message && (
        <Text
          style={[styles.message, { textAlign: isRTL ? "right" : "center" }]}
        >
          {message}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 40,
    backgroundColor: Colors.dark.background, // consistent background
  },
  icon: {
    marginBottom: 16,
  },
  title: {
    fontSize: 22,
    fontWeight: "700",
    color: Colors.dark.text, // main text color
  },
  message: {
    fontSize: 16,
    fontWeight: "400",
    color: Colors.dark.icon, // slightly muted text
    marginTop: 8,
  },
});
