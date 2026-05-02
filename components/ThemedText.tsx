import { Text, type TextProps, I18nManager, Platform } from "react-native";
import { useResponsive } from "../hooks/useResponsive";
import Colors from "../constants/Colors";
import { useState, useEffect } from "react";
import * as Font from "expo-font";

export type ThemedTextProps = TextProps & {
  lightColor?: string;
  darkColor?: string;
  type?:
    | "default"
    | "title"
    | "defaultSemiBold"
    | "subtitle"
    | "link"
    | "caption"
    | "display"
    | "label"
    | "arabic"
    | "english";
  align?: "auto" | "left" | "right" | "center" | "justify";
  size?: "xs" | "sm" | "md" | "lg" | "xl" | "xxl" | "xxxl";
  weight?: "400" | "500" | "600" | "700" | "800" | "900";
  numberOfLines?: number;
  ellipsizeMode?: "head" | "middle" | "tail" | "clip";
  transform?: "none" | "uppercase" | "lowercase" | "capitalize";
  letterSpacing?: number;
  selectable?: boolean;
  animated?: boolean;
  fontFamily?: string;
};

// Language-specific font families
const fontFamilies = {
  arabic: {
    "400": "Cairo_400Regular",
    "500": "Cairo_500Medium",
    "600": "Cairo_600SemiBold",
    "700": "Cairo_700Bold",
  },
  english: {
    "400": undefined,
    "500": undefined,
    "600": undefined,
    "700": undefined,
  },
};

