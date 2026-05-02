import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React from "react";
import { Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { ThemedView } from "../ThemedView";
import { ThemedText } from "../ThemedText";
import Colors from "../../constants/Colors";
import { useResponsive } from "../../hooks/useResponsive";

interface RecentTrackCardProps {
  item: any;
  onPlay: () => void;
  index?: number;
}

export const RecentTrackCard: React.FC<RecentTrackCardProps> = ({
  item,
  onPlay,
  index,
}) => {
  const { scaleFont, spacing } = useResponsive();

  return (
    <TouchableOpacity
      onPress={() => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        onPlay();
      }}
      activeOpacity={0.8}
      style={{ width: "100%" }}
    >
      <ThemedView
        style={[
          styles.recentCard,
          {
            backgroundColor: Colors.dark.background,
            borderColor: Colors.dark.border,
            borderRadius: scaleFont(16),
            padding: spacing.sm,
            marginBottom: spacing.xs,
          },
        ]}
      >
        <View style={[styles.contentRow, { flexDirection: "row-reverse" }]}>
          {/* رقم الترتيب (اختياري) */}
          {index !== undefined && (
            <View style={[styles.indexContainer, { marginLeft: spacing.sm }]}>
              <ThemedText
                type="arabic"
                style={[
                  styles.indexText,
                  {
                    color: Colors.dark.text,
                    fontSize: scaleFont(14),
                  },
                ]}
              >
                {index}
              </ThemedText>
            </View>
          )}

          {/* صورة الألبوم */}
 <Image
  source={{
    uri:
      typeof item.artwork === "string" &&
      item.artwork.trim().startsWith("http")
        ? item.artwork.trim()
        : "https://i.postimg.cc/QxWMzf4j/icon.png",
  }}
  style={[
    styles.recentImg,
    {
      width: scaleFont(52),
      height: scaleFont(52),
      borderRadius: scaleFont(12),
      marginLeft: spacing.sm,
    },
  ]}
/>

          {/* معلومات الأغنية */}
          <View style={[styles.infoContainer, { marginRight: spacing.sm }]}>
            <ThemedText
              type="arabic"
              style={[
                styles.recentTitle,
                {
                  fontSize: scaleFont(15),
                  color: Colors.dark.text,
                  fontWeight: "600",
                },
              ]}
              numberOfLines={1}
            >
              {item.title}
            </ThemedText>

            <View style={[styles.artistRow, { flexDirection: "row-reverse" }]}>
              <ThemedText
                type="arabic"
                style={[
                  styles.recentArtist,
                  {
                    fontSize: scaleFont(12),
                    color: Colors.dark.text,
                  },
                ]}
                numberOfLines={1}
              >
                {item.artist}
              </ThemedText>

              {item.album && (
                <>
                  <Text style={[styles.dot, { color: Colors.dark.text }]}>
                    {" "}
                    •{" "}
                  </Text>
                  <ThemedText
                    type="arabic"
                    style={[
                      styles.recentAlbum,
                      {
                        fontSize: scaleFont(11),
                        color: Colors.dark.text,
                      },
                    ]}
                    numberOfLines={1}
                  >
                    {item.album}
                  </ThemedText>
                </>
              )}
            </View>
          </View>

          {/* زر التشغيل */}
          <TouchableOpacity
            onPress={(e) => {
              e.stopPropagation();
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              onPlay();
            }}
            activeOpacity={0.8}
            style={[
              styles.playButton,
              {
                backgroundColor: Colors.dark.accent + "50",
                width: scaleFont(40),
                height: scaleFont(40),
                borderRadius: scaleFont(20),
              },
            ]}
          >
            <Ionicons
              name="play"
              size={scaleFont(18)}
              color={Colors.dark.text}
            />
          </TouchableOpacity>
        </View>
      </ThemedView>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  recentCard: {
    width: "100%",
    borderWidth: 1,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  contentRow: {
    flexDirection: "row-reverse",
    alignItems: "center",
  },
  indexContainer: {
    width: 24,
    alignItems: "center",
    justifyContent: "center",
  },
  indexText: {
    includeFontPadding: false,
  },
  recentImg: {
    resizeMode: "cover",
  },
  infoContainer: {
    flex: 1,
    justifyContent: "center",
  },
  recentTitle: {
    includeFontPadding: false,
    marginBottom: 2,
  },
  artistRow: {
    flexDirection: "row-reverse",
    alignItems: "center",
    flexWrap: "wrap",
  },
  recentArtist: {
    includeFontPadding: false,
    fontWeight: "500",
  },
  dot: {
    fontSize: 12,
    includeFontPadding: false,
  },
  recentAlbum: {
    includeFontPadding: false,
    opacity: 0.7,
  },
  playButton: {
    alignItems: "center",
    justifyContent: "center",
  },
});
