import React, { useRef } from "react";
import {
  View,
  StyleSheet,
  useWindowDimensions,
  I18nManager,
  Animated,
  StatusBar,
  Platform,
} from "react-native";
import { ThemedView } from "./ThemedView";
import Colors from "../constants/Colors";
import { useColorScheme } from "../hooks/use-color-scheme";
import { useResponsive } from "../hooks/useResponsive";
import { BlurView } from "expo-blur";

type Props = {
  children: React.ReactNode;
  headerImage: React.ReactNode;
  headerBackgroundColor?: { light: string; dark: string };
  headerHeight?: number;
  stickyHeader?: boolean;
  fadeHeader?: boolean;
  blurHeader?: boolean;
  headerTitle?: string;
  onScroll?: (offset: number) => void;
  contentContainerStyle?: any;
};

export default function ParallaxScrollView({
  children,
  headerImage,
  headerBackgroundColor = { light: "#D0D0D0", dark: "#353636" },
  headerHeight = 0.3,
  stickyHeader = false,
  fadeHeader = false,
  blurHeader = false,
  headerTitle,
  onScroll,
  contentContainerStyle,
}: Props) {
  const { height } = useWindowDimensions();
  const { isLandscape, scaleFont, responsiveValue } = useResponsive();
  const colorScheme = useColorScheme();
  const isRTL = I18nManager.isRTL;

  const scrollY = useRef(new Animated.Value(0)).current;

  // Responsive header height
  const headerSize = responsiveValue({
    phone: {
      height: height * headerHeight,
      minHeight: isLandscape ? 100 : 150,
    },
    tablet: {
      height: height * (headerHeight * 0.8),
      minHeight: isLandscape ? 150 : 200,
    },
  });

  const calculatedHeaderHeight = Math.max(
    headerSize.height,
    headerSize.minHeight,
  );

  // Responsive content padding
  const contentPadding = responsiveValue({
    phone: isLandscape ? 20 : 16,
    tablet: isLandscape ? 32 : 24,
  });

  const contentGap = responsiveValue({
    phone: isLandscape ? 12 : 16,
    tablet: isLandscape ? 20 : 24,
  });

  // Animations
  const headerTranslate = scrollY.interpolate({
    inputRange: [0, calculatedHeaderHeight],
    outputRange: [0, -calculatedHeaderHeight * 0.3],
    extrapolate: "clamp",
  });

  const headerOpacity = scrollY.interpolate({
    inputRange: [0, calculatedHeaderHeight * 0.5, calculatedHeaderHeight],
    outputRange: [1, 0.8, 0.6],
    extrapolate: "clamp",
  });

  const headerScale = scrollY.interpolate({
    inputRange: [-100, 0, calculatedHeaderHeight],
    outputRange: [1.2, 1, 0.8],
    extrapolate: "clamp",
  });

  const titleOpacity = scrollY.interpolate({
    inputRange: [0, calculatedHeaderHeight * 0.7, calculatedHeaderHeight],
    outputRange: [0, 0.5, 1],
    extrapolate: "clamp",
  });

  const handleScroll = Animated.event(
    [{ nativeEvent: { contentOffset: { y: scrollY } } }],
    {
      useNativeDriver: true,
      listener: (event: any) => {
        const offset = event.nativeEvent.contentOffset.y;
        onScroll?.(offset);
      },
    },
  );

  const HeaderComponent = blurHeader ? BlurView : View;

  return (
    <ThemedView style={styles.container}>
      {/* Floating Header Title (appears on scroll) */}
      {headerTitle && (
        <Animated.View
          style={[
            styles.floatingHeader,
            {
              opacity: titleOpacity,
              backgroundColor: Colors.dark.background,
              paddingTop: Platform.OS === "ios" ? 50 : StatusBar.currentHeight,
              flexDirection: isRTL ? "row-reverse" : "row",
            },
          ]}
        >
          <Animated.Text
            style={[
              styles.floatingTitle,
              {
                color: Colors.dark.text,
                fontSize: scaleFont(18),
                textAlign: isRTL ? "right" : "left",
              },
            ]}
          >
            {headerTitle}
          </Animated.Text>
        </Animated.View>
      )}

      <Animated.ScrollView
        onScroll={handleScroll}
        scrollEventThrottle={16}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.scrollContent, contentContainerStyle]}
      >
        {/* Parallax Header */}
        <Animated.View
          style={[
            styles.header,
            {
              height: calculatedHeaderHeight,
              transform: [
                { translateY: headerTranslate },
                { scale: headerScale },
              ],
              opacity: fadeHeader ? headerOpacity : 1,
            },
          ]}
        >
          <HeaderComponent
            intensity={90}
            tint={
              blurHeader
                ? colorScheme === "dark"
                  ? "dark"
                  : "light"
                : undefined
            }
            style={[
              styles.headerContent,
              {
                backgroundColor: blurHeader
                  ? "transparent"
                  : Colors.dark.background,
              },
            ]}
          >
            {headerImage}
          </HeaderComponent>
        </Animated.View>

        {/* Content with RTL support */}
        <ThemedView
          style={[
            styles.content,
            {
              padding: scaleFont(contentPadding),
              gap: scaleFont(contentGap),
              borderTopLeftRadius: isRTL ? 0 : scaleFont(24),
              borderTopRightRadius: isRTL ? scaleFont(24) : 0,
              marginTop: stickyHeader ? -calculatedHeaderHeight * 0.2 : 0,
              backgroundColor: Colors.dark.background,
              flexDirection: isRTL ? "row-reverse" : "row",
              flexWrap: "wrap",
            },
          ]}
        >
          {children}
        </ThemedView>
      </Animated.ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  header: {
    overflow: "hidden",
    width: "100%",
  },
  headerContent: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  content: {
    flex: 1,
    overflow: "hidden",
    minHeight: 200,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 3,
  },
  floatingHeader: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    zIndex: 1000,
    paddingHorizontal: 16,
    paddingBottom: 10,
    alignItems: "center",
    borderBottomWidth: 1,
    borderBottomColor: "rgba(0,0,0,0.1)",
  },
  floatingTitle: {
    fontWeight: "600",
    flex: 1,
  },
});
