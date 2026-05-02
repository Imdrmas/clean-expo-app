import React from "react";
import { StyleSheet, TouchableOpacity, View } from "react-native";
import { ArabicText } from "../ThemedText";

type SectionHeaderProps = {
  title: string;
  seeAllText?: string;
  onSeeAll?: () => void;
};

export function SectionHeader({
  title,
  seeAllText,
  onSeeAll,
}: SectionHeaderProps) {
  return (
    <View style={styles.container}>
      {/* See All Button */}
      {seeAllText && onSeeAll && (
        <TouchableOpacity onPress={onSeeAll} style={styles.button}>
          <ArabicText style={styles.seeAll}>{seeAllText}</ArabicText>
        </TouchableOpacity>
      )}

      {/* Title */}
      <ArabicText style={styles.title} numberOfLines={1}>
        {title}
      </ArabicText>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row-reverse", // Arabic layout
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  title: {
    fontSize: 18,
    fontWeight: "800",
    color: "#fff",
    flexShrink: 1,
    lineHeight: 28,
  },
  button: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    backgroundColor: "#2C2C2E", // subtle button background
  },
  seeAll: {
    fontSize: 14,
    fontWeight: "600",
    color: "#FFD700", // highlight color for CTA
  },
});
