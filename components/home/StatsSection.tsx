import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import React from "react";
import { StyleSheet, TouchableOpacity, View } from "react-native";
import { useResponsive } from "../../hooks/useResponsive";
import { ThemedText } from "../ThemedText";
import { ThemedView } from "../ThemedView";
import Colors from "@/src/constants/Colors";

interface StatsSectionProps {
  songsCount: number;
  albumsCount: number;
  artistsCount: number;
}

export const StatsSection: React.FC<StatsSectionProps> = ({
  songsCount,
  albumsCount,
  artistsCount,
}) => {
  const router = useRouter();
  const { scaleFont, spacing } = useResponsive();

  // ألوان متدرجة محسنة لكل وضع
  const stats = [
    {
      icon: "musical-notes",
      number: songsCount,
      label: "أغنية",
      // Purple to Pink - ألوان زاهية تناسب كل الأوضاع
      gradient: ["#9F7AEA", "#F687B3"] as const, // ألوان أفتح للداكن
    },
    {
      icon: "albums",
      number: albumsCount,
      label: "ألبوم",
      // Teal to Cyan
      gradient: ["#2DD4BF", "#22D3EE"] as const, // ألوان أفتح للداكن
    },
    {
      icon: "people",
      number: artistsCount,
      label: "فنان",
      // Orange to Rose
      gradient: ["#FB923C", "#FDA4AF"] as const, // ألوان أفتح للداكن
    },
  ];

  // تنسيق الأرقام (مثلاً 1000 -> 1k)
  const formatNumber = (num: number): string => {
    if (num >= 1000000) {
      return (num / 1000000).toFixed(1) + "M";
    }
    if (num >= 1000) {
      return (num / 1000).toFixed(1) + "K";
    }
    return num.toString();
  };

  return (
    <ThemedView
      style={{
        paddingHorizontal: spacing.lg,
        paddingVertical: spacing.lg,
        flexDirection: "row-reverse",
        gap: scaleFont(12),
        justifyContent: "space-between",
        borderRadius: scaleFont(12),
        backgroundColor: Colors.dark.background,
        marginBottom: spacing.sm,
      }}
    >
      {stats.map((stat, index) => (
        <TouchableOpacity
          key={index}
          style={styles.cardWrapper}
          activeOpacity={0.8}
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            // يمكن توجيه المستخدم إلى الصفحة المناسبة حسب الإحصائية
            if (index === 0) router.push("/");
            else if (index === 1) router.push("/");
            else router.push("/");
          }}
        >
          <LinearGradient
            colors={stat.gradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={[
              styles.card,
              {
                borderRadius: scaleFont(20),
                paddingVertical: scaleFont(16),
                paddingHorizontal: scaleFont(12),
                minHeight: scaleFont(130),
                // ظل خفيف
                shadowColor: stat.gradient[0],
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.3,
                shadowRadius: 8,
                elevation: 6,
              },
            ]}
          >
            <View style={styles.iconContainer}>
              <Ionicons
                name={stat.icon as any}
                size={scaleFont(28)}
                color="#FFFFFF"
              />
            </View>

            <ThemedText
              type="arabic"
              style={[
                styles.numberText,
                {
                  fontSize: scaleFont(24),
                  color: "#FFFFFF",
                  fontWeight: "800",
                  marginTop: scaleFont(10),
                },
              ]}
            >
              {formatNumber(stat.number)}
            </ThemedText>

            <ThemedText
              type="arabic"
              style={[
                styles.labelText,
                {
                  fontSize: scaleFont(14),
                  color: Colors.dark.textSecondary || Colors.dark.icon,
                  fontWeight: "600",
                  marginTop: 2,
                },
              ]}
            >
              {stat.label}
            </ThemedText>
          </LinearGradient>
        </TouchableOpacity>
      ))}
    </ThemedView>
  );
};

const styles = StyleSheet.create({
  cardWrapper: {
    flex: 1,
  },
  card: {
    justifyContent: "center",
    alignItems: "center",
    width: "100%",
  },
  iconContainer: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: "rgba(255,255,255,0.2)",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 4,
  },
  numberText: {
    textAlign: "center",
    includeFontPadding: false,
  },
  labelText: {
    textAlign: "center",
    includeFontPadding: false,
  },
});
