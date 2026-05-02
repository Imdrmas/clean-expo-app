import React, { forwardRef } from "react";
import {
  View,
  type ViewProps,
  StyleSheet,
  I18nManager,
  SafeAreaView,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  StatusBar,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useResponsive } from "../hooks/useResponsive";
import Colors from "../constants/Colors";

export type ThemedViewVariant =
  | "default"
  | "card"
  | "elevated"
  | "outlined"
  | "transparent"
  | "surface"
  | "modal"
  | "toast"
  | "gradient"
  | "gradientCard"
  | "glass";

export type ThemedViewProps = ViewProps & {
  lightColor?: string;
  darkColor?: string;
  variant?: ThemedViewVariant;
  rounded?: boolean | "xs" | "sm" | "md" | "lg" | "xl" | "full";
  padding?: "none" | "xs" | "sm" | "md" | "lg" | "xl";
  paddingHorizontal?: "none" | "xs" | "sm" | "md" | "lg" | "xl";
  paddingVertical?: "none" | "xs" | "sm" | "md" | "lg" | "xl";
  margin?: "none" | "xs" | "sm" | "md" | "lg" | "xl";
  marginHorizontal?: "none" | "xs" | "sm" | "md" | "lg" | "xl";
  marginVertical?: "none" | "xs" | "sm" | "md" | "lg" | "xl";
  center?: boolean;
  centerX?: boolean;
  centerY?: boolean;
  row?: boolean;
  reverse?: boolean;
  wrap?: boolean;
  gap?: number;
  gapX?: number;
  gapY?: number;
  border?: boolean;
  borderWidth?: number;
  borderColor?: string;
  borderTop?: boolean;
  borderBottom?: boolean;
  borderLeft?: boolean;
  borderRight?: boolean;
  shadow?: "none" | "xs" | "sm" | "md" | "lg" | "xl";
  flex?: number;
  safe?: boolean;
  scroll?: boolean;
  keyboardAvoid?: boolean;
  keyboardVerticalOffset?: number;
  behavior?: "height" | "position" | "padding";

  // Gradient props
  gradientColors?: string[];
  gradientStart?: { x: number; y: number };
  gradientEnd?: { x: number; y: number };
  gradientLocations?: number[];

  // Glass effect
  blurIntensity?: number;
};

const spacingValues = {
  none: 0,
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
};

const borderRadiusMap = {
  none: 0,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  full: 9999,
};

const shadowMap = {
  none: {},
  xs: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  sm: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  md: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 4,
  },
  lg: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 6,
  },
  xl: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 12,
    elevation: 8,
  },
};

const variantStyles = {
  default: {},
  card: {
    shadow: "md" as const,
    rounded: "md" as const,
    padding: "md" as const,
    backgroundColor: "card",
  },
  elevated: {
    shadow: "lg" as const,
    rounded: "sm" as const,
    backgroundColor: "card",
  },
  outlined: {
    border: true,
    borderWidth: 1,
  },
  transparent: {
    backgroundColor: "transparent",
  },
  surface: {
    shadow: "xs" as const,
    rounded: "sm" as const,
    backgroundColor: "card",
  },
  modal: {
    rounded: "lg" as const,
    shadow: "xl" as const,
    padding: "lg" as const,
    backgroundColor: "background",
  },
  toast: {
    rounded: "full" as const,
    shadow: "md" as const,
    padding: "md" as const,
    row: true,
    center: true,
  },
  gradient: {
    rounded: "md" as const,
    padding: "md" as const,
  },
  gradientCard: {
    rounded: "lg" as const,
    shadow: "lg" as const,
    padding: "lg" as const,
  },
  glass: {
    rounded: "lg" as const,
    padding: "md" as const,
    border: true,
    borderWidth: 0.5,
  },
};