export function ThemedText({
  style,
  lightColor,
  darkColor,
  type = "default",
  align,
  size,
  weight,
  numberOfLines,
  ellipsizeMode = "tail",
  transform = "none",
  letterSpacing,
  selectable = true,
  animated = false,
  fontFamily,
  children,
  ...rest
}: ThemedTextProps) {
  const isRTL = I18nManager.isRTL;
  const { isTablet, isLandscape, scaleFont, responsiveValue, width } =
    useResponsive();
  const [fontsLoaded, setFontsLoaded] = useState(false);

  // Detect language of text (simple detection for Arabic)
  const detectLanguage = (text: any): "arabic" | "english" => {
    if (typeof text !== "string") return "english";
    const arabicRegex = /[\u0600-\u06FF]/;
    return arabicRegex.test(text) ? "arabic" : "english";
  };

  const textLanguage = detectLanguage(children);
  const isArabicText = textLanguage === "arabic";

  // Override RTL for Arabic text
  const effectiveRTL = isArabicText ? true : isRTL;

  useEffect(() => {
    async function loadFonts() {
      await Font.loadAsync({
        // Load your custom fonts here
        // "Cairo-Regular": require("../assets/fonts/Cairo-Regular.ttf"),
        // etc.
      });
      setFontsLoaded(true);
    }
    loadFonts();
  }, []);

  // Responsive font sizes with more granular control
  const getResponsiveFontSize = (baseSize: number) => {
    const deviceMultiplier = isTablet ? 1.2 : 1;
    const landscapeMultiplier = isLandscape ? 0.9 : 1;
    const screenWidthMultiplier = Math.min(1, width / 400);

    return scaleFont(
      baseSize * deviceMultiplier * landscapeMultiplier * screenWidthMultiplier,
    );
  };

  // Font size mapping
  const fontSizeMap = {
    xs: 12,
    sm: 14,
    md: 16,
    lg: 18,
    xl: 20,
    xxl: 24,
    xxxl: 32,
  };

  const typeSizeMap = {
    caption: 14,
    default: 16,
    defaultSemiBold: 16,
    label: 14,
    link: 16,
    subtitle: 20,
    title: 32,
    display: 40,
    arabic: 18, // Slightly larger for Arabic script
    english: 16,
  };

  const fontSize = size
    ? getResponsiveFontSize(fontSizeMap[size])
    : getResponsiveFontSize(typeSizeMap[type] || 16);

  // Line height with proper spacing for Arabic
  const getLineHeight = (fontSize: number) => {
    const arabicMultiplier = isArabicText ? 1.6 : 1.4;
    const multiplier = responsiveValue({
      phone: arabicMultiplier,
      tablet: arabicMultiplier + 0.1,
    });
    return fontSize * multiplier;
  };

  const lineHeight = getLineHeight(fontSize);

  // RTL-aware text alignment
  const getTextAlign = () => {
    if (align) return align;
    if (isArabicText) return "right";
    if (type === "title" || type === "display") {
      return effectiveRTL ? "right" : "left";
    }
    return effectiveRTL ? "right" : "left";
  };

  // Font weight mapping for Arabic/English
  const getFontWeight = () => {
    if (weight) return weight;

    const weightMap = {
      caption: "400",
      default: "400",
      defaultSemiBold: "600",
      label: "500",
      link: "600",
      subtitle: "600",
      title: "700",
      display: "800",
      arabic: "500",
      english: "400",
    };
    return weightMap[type] || "400";
  };

  // Get appropriate font family for the language
  const getFontFamily = () => {
    if (fontFamily) return fontFamily;

    const language = isArabicText ? "arabic" : "english";
    const weightValue = (weight || "400") as keyof typeof fontFamilies.arabic;
    return fontFamilies[language][weightValue];
  };

  // Special handling for Arabic numbers (they should be rendered in Western style)
  const formatArabicNumbers = (text: any): string => {
    if (typeof text !== "string") return text;

    // Convert Arabic numbers to Western numbers for better compatibility
    const arabicNumbers = [/[\u0660-\u0669]/g, /[\u06F0-\u06F9]/g];
    const westernNumbers = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"];

    let formattedText = text;
    arabicNumbers.forEach((pattern) => {
      formattedText = formattedText.replace(pattern, (match) => {
        const code = match.charCodeAt(0);
        if (code >= 0x0660 && code <= 0x0669) {
          return westernNumbers[code - 0x0660];
        }
        if (code >= 0x06f0 && code <= 0x06f9) {
          return westernNumbers[code - 0x06f0];
        }
        return match;
      });
    });

    return formattedText;
  };

  const formattedChildren = isArabicText
    ? formatArabicNumbers(children)
    : children;

  // Text transform with RTL awareness
  const getTextTransform = () => {
    if (transform !== "none" && isArabicText) {
      // Arabic doesn't support uppercase/lowercase
      return "none";
    }
    return transform;
  };

  const textStyle = {
    color: Colors.dark.text,
    fontSize,
    lineHeight,
    fontWeight: getFontWeight() as any,
    fontFamily: fontsLoaded ? getFontFamily() : undefined,
    textAlign: getTextAlign() as any,
    writingDirection: effectiveRTL ? "rtl" : ("ltr" as any),
    textTransform: getTextTransform() as any,
    letterSpacing: letterSpacing ? scaleFont(letterSpacing) : undefined,
    includeFontPadding: Platform.OS === "android" ? false : true,
    ...(Platform.OS === "ios" && {
      fontFeatureSettings: '"calt" 1, "ss01" 1', // Enable OpenType features
    }),
  };

  if (animated) {
    // For animated text, we'd use Animated.Text but keeping simple here
    return (
      <Text
        style={[textStyle, style]}
        numberOfLines={numberOfLines}
        ellipsizeMode={ellipsizeMode}
        selectable={selectable}
        {...rest}
      >
        {formattedChildren}
      </Text>
    );
  }

  return (
    <Text
      style={[textStyle, style]}
      numberOfLines={numberOfLines}
      ellipsizeMode={ellipsizeMode}
      selectable={selectable}
      {...rest}
    >
      {formattedChildren}
    </Text>
  );
}

// Additional utility component for Arabic text
export function ArabicText(props: ThemedTextProps) {
  return <ThemedText {...props} type="arabic" />;
}

// Utility component for English text
export function EnglishText(props: ThemedTextProps) {
  return <ThemedText {...props} type="english" />;
}
