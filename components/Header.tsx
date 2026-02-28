import React from "react";
import { View, Text, StyleSheet, Pressable, I18nManager } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import Colors from "../constants/Colors";
import { useColorScheme } from "@/hooks/use-color-scheme";

interface HeaderProps {
  title: string;
  showBack?: boolean;
  onBack?: () => void;
  rightIcon?: keyof typeof Ionicons.glyphMap;
  onRightPress?: () => void;
}

export function Header({
  title,
  showBack = false,
  onBack,
  rightIcon,
  onRightPress,
}: HeaderProps) {
  const colorScheme = useColorScheme();
  const theme = Colors[colorScheme === "dark" ? "dark" : "light"];
  const isRTL = I18nManager.isRTL;

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: theme.background, borderBottomColor: theme.border },
      ]}
    >
      {/* LEFT */}
      <View style={styles.sideContainer}>
        {showBack && (
          <Pressable onPress={onBack} style={styles.iconButton}>
            <Ionicons
              name={isRTL ? "arrow-forward" : "arrow-back"}
              size={24}
              color={theme.tint}
            />
          </Pressable>
        )}
      </View>

      {/* TITLE */}
      <Text
        style={[
          styles.title,
          {
            color: theme.text,
            textAlign: "center",
          },
        ]}
        numberOfLines={1}
      >
        {title}
      </Text>

      {/* RIGHT */}
      <View style={styles.sideContainer}>
        {rightIcon && (
          <Pressable onPress={onRightPress} style={styles.iconButton}>
            <Ionicons name={rightIcon} size={24} color={theme.tint} />
          </Pressable>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    height: 60,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    borderBottomWidth: 1,
  },
  sideContainer: {
    width: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    flex: 1,
    fontSize: 18,
    fontWeight: "600",
  },
  iconButton: {
    padding: 6,
    borderRadius: 20,
  },
});
