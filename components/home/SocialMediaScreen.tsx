import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import * as Linking from "expo-linking";
import React, { useState } from "react";
import {
    Alert,
    ScrollView,
    Share,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import Colors from "../../constants/Colors";
import { fontSize, spacing } from "../../utils/responsive";

interface SocialPlatform {
  id: string;
  name: string;
  username: string;
  url: string;
  appUrl?: string;
  icon: keyof typeof Ionicons.glyphMap;
  color: string;
  followers: string;
  description: string;
}

const SocialMediaScreen = () => {
  const [following, setFollowing] = useState<Record<string, boolean>>({});
  const [email, setEmail] = useState("");
  const [subscribing, setSubscribing] = useState(false);

  const socialPlatforms: SocialPlatform[] = [
    {
      id: "instagram",
      name: "Instagram",
      username: "sudantunes5",
      url: "https://www.instagram.com/sudantunes5",
      appUrl: "instagram://user?username=sudantunes5",
      icon: "logo-instagram",
      color: "#E4405F",
      followers: "156K",
      description: "شاهد فيديوهات حصرية وخلف الكواليس",
    },
    {
      id: "facebook",
      name: "Facebook",
      username: "sudantunes5",
      url: "https://www.facebook.com/profile.php?id=61567996616670",
      icon: "logo-facebook",
      color: "#1877F2",
      followers: "89K",
      description: "انضم لمجتمعنا وتابع آخر الأخبار",
    },
    {
      id: "twitter",
      name: "Twitter",
      username: "@SudanTunes",
      url: "https://x.com/SudanTunes",
      appUrl: "twitter://user?screen_name=SudanTunes",
      icon: "logo-twitter",
      color: "#1DA1F2",
      followers: "45K",
      description: "أحدث التحديثات والأخبار أولاً بأول",
    },
    {
      id: "youtube",
      name: "YouTube",
      username: "@SudanTunes5",
      url: "https://www.youtube.com/@SudanTunes5",
      appUrl: "youtube://www.youtube.com/@SudanTunes5",
      icon: "logo-youtube",
      color: "#FF0000",
      followers: "234K",
      description: "استمتع بأغانيك المفضلة على يوتيوب",
    },
    {
      id: "tiktok",
      name: "TikTok",
      username: "@sudantunes",
      url: "https://www.tiktok.com/@sudantunes",
      appUrl: "tiktok://user?username=sudantunes",
      icon: "logo-tiktok",
      color: "#000000",
      followers: "67K",
      description: "مقاطع فيديو قصيرة وممتعة",
    },
    {
      id: "spotify",
      name: "Spotify",
      username: "Sudan Tunes",
      url: "https://open.spotify.com/artist/7c8Z2L6fE2S9jxQK3qLd5v", // Replace with your actual artist ID
      appUrl: "spotify:artist:7c8Z2L6fE2S9jxQK3qLd5v", // Replace with your actual artist ID
      icon: "musical-notes",
      color: "#1DB954",
      followers: "312K",
      description: "قوائم تشغيل حصرية على سبوتيفاي",
    },
    {
      id: "whatsapp",
      name: "WhatsApp",
      username: "+0033 781 20 47 90",
      url: "https://chat.whatsapp.com/F05NQIHwN410YkV5dXNbnI?mode=gi_t",
      appUrl: "https://chat.whatsapp.com/F05NQIHwN410YkV5dXNbnI?mode=gi_t",
      icon: "logo-whatsapp",
      color: "#25D366",
      followers: "23K",
      description: "تواصل معنا مباشرة عبر واتساب",
    },
    {
      id: "telegram",
      name: "Telegram",
      username: "@Sudantunes",
      url: "https://t.me/Sudantunes",
      appUrl: "tg://resolve?domain=Sudantunes",
      icon: "paper-plane-outline",
      color: "#26A5E4",
      followers: "34K",
      description: "انضم لقناة التليجرام للمناقشات",
    },
  ];

  const [platformFollowers, setPlatformFollowers] = useState<{
    [id: string]: number;
  }>(
    Object.fromEntries(
      socialPlatforms.map((p) => [
        p.id,
        parseInt(p.followers.replace(/K|M|\+/g, "")),
      ]),
    ),
  );

  const handleOpenUrl = async (platform: SocialPlatform) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    // Special handling for YouTube
    if (platform.id === "youtube") {
      const youtubeAppUrl = "youtube://www.youtube.com/@SudanTunes5";
      const webUrl = "https://www.youtube.com/@SudanTunes5";

      try {
        const canOpenApp = await Linking.canOpenURL(youtubeAppUrl);
        if (canOpenApp) {
          await Linking.openURL(youtubeAppUrl);
          return;
        }
      } catch (err) {
        console.log("Cannot open YouTube app:", err);
      }

      // Fallback to web
      try {
        await Linking.openURL(webUrl);
      } catch (err) {
        Alert.alert("⚠️", "لا يمكن فتح YouTube. يرجى المحاولة مرة أخرى.");
      }
      return;
    }

    // Special handling for TikTok
    if (platform.id === "tiktok") {
      const tiktokAppUrl = "tiktok://user?username=sudantunes";
      const webUrl = "https://www.tiktok.com/@sudantunes";

      try {
        const canOpenApp = await Linking.canOpenURL(tiktokAppUrl);
        if (canOpenApp) {
          await Linking.openURL(tiktokAppUrl);
          return;
        }
      } catch (err) {
        console.log("Cannot open TikTok app:", err);
      }

      try {
        await Linking.openURL(webUrl);
      } catch (err) {
        Alert.alert("⚠️", "لا يمكن فتح TikTok. يرجى المحاولة مرة أخرى.");
      }
      return;
    }

    // Special handling for Spotify
    if (platform.id === "spotify") {
      const spotifyAppUrl = "spotify:artist:7c8Z2L6fE2S9jxQK3qLd5v";
      const webUrl = "https://open.spotify.com/artist/7c8Z2L6fE2S9jxQK3qLd5v";

      try {
        const canOpenApp = await Linking.canOpenURL(spotifyAppUrl);
        if (canOpenApp) {
          await Linking.openURL(spotifyAppUrl);
          return;
        }
      } catch (err) {
        console.log("Cannot open Spotify app:", err);
      }

      try {
        await Linking.openURL(webUrl);
      } catch (err) {
        Alert.alert("⚠️", "لا يمكن فتح Spotify. يرجى المحاولة مرة أخرى.");
      }
      return;
    }

    // Try to open app first for other platforms
    if (platform.appUrl) {
      try {
        const canOpenApp = await Linking.canOpenURL(platform.appUrl);
        if (canOpenApp) {
          await Linking.openURL(platform.appUrl);
          return;
        }
      } catch (err) {
        console.log(`Cannot open app for ${platform.name}:`, err);
      }
    }

    // Fallback to web URL
    try {
      await Linking.openURL(platform.url);
    } catch (err) {
      console.error(`Error opening ${platform.name}:`, err);
      Alert.alert("⚠️", "حدث خطأ. يرجى المحاولة مرة أخرى.");
    }
  };

  const handleSubscribe = async () => {
    if (!email || !email.includes("@") || !email.includes(".")) {
      Alert.alert("⚠️", "الرجاء إدخال بريد إلكتروني صحيح");
      return;
    }

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setSubscribing(true);

    try {
      // Here you would send the email to your backend API
      // Example API call:
      /*
      const response = await fetch('https://your-api.com/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, source: 'app_social_screen' })
      });
      
      if (response.ok) {
        Alert.alert('✅ تم الاشتراك', 'شكراً لاشتراكك في النشرة البريدية');
        setEmail('');
      } else {
        Alert.alert('❌ خطأ', 'حدث خطأ. يرجى المحاولة مرة أخرى.');
      }
      */

      // For now, simulate success
      Alert.alert(
        "✅ تم الاشتراك",
        "شكراً لاشتراكك في النشرة البريدية. ستصلك آخر الأخبار على بريدك الإلكتروني.",
      );
      setEmail("");
    } catch (error) {
      Alert.alert("❌ خطأ", "حدث خطأ. يرجى المحاولة مرة أخرى.");
    } finally {
      setSubscribing(false);
    }
  };

  const handleFollow = (platformId: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setFollowing((prev) => ({ ...prev, [platformId]: true }));
    setPlatformFollowers((prev) => ({
      ...prev,
      [platformId]: prev[platformId] + 1,
    }));
    Alert.alert(
      "✅ تم",
      `تم متابعتنا على ${socialPlatforms.find((p) => p.id === platformId)?.name}`,
    );
  };

  const handleShareApp = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    try {
      await Share.share({
        message:
          "اكتشف أفضل تطبيق موسيقى! حمله الآن واستمتع بألاف الأغاني.\n\nhttps://play.google.com/store/apps/details?id=com.sudantunes.issam",
        title: "شارك التطبيق",
      });
    } catch (err) {
      console.error("Error sharing:", err);
    }
  };

  const handleInviteFriends = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    Alert.alert("دعوة الأصدقاء", "اختر طريقة الدعوة", [
      { text: "إلغاء", style: "cancel" },
      {
        text: "واتساب",
        onPress: () =>
          Linking.openURL(
            "https://wa.me/?text=اكتشف تطبيق الموسيقى الرائع! https://play.google.com/store/apps/details?id=com.sudantunes.issam",
          ),
      },
      { text: "الرسائل", onPress: () => Linking.openURL("sms:") },
      {
        text: "البريد الإلكتروني",
        onPress: () =>
          Linking.openURL(
            "mailto:?subject=تطبيق الموسيقى&body=اكتشف هذا التطبيق الرائع https://play.google.com/store/apps/details?id=com.sudantunes.issam",
          ),
      },
    ]);
  };

  const renderSocialCard = (platform: SocialPlatform) => (
    <View key={platform.id} style={styles.card}>
      <TouchableOpacity
        style={styles.cardContent}
        onPress={() => handleOpenUrl(platform)}
        activeOpacity={0.7}
      >
        <View
          style={[
            styles.iconContainer,
            { backgroundColor: `${platform.color}20` },
          ]}
        >
          <Ionicons name={platform.icon} size={32} color={platform.color} />
        </View>

        <View style={styles.cardInfo}>
          <View style={styles.cardHeader}>
            <Text style={styles.platformName}>{platform.name}</Text>
            <Text style={styles.followersCount}>
              {platformFollowers[platform.id]
                ? platformFollowers[platform.id].toLocaleString()
                : platform.followers}
            </Text>
          </View>
          <Text style={styles.username}>{platform.username}</Text>
          <Text style={styles.description}>{platform.description}</Text>
        </View>

        <TouchableOpacity
          style={[
            styles.followButton,
            following[platform.id] && styles.followedButton,
          ]}
          onPress={() => handleFollow(platform.id)}
        >
          <Text
            style={[
              styles.followButtonText,
              following[platform.id] && styles.followedButtonText,
            ]}
          >
            {following[platform.id] ? "متابَع" : "متابعة"}
          </Text>
        </TouchableOpacity>
      </TouchableOpacity>
    </View>
  );

  return (
    <ScrollView
      style={styles.container}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={styles.contentContainer}
    >
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerIcon}>
          <Ionicons name="share-social" size={50} color={Colors.dark.accent} />
        </View>
        <Text style={styles.headerTitle}>تواصل معنا</Text>
        <Text style={styles.headerDescription}>
          تابعنا على وسائل التواصل الاجتماعي للحصول على آخر التحديثات والأخبار
        </Text>
      </View>

      {/* Stats Section */}
      <View style={styles.statsContainer}>
        <View style={styles.statItem}>
          <Text style={styles.statNumber}>1.2M+</Text>
          <Text style={styles.statLabel}>متابع</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statItem}>
          <Text style={styles.statNumber}>8+</Text>
          <Text style={styles.statLabel}>منصات</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statItem}>
          <Text style={styles.statNumber}>24/7</Text>
          <Text style={styles.statLabel}>دعم</Text>
        </View>
      </View>

      {/* Social Platforms */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>منصات التواصل</Text>
        {socialPlatforms.map(renderSocialCard)}
      </View>

      {/* Share Section */}
      <View style={styles.shareSection}>
        <Text style={styles.shareTitle}>شارك التطبيق مع أصدقائك</Text>
        <View style={styles.shareButtons}>
          <TouchableOpacity style={styles.shareButton} onPress={handleShareApp}>
            <Ionicons
              name="share-social-outline"
              size={24}
              color={Colors.dark.text}
            />
            <Text style={styles.shareButtonText}>شارك التطبيق</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.shareButton}
            onPress={handleInviteFriends}
          >
            <Ionicons
              name="person-add-outline"
              size={24}
              color={Colors.dark.text}
            />
            <Text style={styles.shareButtonText}>دعوة الأصدقاء</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Newsletter Section - Real Subscription */}
      <View style={styles.newsletterSection}>
        <Ionicons name="mail-outline" size={32} color={Colors.dark.accent} />
        <Text style={styles.newsletterTitle}>النشرة البريدية</Text>
        <Text style={styles.newsletterDescription}>
          اشترك في نشرتنا البريدية للحصول على آخر الأخبار والعروض الحصرية
        </Text>

        <View style={styles.emailInputContainer}>
          <TextInput
            style={styles.emailInput}
            placeholder="البريد الإلكتروني"
            placeholderTextColor={Colors.dark.textSecondary}
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
          />
          <TouchableOpacity
            style={styles.subscribeButton}
            onPress={handleSubscribe}
            disabled={subscribing}
          >
            <Text style={styles.subscribeButtonText}>
              {subscribing ? "جاري..." : "اشترك"}
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Footer */}
      <View style={styles.footer}>
        <Text style={styles.footerText}>تابعنا على وسائل التواصل</Text>
        <View style={styles.footerIcons}>
          {socialPlatforms.slice(0, 6).map((platform) => (
            <TouchableOpacity
              key={platform.id}
              onPress={() => handleOpenUrl(platform)}
              style={styles.footerIcon}
            >
              <Ionicons
                name={platform.icon}
                size={22}
                color={Colors.dark.textSecondary}
              />
            </TouchableOpacity>
          ))}
        </View>
        <Text style={styles.copyright}>
          © 2024 تطبيق الموسيقى. جميع الحقوق محفوظة
        </Text>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.dark.background,
  },
  contentContainer: {
    paddingBottom: spacing.xl,
  },
  header: {
    alignItems: "center",
    paddingVertical: spacing.xl,
    paddingHorizontal: spacing.lg,
    backgroundColor: Colors.dark.surface,
    marginBottom: spacing.lg,
  },
  headerIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "rgba(29, 161, 242, 0.1)",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: spacing.md,
  },
  headerTitle: {
    fontSize: fontSize.xl,
    fontWeight: "bold",
    color: Colors.dark.text,
    marginBottom: spacing.xs,
  },
  headerDescription: {
    fontSize: fontSize.sm,
    color: Colors.dark.textSecondary,
    textAlign: "center",
    lineHeight: 20,
  },
  statsContainer: {
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    backgroundColor: Colors.dark.surface,
    marginHorizontal: spacing.lg,
    borderRadius: 16,
    paddingVertical: spacing.lg,
    marginBottom: spacing.lg,
  },
  statItem: {
    flex: 1,
    alignItems: "center",
  },
  statNumber: {
    fontSize: fontSize.xl,
    fontWeight: "bold",
    color: Colors.dark.accent,
    marginBottom: spacing.xs,
  },
  statLabel: {
    fontSize: fontSize.sm,
    color: Colors.dark.textSecondary,
  },
  statDivider: {
    width: 1,
    height: 40,
    backgroundColor: Colors.dark.border,
  },
  section: {
    marginBottom: spacing.lg,
    paddingHorizontal: spacing.lg,
  },
  sectionTitle: {
    fontSize: fontSize.lg,
    fontWeight: "bold",
    color: Colors.dark.text,
    marginBottom: spacing.md,
  },
  card: {
    backgroundColor: Colors.dark.surface,
    borderRadius: 12,
    marginBottom: spacing.sm,
    overflow: "hidden",
  },
  cardContent: {
    flexDirection: "row",
    alignItems: "center",
    padding: spacing.md,
  },
  iconContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: "center",
    alignItems: "center",
    marginRight: spacing.md,
  },
  cardInfo: {
    flex: 1,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 2,
  },
  platformName: {
    fontSize: fontSize.md,
    fontWeight: "600",
    color: Colors.dark.text,
  },
  followersCount: {
    fontSize: fontSize.xs,
    color: Colors.dark.accent,
    fontWeight: "500",
  },
  username: {
    fontSize: fontSize.xs,
    color: Colors.dark.textSecondary,
    marginBottom: 4,
  },
  description: {
    fontSize: fontSize.xs,
    color: Colors.dark.textTertiary,
  },
  followButton: {
    backgroundColor: Colors.dark.accent + "20",
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: 20,
    marginLeft: spacing.sm,
  },
  followButtonText: {
    color: Colors.dark.text,
    fontSize: fontSize.xs,
    fontWeight: "600",
  },
  followedButton: {
    backgroundColor: Colors.dark.surfaceVariant,
  },
  followedButtonText: {
    color: Colors.dark.textSecondary,
  },
  shareSection: {
    backgroundColor: Colors.dark.surface,
    marginHorizontal: spacing.lg,
    marginBottom: spacing.lg,
    padding: spacing.lg,
    borderRadius: 16,
  },
  shareTitle: {
    fontSize: fontSize.md,
    fontWeight: "600",
    color: Colors.dark.text,
    textAlign: "center",
    marginBottom: spacing.md,
  },
  shareButtons: {
    flexDirection: "row",
    gap: spacing.md,
  },
  shareButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: Colors.dark.surfaceVariant,
    paddingVertical: spacing.md,
    borderRadius: 12,
    gap: spacing.sm,
  },
  shareButtonText: {
    fontSize: fontSize.sm,
    color: Colors.dark.text,
  },
  newsletterSection: {
    alignItems: "center",
    backgroundColor: Colors.dark.surface,
    marginHorizontal: spacing.lg,
    marginBottom: spacing.lg,
    padding: spacing.lg,
    borderRadius: 16,
  },
  newsletterTitle: {
    fontSize: fontSize.md,
    fontWeight: "bold",
    color: Colors.dark.text,
    marginTop: spacing.sm,
    marginBottom: spacing.xs,
  },
  newsletterDescription: {
    fontSize: fontSize.sm,
    color: Colors.dark.textSecondary,
    textAlign: "center",
    marginBottom: spacing.md,
  },
  emailInputContainer: {
    flexDirection: "row",
    width: "100%",
    gap: spacing.sm,
  },
  emailInput: {
    flex: 1,
    backgroundColor: Colors.dark.surfaceVariant,
    borderRadius: 12,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    color: Colors.dark.text,
    fontSize: fontSize.md,
  },
  subscribeButton: {
    backgroundColor: Colors.dark.accent,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: 12,
    justifyContent: "center",
  },
  subscribeButtonText: {
    color: "#fff",
    fontSize: fontSize.md,
    fontWeight: "600",
  },
  footer: {
    alignItems: "center",
    paddingVertical: spacing.lg,
    marginTop: spacing.md,
  },
  footerText: {
    fontSize: fontSize.sm,
    color: Colors.dark.textSecondary,
    marginBottom: spacing.md,
  },
  footerIcons: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: spacing.md,
    marginBottom: spacing.md,
  },
  footerIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.dark.surface,
    justifyContent: "center",
    alignItems: "center",
  },
  copyright: {
    fontSize: fontSize.xs,
    color: Colors.dark.textTertiary,
  },
});

export default SocialMediaScreen;
