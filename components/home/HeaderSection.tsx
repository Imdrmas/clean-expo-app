import React from "react";
import { I18nManager, StyleSheet, View } from "react-native";
import { ArabicText } from "../../components/ThemedText";
import { useResponsive } from "../../hooks/useResponsive";
import { OptimizedImage } from "./OptimizedImage";

interface HeaderSectionProps {
  username: string;
  showSearch?: boolean;
  showMenu?: boolean;
  onSearchPress?: () => void;
}

export const HeaderSection: React.FC<HeaderSectionProps> = ({ username }) => {
  const { scaleFont, spacing } = useResponsive();
  const isRTL = I18nManager.isRTL;

  return (
    <View style={styles.outerContainer}>
      {/* Background Image - covers entire container */}

      <OptimizedImage
        uri={"https://i.postimg.cc/QxWMzf4j/icon.png"}
        style={styles.backgroundImage}
        resizeMode="cover"
      />

      {/* Semi-transparent overlay for text readability */}
      <View style={styles.overlay} />

      {/* Content Container */}
      <View
        style={[
          styles.contentContainer,
          {
            paddingHorizontal: spacing.md,
            paddingVertical: spacing.sm,
            flexDirection: isRTL ? "row" : "row",
          },
        ]}
      >
        {isRTL ? (
          // RTL Layout
          <>
            <View style={styles.imagePlaceholder} />

            <View
              style={[
                styles.textContainer,
                {
                  flex: 1,
                  justifyContent: "center",
                  alignItems: "flex-start",
                },
              ]}
            >
              <ArabicText
                type="arabic"
                style={[
                  styles.username,
                  {
                    fontSize: scaleFont(18),
                    color: "#FFFFFF",
                    fontWeight: "700",
                    textAlign: "left",
                  },
                ]}
                numberOfLines={1}
              >
                {username}
              </ArabicText>

              <ArabicText
                type="arabic"
                style={[
                  styles.username,
                  {
                    fontSize: scaleFont(16),
                    color: "#FFFFFF",
                    textAlign: "left",
                  },
                ]}
                numberOfLines={1}
              >
                SudanTunes
              </ArabicText>
            </View>
          </>
        ) : (
          // LTR Layout
          <>
            <View
              style={[
                styles.textContainer,
                {
                  flex: 1,
                },
              ]}
            >
              <ArabicText
                type="arabic"
                style={[
                  styles.username,
                  {
                    fontSize: scaleFont(18),
                    color: "#FFFFFF",
                    fontWeight: "700",
                    textAlign: "left",
                  },
                ]}
                numberOfLines={1}
              >
                {username}
              </ArabicText>

              <ArabicText
                type="arabic"
                style={[
                  styles.username,
                  {
                    fontSize: scaleFont(16),
                    color: "#FFFFFF",
                    textAlign: "left",
                  },
                ]}
                numberOfLines={1}
              >
                SudanTunes
              </ArabicText>
            </View>

            <View style={styles.imagePlaceholder} />
          </>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  outerContainer: {
    width: "100%",
    position: "relative",
    overflow: "hidden",
    borderRadius: 16,
    marginTop: 16,
    marginHorizontal: 8,
    alignSelf: "center",
    maxWidth: "95%",
    height: 100, // Fixed height for consistency
  },
  backgroundImage: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    width: "100%",
    height: "100%",
  },
  overlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0,0,0,0.4)", // Dark overlay for text readability
  },
  contentContainer: {
    flex: 1,
    width: "100%",
    alignItems: "center",
    justifyContent: "space-between",
  },
  textContainer: {
    // Controlled inline
  },
  imagePlaceholder: {
    width: 60,
    height: 60,
    borderRadius: 12,
    backgroundColor: "transparent",
  },
  username: {
    fontWeight: "700",
    includeFontPadding: false,
    textShadowColor: "rgba(0, 0, 0, 0.75)",
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 3,
  },
});
