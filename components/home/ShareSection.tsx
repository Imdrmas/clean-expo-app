import { MaterialIcons, FontAwesome, FontAwesome5 } from "@expo/vector-icons";
import React from "react";
import {
  Linking,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  Share,
  ToastAndroid,
} from "react-native";
import { ThemedView } from "../ThemedView";
import { ThemedText } from "../ThemedText";
import Colors from "../../constants/Colors";
import { useResponsive } from "../../hooks/useResponsive";
import * as Haptics from "expo-haptics";

export const ShareSection: React.FC = () => {
  const { scaleFont, spacing } = useResponsive();

  // روابط المشاركة - محدثة لكل منصة
  const shareButtons = [
    {
      icon: "twitter",
      iconSet: "FontAwesome",
      label: "تويتر",
      color: "#1DA1F2",
      packageName: "com.twitter.android",
    },
    {
      icon: "facebook",
      iconSet: "FontAwesome",
      label: "فيسبوك",
      color: "#1877F3",
      packageName: "com.facebook.katana",
    },
    {
      icon: "whatsapp",
      iconSet: "FontAwesome",
      label: "واتساب",
      color: "#25D366",
      packageName: "com.whatsapp",
    },
  ];

  const appUrl =
    "https://play.google.com/store/apps/details?id=com.sudantunes.issam";
  const appStoreUrl = "https://apps.apple.com/app/id123456789"; // أضف رابط App Store الخاص بك
  const message = ` "تطبيق نغم السودان – استمع لأجمل الأغاني السودانية، مع كلمات الأغاني، الفيديوهات، والصور في مكان واحد.\n\n`;
  const shareText = `${message}📱 حمل التطبيق الآن:\n${Platform.OS === "ios" ? appStoreUrl : appUrl}`;

  const handleShare = async (platform: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    try {
      if (platform === "native") {
        // مشاركة عبر نظام المشاركة الافتراضي
        const result = await Share.share({
          message: shareText,
          title: "تطبيق نغم السودان",
        });

        if (result.action === Share.sharedAction) {
          if (result.activityType) {
          }
        }
        return;
      }

      // مشاركة عبر منصات محددة
      let url = "";
      const encodedText = encodeURIComponent(shareText);
      const encodedUrl = encodeURIComponent(appUrl);

      switch (platform) {
        case "twitter":
          url = `https://twitter.com/intent/tweet?text=${encodedText}`;
          break;
        case "facebook":
          url = `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}&quote=${encodedText}`;
          break;
        case "whatsapp":
          url = `whatsapp://send?text=${encodedText}`;
          break;
        case "telegram":
          url = `https://t.me/share/url?url=${encodedUrl}&text=${encodedText}`;
          break;
        case "messenger":
          url = `fb-messenger://share?link=${encodedUrl}`;
          break;
        default:
          return;
      }

      // محاولة فتح الرابط
      const supported = await Linking.canOpenURL(url);
      if (supported) {
        await Linking.openURL(url);
      } else {
        // إذا لم يدعم الجهاز الرابط، استخدم المشاركة العادية
        await Share.share({
          message: shareText,
          title: "تطبيق نغم السودان",
        });
      }
    } catch (error) {
      console.error("Share error:", error);
      if (Platform.OS === "android") {
        ToastAndroid.show("حدث خطأ أثناء محاولة المشاركة", ToastAndroid.SHORT);
      }
    }
  };

  // دالة لعرض الأيقونة المناسبة
  const renderIcon = (btn: (typeof shareButtons)[0]) => {
    const iconSize = scaleFont(22);

    if (btn.iconSet === "FontAwesome") {
      return (
        <FontAwesome name={btn.icon as any} size={iconSize} color={btn.color} />
      );
    } else if (btn.iconSet === "FontAwesome5") {
      return (
        <FontAwesome5
          name={btn.icon as any}
          size={iconSize}
          color={btn.color}
        />
      );
    } else {
      return (
        <MaterialIcons
          name={btn.icon as any}
          size={iconSize}
          color={btn.color}
        />
      );
    }
  };

  return (
    <ThemedView
      style={[
        styles.shareContainer,
        {
          marginVertical: spacing.md,
          borderRadius: scaleFont(20),
          paddingHorizontal: spacing.lg,
          paddingVertical: spacing.lg,
          backgroundColor: Colors.dark.background,
          borderColor: Colors.dark.border,
          borderWidth: 1,
          shadowColor: "#000",
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.3,
          shadowRadius: 4,
          elevation: 3,
        },
      ]}
    >
      {/* العنوان مع أيقونة المشاركة */}
      <ThemedView
        row
        style={{
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: spacing.lg,
          paddingHorizontal: spacing.sm,
          borderRadius: scaleFont(12),
          backgroundColor: "transparent",
        }}
      >
        <TouchableOpacity
          onPress={() => handleShare("native")}
          style={[
            styles.nativeShareButton,
            {
              backgroundColor: Colors.dark.notification + "50",
              padding: spacing.xs,
              borderRadius: scaleFont(10),
            },
          ]}
        >
          <MaterialIcons
            name="share"
            size={scaleFont(20)}
            color={Colors.dark.text}
          />
        </TouchableOpacity>
        <ThemedText
          type="arabic"
          style={[
            styles.shareLabel,
            {
              fontSize: scaleFont(18),
              color: Colors.dark.text,
              fontWeight: "700",
            },
          ]}
        >
          شارك التطبيق مع أصدقائك
        </ThemedText>
      </ThemedView>

      {/* أزرار المشاركة */}
      <ThemedView
        style={{
          flexDirection: "row-reverse",
          flexWrap: "wrap",
          gap: spacing.sm,
          justifyContent: "center",
          borderRadius: scaleFont(12),
          padding: spacing.sm,
          backgroundColor: Colors.dark.background,
        }}
      >
        {shareButtons.map((btn, index) => (
          <TouchableOpacity
            key={index}
            activeOpacity={0.8}
            onPress={() => handleShare(btn.icon)}
            style={{
              width: "30%",
              minWidth: scaleFont(90),
            }}
          >
            <ThemedView
              center
              style={[
                styles.shareButton,
                {
                  paddingVertical: spacing.md,
                  borderRadius: scaleFont(16),
                  borderWidth: 1,
                  borderColor: btn.color + "30",
                  backgroundColor: btn.color + "12",
                },
              ]}
            >
              {renderIcon(btn)}

              <Text
                style={{
                  marginTop: spacing.xs,
                  fontSize: scaleFont(13),
                  color: Colors.dark.text,
                  fontWeight: "600",
                }}
              >
                {btn.label}
              </Text>
            </ThemedView>
          </TouchableOpacity>
        ))}
      </ThemedView>

      {/* نص المشاركة المختصر */}
      <ThemedText
        type="arabic"
        style={[
          styles.sharePreview,
          {
            fontSize: scaleFont(14),
            color: Colors.dark.textSecondary || Colors.dark.icon,
            marginTop: spacing.lg,
            padding: spacing.sm,
            backgroundColor: Colors.dark.background,
            borderRadius: scaleFont(12),
            textAlign: "center",
          },
        ]}
        numberOfLines={2}
        ellipsizeMode="tail"
      >
        {message}
      </ThemedText>
    </ThemedView>
  );
};

const styles = StyleSheet.create({
  shareContainer: {
    width: "100%",
  },
  shareLabel: {
    textAlign: "right",
    includeFontPadding: false,
  },
  shareButton: {
    alignItems: "center",
    justifyContent: "center",
    width: "100%",
  },
  nativeShareButton: {
    alignItems: "center",
    justifyContent: "center",
  },
  sharePreview: {
    includeFontPadding: false,
  },
});