export const ThemedView = forwardRef<View, ThemedViewProps>(
  (
    {
      style,
      lightColor,
      darkColor,
      variant = "default",
      rounded = false,
      padding = "none",
      paddingHorizontal,
      paddingVertical,
      margin = "none",
      marginHorizontal,
      marginVertical,
      center = false,
      centerX = false,
      centerY = false,
      row = false,
      reverse = false,
      wrap = false,
      gap = 0,
      gapX,
      gapY,
      border = false,
      borderWidth = 1,
      borderColor,
      borderTop = false,
      borderBottom = false,
      borderLeft = false,
      borderRight = false,
      shadow = "none",
      flex,
      safe = false,
      scroll = false,
      keyboardAvoid = false,
      keyboardVerticalOffset = 0,
      behavior = Platform.OS === "ios" ? "padding" : "height",

      // Gradient props
      gradientColors,
      gradientStart = { x: 0, y: 0 },
      gradientEnd = { x: 1, y: 0 },
      gradientLocations,

      // Glass effect
      blurIntensity = 20,

      children,
      ...otherProps
    },
    ref,
  ) => {
    const backgroundColor = Colors.dark.background;

    const cardColor = Colors.dark.cardBackground;

    const borderColorThemed = Colors.dark.border;

    const isRTL = I18nManager.isRTL;
    const { scaleFont, responsiveValue } = useResponsive();

    // Apply variant defaults
    const variantStyle = (variantStyles[variant] || {}) as Record<string, any>;

    // Determine background color based on variant
    const getBackgroundColor = () => {
      if (
        variant === "transparent" ||
        variantStyle.backgroundColor === "transparent"
      ) {
        return "transparent";
      }
      if (variantStyle.backgroundColor === "card") {
        return cardColor;
      }
      if (variant === "glass") {
        return cardColor + (Platform.OS === "ios" ? "80" : "CC");
      }
      return backgroundColor;
    };

    // Responsive spacing
    const getSpacing = (value: keyof typeof spacingValues | undefined) => {
      if (!value || value === "none") return 0;
      const baseValue = spacingValues[value] || 0;
      return responsiveValue({
        phone: baseValue,
        tablet: baseValue * 1.2,
      });
    };

    // Build border style
    const buildBorderStyle = () => {
      if (border || variantStyle.border) {
        return {
          borderWidth: borderWidth || variantStyle.borderWidth || 1,
          borderColor: borderColorThemed,
        };
      }

      const borderStyles: any = {};
      if (borderTop) borderStyles.borderTopWidth = borderWidth;
      if (borderBottom) borderStyles.borderBottomWidth = borderWidth;
      if (borderLeft) borderStyles.borderLeftWidth = borderWidth;
      if (borderRight) borderStyles.borderRightWidth = borderWidth;

      if (borderTop || borderBottom || borderLeft || borderRight) {
        borderStyles.borderColor = borderColorThemed;
      }

      return borderStyles;
    };

    // Get borderRadius
    const getBorderRadius = () => {
      if (!rounded && !variantStyle.rounded) return 0;

      const roundedValue = (rounded || variantStyle.rounded) as
        | string
        | boolean;
      if (typeof roundedValue === "string") {
        const baseRadius =
          borderRadiusMap[roundedValue as keyof typeof borderRadiusMap] || 0;
        return scaleFont(baseRadius);
      }
      return scaleFont(8); // default medium
    };

    // Get shadow style
    const getShadowStyle = () => {
      const shadowLevel =
        shadow !== "none" ? shadow : variantStyle.shadow || "none";
      return shadowMap[shadowLevel as keyof typeof shadowMap] || {};
    };

    // Flex direction with RTL support
    const getFlexDirection = () => {
      if (row || variantStyle.row) {
        if (reverse) {
          return isRTL ? "row" : "row-reverse";
        }
        return isRTL ? "row-reverse" : "row";
      }
      return "column";
    };

    // Padding and margin
    const paddingValue = getSpacing(padding || variantStyle.padding);
    const paddingHorizontalValue = paddingHorizontal
      ? getSpacing(paddingHorizontal)
      : undefined;
    const paddingVerticalValue = paddingVertical
      ? getSpacing(paddingVertical)
      : undefined;

    const marginValue = getSpacing(margin);
    const marginHorizontalValue = marginHorizontal
      ? getSpacing(marginHorizontal)
      : undefined;
    const marginVerticalValue = marginVertical
      ? getSpacing(marginVertical)
      : undefined;

    // Gaps with RTL support
    const getGapX = () => {
      const gapValue = gapX !== undefined ? gapX : gap;
      if (!gapValue) return 0;
      return responsiveValue({
        phone: gapValue,
        tablet: gapValue * 1.2,
      });
    };

    const getGapY = () => {
      const gapValue = gapY !== undefined ? gapY : gap;
      if (!gapValue) return 0;
      return responsiveValue({
        phone: gapValue,
        tablet: gapValue * 1.2,
      });
    };

    const gapXValue = getGapX();
    const gapYValue = getGapY();

    // Determine if we should use gradient
    const useGradient =
      variant === "gradient" || variant === "gradientCard" || gradientColors;

    // Default gradient colors based on theme
    const defaultGradientColors: readonly [string, string] | undefined =
      useGradient
        ? [Colors.dark.tint + "80", Colors.dark.tint + "20"]
        : undefined;

    const finalGradientColors = (gradientColors ||
      defaultGradientColors) as readonly [string, string, ...string[]];

    // Main view style (for non-gradient containers)
    const viewStyle = [
      styles.base,
      {
        backgroundColor: getBackgroundColor(),
        borderRadius: getBorderRadius(),
        borderWidth: 0, // Reset, will be set by buildBorderStyle
        ...buildBorderStyle(),
        ...(!useGradient ? getShadowStyle() : {}), // Only apply shadow to non-gradient views
        flexDirection: getFlexDirection(),
        justifyContent: center || centerX ? "center" : undefined,
        alignItems: center || centerY ? "center" : undefined,
        flexWrap: wrap ? "wrap" : undefined,
        flex,
        padding:
          paddingHorizontalValue === undefined &&
          paddingVerticalValue === undefined
            ? paddingValue
            : undefined,
        paddingHorizontal: paddingHorizontalValue,
        paddingVertical: paddingVerticalValue,
        margin:
          marginHorizontalValue === undefined &&
          marginVerticalValue === undefined
            ? marginValue
            : undefined,
        marginHorizontal: marginHorizontalValue,
        marginVertical: marginVerticalValue,
        gap: row ? gapXValue : gapYValue,
        columnGap: row ? gapXValue : undefined,
        rowGap: row ? undefined : gapYValue,
        overflow: "hidden",
      },
      style,
    ];

    // Determine which container to use
    let Container: any = View;
    let containerProps = {};

    if (safe) {
      Container = SafeAreaView;
      containerProps = { edges: ["top", "bottom"] };
    } else if (scroll) {
      Container = ScrollView;
      containerProps = {
        showsVerticalScrollIndicator: false,
        showsHorizontalScrollIndicator: false,
      };
    } else if (keyboardAvoid) {
      Container = KeyboardAvoidingView;
      containerProps = {
        behavior,
        keyboardVerticalOffset,
      };
    }

    // If using gradient, wrap with LinearGradient
    if (useGradient && finalGradientColors) {
      return (
        <Container
          ref={ref}
          style={[
            {
              flex,
              margin: marginValue,
              marginHorizontal: marginHorizontalValue,
              marginVertical: marginVerticalValue,
            },
          ]}
          {...containerProps}
          {...otherProps}
        >
          <LinearGradient
            colors={finalGradientColors}
            start={gradientStart}
            end={gradientEnd}
            locations={
              gradientLocations as
                | readonly [number, number, ...number[]]
                | undefined
            }
            style={viewStyle}
          >
            {children}
          </LinearGradient>
        </Container>
      );
    }

    // Regular view
    return (
      <Container
        ref={ref}
        style={viewStyle}
        {...containerProps}
        {...otherProps}
      >
        {children}
      </Container>
    );
  },
);

ThemedView.displayName = "ThemedView";

const styles = StyleSheet.create({
  base: {
    // Base styles
  },
});

// Utility exports
export const Screen = (props: ThemedViewProps) => (
  <ThemedView
    flex={1}
    safe
    {...props}
    style={[
      {
        paddingTop: Platform.OS === "android" ? StatusBar.currentHeight : 0,
      },
      props.style,
    ]}
  />
);

export const Content = (props: ThemedViewProps) => (
  <ThemedView flex={1} scroll {...props} />
);

export const ModalContainer = (props: ThemedViewProps) => (
  <ThemedView variant="modal" {...props} />
);

export const Toast = (props: ThemedViewProps) => (
  <ThemedView variant="toast" {...props} />
);

export const Surface = (props: ThemedViewProps) => (
  <ThemedView variant="surface" {...props} />
);

export const GradientCard = (props: ThemedViewProps) => (
  <ThemedView variant="gradientCard" {...props} />
);

export const GlassView = (props: ThemedViewProps) => (
  <ThemedView variant="glass" border {...props} />
);
