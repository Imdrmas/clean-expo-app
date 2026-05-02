import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import React from "react";
import { I18nManager, StyleSheet, TouchableOpacity } from "react-native";
import Colors from "../../constants/Colors";
import { ThemedText } from "../ThemedText";
import { ThemedView } from "../ThemedView";
// import { useColorScheme } from "../../hooks/use-color-scheme";
import { useResponsive } from "../../hooks/useResponsive";

export const CategoriesSection: React.FC = () => {
  const router = useRouter();
  // const systemColorScheme = useColorScheme();
  const { scaleFont, spacing } = useResponsive();
  const isRTL = I18nManager.isRTL;

  const categories = [
    {
      icon: "people",
      label: "الفنانين",
      color: "#0a7ea4",
      route: "/all-artists",
    },
    {
      icon: "albums",
      label: "الألبومات",
      color: "#EF476F",
      route: "/all-albums",
    },
    {
      icon: "time",
      label: "أحدث",
      color: "#06D6A0",
      route: "/recent-tracks",
    },
    {
      icon: "musical-notes",
      label: "شائع",
      color: "#FFD166",
      route: "/popular",
    },
  ];

  return (
    <ThemedView
      style={[
        styles.categoriesContainer,
        {
          paddingHorizontal: spacing.lg,
          gap: spacing.sm,
          flexDirection: isRTL ? "row-reverse" : "row",
          marginTop: spacing.sm,
          marginBottom: spacing.md,
          backgroundColor: Colors.dark.background || "#101014",
        },
      ]}
    >
      {categories.map((cat, index) => (
        <TouchableOpacity
          key={index}
          style={[styles.categoryWrapper, { flex: 1 }]}
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            router.push(cat.route as any);
          }}
          activeOpacity={0.7}
        >
          <ThemedView
            style={[
              styles.categoryCard,
              {
                backgroundColor: Colors.dark.background,
                borderColor: Colors.dark.border,
                borderRadius: scaleFont(20),
                paddingVertical: spacing.md,
                paddingHorizontal: spacing.xs,
                shadowColor: "#000",
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.05,
                shadowRadius: 4,
                elevation: 2,
              },
            ]}
          >
            <ThemedView
              style={[
                styles.categoryIcon,
                {
                  backgroundColor: cat.color + "20",
                  width: scaleFont(60),
                  height: scaleFont(60),
                  borderRadius: scaleFont(18),
                  marginBottom: spacing.sm,
                },
              ]}
              center
            >
              <Ionicons
                name={cat.icon as any}
                size={scaleFont(26)}
                color={cat.color}
              />
            </ThemedView>

            <ThemedText
              type="arabic"
              style={[
                styles.categoryLabel,
                {
                  fontSize: scaleFont(13),
                  color: Colors.dark.notification,
                  fontWeight: "600",
                },
              ]}
            >
              {cat.label}
            </ThemedText>

            {/* مؤشر تفاعلي صغير */}
            <ThemedView
              style={[
                styles.activeIndicator,
                {
                  backgroundColor: Colors.dark.background,
                  width: scaleFont(30),
                  height: scaleFont(3),
                  borderRadius: scaleFont(2),
                  marginTop: spacing.xs,
                },
              ]}
            />
          </ThemedView>
        </TouchableOpacity>
      ))}
    </ThemedView>
  );
};

const styles = StyleSheet.create({
  categoriesContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    width: "100%",
  },
  categoryWrapper: {
    alignItems: "center",
  },
  categoryCard: {
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    width: "100%",
  },
  categoryIcon: {
    justifyContent: "center",
    alignItems: "center",
  },
  categoryLabel: {
    includeFontPadding: false,
    textAlign: "center",
  },
  activeIndicator: {
    opacity: 0.5,
  },
});
