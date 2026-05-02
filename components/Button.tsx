import React from "react";
import {
  Pressable,
  Text,
  StyleSheet,
  I18nManager,
  StyleProp,
  ViewStyle,
  TextStyle,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import Colors from "../constants/Colors";
import { useResponsive } from "../hooks/useResponsive"; // Import responsive hook

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: "primary" | "secondary" | "outline" | "danger";
  disabled?: boolean;
  fullWidth?: boolean;
  size?: "small" | "medium" | "large";
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
}

export function Button({
  title,
  onPress,
  variant = "primary",
  disabled = false,
  fullWidth = false,
  size = "medium",
  style,
  textStyle,
}: ButtonProps) {
  const isRTL = I18nManager.isRTL;
  const { scaleFont, spacing, responsiveValue } = useResponsive();

  // Responsive sizes
  const buttonSize = responsiveValue({
    phone: {
      small: { paddingVertical: 8, paddingHorizontal: 16, fontSize: 14 },
      medium: { paddingVertical: 12, paddingHorizontal: 24, fontSize: 16 },
      large: { paddingVertical: 16, paddingHorizontal: 32, fontSize: 18 },
    },
    tablet: {
      small: { paddingVertical: 10, paddingHorizontal: 20, fontSize: 16 },
      medium: { paddingVertical: 14, paddingHorizontal: 28, fontSize: 18 },
      large: { paddingVertical: 18, paddingHorizontal: 36, fontSize: 20 },
    },
  })[size];

  // Get colors based on theme and variant
  const getColors = () => {
    const theme = Colors.dark; // You might want to use actual theme here

    switch (variant) {
      case "primary":
        return {
          gradient: disabled
            ? [theme.border, theme.border]
            : [theme.gradientStart, theme.gradientEnd],
          text: theme.text,
        };
      case "secondary":
        return {
          background: theme.success,
          text: "#fff",
        };
      case "outline":
        return {
          border: theme.tint,
          text: theme.tint,
        };
      case "danger":
        return {
          background: "#FF3B30",
          text: "#fff",
        };
      default:
        return {
          background: theme.tint,
          text: "#fff",
        };
    }
  };

  const colors = getColors();

  // Responsive styles
  const buttonStyles: StyleProp<ViewStyle> = [
    styles.button,
    {
      borderRadius: scaleFont(12),
      marginVertical: spacing.sm,
      opacity: disabled ? 0.6 : 1,
      alignSelf: fullWidth ? "stretch" : "flex-start",
      width: fullWidth ? "100%" : "auto",
      ...(variant !== "primary" && {
        backgroundColor: colors.background || "transparent",
        paddingVertical: scaleFont(buttonSize.paddingVertical),
        paddingHorizontal: scaleFont(buttonSize.paddingHorizontal),
      }),
      ...(variant === "outline" && {
        borderWidth: 2,
        borderColor: colors.border,
      }),
    },
    style,
  ];

  const textStyles: StyleProp<TextStyle> = [
    styles.text,
    {
      fontSize: scaleFont(buttonSize.fontSize),
      color: colors.text,
      textAlign: isRTL ? "right" : "left",
      writingDirection: isRTL ? "rtl" : "ltr",
    },
    textStyle,
  ];

  if (variant === "primary") {
    return (
      <Pressable
        onPress={onPress}
        disabled={disabled}
        style={buttonStyles}
        android_ripple={{ color: "rgba(255,255,255,0.3)", borderless: false }}
      >
        <LinearGradient
          colors={colors.gradient as [string, string]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={[
            styles.gradient,
            {
              paddingVertical: scaleFont(buttonSize.paddingVertical),
              paddingHorizontal: scaleFont(buttonSize.paddingHorizontal),
              flexDirection: isRTL ? "row-reverse" : "row",
            },
          ]}
        >
          <Text style={textStyles}>{title}</Text>
        </LinearGradient>
      </Pressable>
    );
  }

  return (
    <Pressable
      style={buttonStyles}
      onPress={onPress}
      disabled={disabled}
      android_ripple={{ color: "rgba(0,0,0,0.1)", borderless: false }}
    >
      <Text style={textStyles}>{title}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  gradient: {
    alignItems: "center",
    justifyContent: "center",
    width: "100%",
  },
  text: {
    fontWeight: "600",
    includeFontPadding: false,
  },
});
