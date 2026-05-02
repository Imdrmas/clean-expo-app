import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useMemo } from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

const QuickActions = ({
  songs,
  colors,
  spacing,
  scaleFont,
  isCurrentSongInFilteredList = false,
  isPlaying = false,
  onShuffle,
  onPlayAll,
}: any) => {
  // ✅ memoized styles (fix performance)
  const styles = useMemo(
    () => createStyles(colors, spacing),
    [colors, spacing],
  );

  const handleShuffle = async () => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onShuffle?.(songs); // 👈 let parent decide shuffle logic
  };

  const handlePlayAll = async () => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onPlayAll?.(songs);
  };

  return (
    <View style={styles.container}>
      {/* Shuffle */}
      <TouchableOpacity style={styles.button} onPress={handleShuffle}>
        <Ionicons name="shuffle" size={scaleFont(20)} color={colors.icon} />
        <Text style={styles.text}>عشوائي</Text>
      </TouchableOpacity>

      {/* Play All */}
      <TouchableOpacity style={styles.primaryButton} onPress={handlePlayAll}>
        <Ionicons
          name={isPlaying ? "pause" : "play"}
          size={scaleFont(20)}
          color={colors.text}
        />
        <Text style={styles.primaryText}>
          {isPlaying ? "إيقاف" : "تشغيل الكل"}
        </Text>
      </TouchableOpacity>
    </View>
  );
};

export default React.memo(QuickActions);

const createStyles = (colors: any, spacing: any) =>
  StyleSheet.create({
    container: {
      flexDirection: "row",
      gap: 12,
      marginVertical: 16,
      paddingHorizontal: spacing.md,
    },

    button: {
      flex: 1,
      flexDirection: "row",
      justifyContent: "center",
      alignItems: "center",
      gap: 8,
      paddingVertical: 6,
      borderRadius: 12,
      backgroundColor: colors.cardBackground,
      borderWidth: 1,
      borderColor: colors.border,
    },

    primaryButton: {
      flex: 1,
      flexDirection: "row",
      justifyContent: "center",
      alignItems: "center",
      gap: 8,
      paddingVertical: 6,
      borderRadius: 12,
      backgroundColor: colors.notification,
    },

    text: {
      color: colors.textSecondary,
      fontSize: 14,
    },

    primaryText: {
      color: colors.text,
      fontSize: 14,
      fontWeight: "600",
    },
  });
