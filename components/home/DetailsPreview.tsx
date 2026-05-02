import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { StyleSheet, View } from "react-native";
import Colors from "../../constants/Colors";
import { ThemedText } from "../ThemedText";
import { ThemedView } from "../ThemedView";
// import { useColorScheme } from "../../hooks/use-color-scheme";
import { useResponsive } from "../../hooks/useResponsive";

interface DetailsPreviewProps {
  album: any;
}

export const DetailsPreview: React.FC<DetailsPreviewProps> = ({ album }) => {
  // const scheme = useColorScheme();
  const { scaleFont, spacing } = useResponsive();

  if (!album) return null;

  const details = [
    {
      icon: "business-outline",
      label: "الإنتاج",
      value: album.product || "غير معروف",
      color: "#8B5CF6",
    },
    {
      icon: "calendar-outline",
      label: "سنة الإصدار",
      value: album.released || "غير معروف",
      color: "#EC4899",
    },
    {
      icon: "musical-notes-outline",
      label: "عدد الأغاني",
      value: album.tracks?.length || 0,
      color: "#14B8A6",
    },
  ];

  return (
    <ThemedView
      style={[
        styles.container,
        {
          backgroundColor: Colors.dark.background,
          borderColor: Colors.dark.border,
          borderRadius: scaleFont(18),
          padding: spacing.lg,
        },
      ]}
    >
      {/* Header */}

      <ThemedText
        type="arabic"
        style={{
          marginRight: spacing.sm,
          fontSize: scaleFont(22),
          fontWeight: "800",
          color: Colors.dark.text,
          textAlign: "left",
          writingDirection: "rtl",
          marginBottom: spacing.md,
        }}
      >
        تفاصيل الألبوم
      </ThemedText>

      {/* Album Title */}
      <ThemedText
        type="arabic"
        style={{
          fontSize: scaleFont(22),
          fontWeight: "800",
          color: Colors.dark.text,
          marginBottom: spacing.lg,
          textAlign: "left",
          writingDirection: "rtl",
        }}
      >
        {album.title}
      </ThemedText>

      {/* Details */}
      <View style={{ gap: spacing.sm }}>
        {details.map((detail, index) => (
          <View
            key={index}
            style={[
              styles.detailCard,
              {
                backgroundColor: Colors.dark.background,
                borderColor: Colors.dark.border,
                padding: spacing.md,
                borderRadius: scaleFont(14),
              },
            ]}
          >
            <View
              style={{
                flexDirection: "row-reverse",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              {/* Icon + Label */}
              <View
                style={{
                  flexDirection: "row-reverse",
                  alignItems: "center",
                }}
              >
                <View
                  style={{
                    backgroundColor: detail.color + "20",
                    width: scaleFont(36),
                    height: scaleFont(36),
                    borderRadius: scaleFont(18),
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Ionicons
                    name={detail.icon as any}
                    size={scaleFont(18)}
                    color={detail.color}
                  />
                </View>

                <ThemedText
                  type="arabic"
                  style={{
                    marginRight: spacing.sm,
                    color: Colors.dark.textSecondary,
                    fontSize: scaleFont(14),
                  }}
                >
                  {detail.label}
                </ThemedText>
              </View>

              {/* Value */}
              <ThemedText
                type="arabic"
                style={{
                  fontSize: scaleFont(16),
                  fontWeight: "700",
                  color: Colors.dark.text,
                  textAlign: "left",
                  writingDirection: "rtl",
                }}
              >
                {detail.value}
              </ThemedText>
            </View>
          </View>
        ))}
      </View>

      {/* Footer */}
      {album.tracks && (
        <View>
          <ThemedText
            type="arabic"
            style={{
              marginRight: spacing.xs,
              color: Colors.dark.icon,
              fontSize: scaleFont(13),
              textAlign: "left",
              writingDirection: "rtl",
            }}
          >
            إجمالي الوقت:
          </ThemedText>

          <ThemedText
            type="arabic"
            style={{
              marginRight: spacing.sm,
              color: Colors.dark.text,
              fontSize: scaleFont(13),
              fontWeight: "600",
              textAlign: "left",
              writingDirection: "rtl",
            }}
          >
            {Math.floor(
              album.tracks.reduce((acc: number, t: any) => {
                const duration =
                  typeof t.duration === "string"
                    ? parseInt(t.duration.split(":")[0]) * 60 +
                      parseInt(t.duration.split(":")[1])
                    : t.duration || 0;
                return acc + duration;
              }, 0) / 60,
            )}{" "}
            دقيقة
          </ThemedText>
        </View>
      )}
    </ThemedView>
  );
};

const styles = StyleSheet.create({
  container: {
    borderWidth: 1,
    width: "100%",
  },
  detailCard: {
    borderWidth: 1,
  },
});
