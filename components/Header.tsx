import React from "react";
import { View, Text, StyleSheet, Pressable, I18nManager } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import Colors from "../constants/Colors";
import { useColorScheme } from "../hooks/use-color-scheme";
import { useResponsive } from "../hooks/useResponsive";

interface HeaderProps {
  title: string;
  showBack?: boolean;
  onBack?: () => void;
  rightIcon?: keyof typeof Ionicons.glyphMap;
  onRightPress?: () => void;
  variant?: "default" | "compact" | "large";
  transparent?: boolean;
}

export function Header({
  title,
  showBack = false,
  onBack,
  rightIcon,
  onRightPress,
  variant = "default",
  transparent = false,
}: HeaderProps) {

  const isRTL = I18nManager.isRTL;
  const { isLandscape, scaleFont, spacing, responsiveValue } = useResponsive();

  // Responsive header heights
  const headerHeight = responsiveValue({
    phone: { compact: 50, default: 60, large: 70 },
    tablet: { compact: 60, default: 70, large: 80 },
  })[variant];

  // Responsive font sizes
  const titleFontSize = responsiveValue({
    phone: { compact: 16, default: 18, large: 20 },
    tablet: { compact: 18, default: 20, large: 22 },
  })[variant];

  // Responsive icon sizes
  const iconSize = responsiveValue({
    phone: { compact: 20, default: 24, large: 28 },
    tablet: { compact: 24, default: 28, large: 32 },
  })[variant];

  // Responsive padding
  const horizontalPadding = responsiveValue({
    phone: isLandscape ? 24 : 16,
    tablet: isLandscape ? 32 : 24,
  });

  // RTL-aware flex direction
  const flexDirection = isRTL ? "row-reverse" : "row";

  return (
    <View
      style={[
        styles.container,
        {
          height: scaleFont(headerHeight),
          paddingHorizontal: scaleFont(horizontalPadding),
          backgroundColor: transparent ? "transparent" : Colors.dark.background,
          borderBottomColor: transparent ? "transparent" : Colors.dark.border,
          flexDirection,
        },
      ]}
    >
      {/* LEFT SIDE - Back button */}
      <View style={[styles.sideContainer, { width: scaleFont(40) }]}>
        {showBack && (
          <Pressable
            onPress={onBack}
            style={({ pressed }) => [
              styles.iconButton,
              {
                opacity: pressed ? 0.7 : 1,
                transform: [{ scale: pressed ? 0.95 : 1 }],
              },
            ]}
            android_ripple={{
              color: Colors.dark.tint + "20",
              borderless: true,
            }}
          >
            <Ionicons
              name={isRTL ? "arrow-forward" : "arrow-back"}
              size={scaleFont(iconSize)}
              color={Colors.dark.tint}
            />
          </Pressable>
        )}
      </View>

      {/* CENTER - Title */}
      <Text
        style={[
          styles.title,
          {
            color: Colors.dark.text,
            fontSize: scaleFont(titleFontSize),
            textAlign: isRTL ? "right" : "center",
            writingDirection: isRTL ? "rtl" : "ltr",
            marginHorizontal: scaleFont(spacing.sm),
          },
        ]}
        numberOfLines={1}
        ellipsizeMode="tail"
      >
        {title}
      </Text>

      {/* RIGHT SIDE - Optional icon */}
      <View style={[styles.sideContainer, { width: scaleFont(40) }]}>
        {rightIcon && (
          <Pressable
            onPress={onRightPress}
            style={({ pressed }) => [
              styles.iconButton,
              {
                opacity: pressed ? 0.7 : 1,
                transform: [{ scale: pressed ? 0.95 : 1 }],
              },
            ]}
            android_ripple={{
              color: Colors.dark.tint + "20",
              borderless: true,
            }}
          >
            <Ionicons
              name={rightIcon}
              size={scaleFont(iconSize)}
              color={Colors.dark.tint}
            />
          </Pressable>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    borderBottomWidth: 1,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  sideContainer: {
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    flex: 1,
    fontWeight: "600",
    includeFontPadding: false,
  },
  iconButton: {
    padding: 6,
    borderRadius: 20,
  },
});
