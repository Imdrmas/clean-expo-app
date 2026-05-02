import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import React from "react";
import {
  Linking,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import Colors from "../constants/Colors";
import { fontSize, spacing } from "../utils/responsive";

const AboutScreen = () => {
  const appVersion = "1.0.0";
  const buildNumber = "2026.01";
  const appName = "تطبيق غم السودان 🎧";

  const developers = [
    {
      name: "فريق التطوير",
      role: "تطوير التطبيق",
      icon: "code-slash",
    },
    {
      name: "فريق التصميم",
      role: "تصميم واجهة المستخدم",
      icon: "color-palette",
    },
    {
      name: "فريق المحتوى",
      role: "إدارة المحتوى",
      icon: "musical-notes",
    },
  ];

  const features = [
    {
      title: "مكتبة الأغاني السودانية",
      description:
        "استمتع بمجموعة مميزة من أشهر الأغاني السودانية في مكان واحد",
      icon: "library",
    },
    {
      title: "تشغيل سريع وسلس",
      description: "استمع للأغاني بدون تقطيع وبأفضل أداء",
      icon: "play",
    },
    {
      title: "كلمات الأغاني",
      description: "اقرأ كلمات الأغاني أثناء الاستماع",
      icon: "document-text",
    },
    {
      title: "البحث الذكي",
      description: "ابحث عن أي أغنية أو فنان بسهولة",
      icon: "search",
    },
    {
      title: "المفضلة",
      description: "احفظ أغانيك المفضلة للوصول السريع",
      icon: "heart",
    },
    {
      title: "تصميم عصري",
      description: "واجهة جميلة وسهلة الاستخدام",
      icon: "color-palette",
    },
  ];

  const socialLinks = [
    {
      name: "Facebook",
      icon: "logo-facebook",
      url: "https://www.facebook.com/profile.php?id=61567996616670",
      color: "#1877F2",
    },
    {
      name: "Instagram",
      icon: "logo-instagram",
      url: "https://www.instagram.com/sudantunes5",
      color: "#E4405F",
    },
    {
      name: "Twitter",
      icon: "logo-twitter",
      url: "https://x.com/SudanTunes",
      color: "#1DA1F2",
    },
    {
      name: "Website",
      icon: "globe-outline",
      url: "https://play.google.com/store/apps/details?id=com.sudantunes.issam",
      color: Colors.dark.accent,
    },
    {
      name: "Email",
      icon: "mail-outline",
      url: "mailto:sudantunes5g@gmail.com",
      color: "#EA4335",
    },
  ];

  const handleLinkPress = async (url: string) => {
    try {
      const canOpen = await Linking.canOpenURL(url);
      if (canOpen) {
        await Linking.openURL(url);
      } else {
        console.log("Cannot open URL:", url);
      }
    } catch (err) {
      console.error("Error opening URL:", err);
    }
  };

  const handleRateApp = () => {
    // Replace with your app store link
    const appStoreLink = "https://apps.apple.com/app/id123456789";
    const playStoreLink =
      "https://play.google.com/store/apps/details?id=com.sudantunes.issam";
    handleLinkPress(playStoreLink);
  };

  const handleShareApp = () => {
    // Implement share functionality
    console.log("Share app");
  };

  const handleSendFeedback = () => {
    Linking.openURL(
      "mailto:sudantunes5g@gmail.com?subject=تطبيق%20الموسيقى%20-%20ملاحظات",
    );
  };

  return (
    <ScrollView
      style={styles.container}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={styles.contentContainer}
    >
      {/* App Logo and Name */}
      <LinearGradient
        colors={[Colors.dark.accent, Colors.dark.background]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.header}
      >
        <View style={styles.logoContainer}>
          <View style={styles.logo}>
            <Ionicons name="musical-notes" size={60} color="#fff" />
          </View>
        </View>
        <Text style={styles.appName}>{appName}</Text>
        <Text style={styles.versionText}>
          الإصدار {appVersion} ({buildNumber})
        </Text>
        <Text style={styles.description}>
          هو تطبيقك الأول للاستمتاع بالموسيقى السودانية بكل سهولة وفي أي وقت.
          يضم التطبيق مكتبة كبيرة من الأغاني لفنانين كبار مثل محمد وردي و محمود
          عبد العزيز، بالإضافة إلى أحدث الأغاني التراثية والحديثة.
        </Text>
      </LinearGradient>

      {/* Stats Section */}
      <View style={styles.statsContainer}>
        <View style={styles.statItem}>
          <Text style={styles.statNumber}>10000+</Text>
          <Text style={styles.statLabel}>أغنية</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statItem}>
          <Text style={styles.statNumber}>500+</Text>
          <Text style={styles.statLabel}>فنان</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statItem}>
          <Text style={styles.statNumber}>600+</Text>
          <Text style={styles.statLabel}>ألبوم</Text>
        </View>
      </View>

      {/* Features Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>المميزات</Text>
        <View style={styles.featuresGrid}>
          {features.map((feature, index) => (
            <View key={index} style={styles.featureCard}>
              <View style={styles.featureIcon}>
                <Ionicons
                  name={feature.icon as any}
                  size={28}
                  color={Colors.dark.accent}
                />
              </View>
              <Text style={styles.featureTitle}>{feature.title}</Text>
              <Text style={styles.featureDescription}>
                {feature.description}
              </Text>
            </View>
          ))}
        </View>
      </View>

      {/* Developers Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>فريق العمل</Text>
        {developers.map((dev, index) => (
          <View key={index} style={styles.devCard}>
            <View style={styles.devIcon}>
              <Ionicons
                name={dev.icon as any}
                size={24}
                color={Colors.dark.accent}
              />
            </View>
            <View style={styles.devInfo}>
              <Text style={styles.devName}>{dev.name}</Text>
              <Text style={styles.devRole}>{dev.role}</Text>
            </View>
          </View>
        ))}
      </View>

      {/* Technologies Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>التقنيات المستخدمة</Text>
        <View style={styles.techContainer}>
          {["React Native", "Expo", "Firebase", "TypeScript"].map(
            (tech, index) => (
              <View key={index} style={styles.techBadge}>
                <Text style={styles.techText}>{tech}</Text>
              </View>
            ),
          )}
        </View>
      </View>

      {/* Social Links */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>تابعنا</Text>
        <View style={styles.socialContainer}>
          {socialLinks.map((social, index) => (
            <TouchableOpacity
              key={index}
              style={styles.socialButton}
              onPress={() => {
                if (social.name === "Email") {
                  Linking.openURL(social.url);
                } else {
                  handleLinkPress(social.url);
                }
              }}
            >
              <Ionicons
                name={social.icon as any}
                size={24}
                color={social.color}
              />
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Action Buttons */}
      <View style={styles.actionButtons}>
        <TouchableOpacity style={styles.actionButton} onPress={handleRateApp}>
          <Ionicons name="star-outline" size={20} color={Colors.dark.text} />
          <Text style={styles.actionButtonText}>قيم التطبيق</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.actionButton} onPress={handleShareApp}>
          <Ionicons
            name="share-social-outline"
            size={20}
            color={Colors.dark.text}
          />
          <Text style={styles.actionButtonText}>شارك التطبيق</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.actionButton}
          onPress={handleSendFeedback}
        >
          <Ionicons
            name="chatbubble-outline"
            size={20}
            color={Colors.dark.text}
          />
          <Text style={styles.actionButtonText}>أرسل ملاحظات</Text>
        </TouchableOpacity>
      </View>

      {/* Footer */}
      <View style={styles.footer}>
        <Text style={styles.copyrightText}>
          © 2024 {appName}. جميع الحقوق محفوظة
        </Text>
        <Text style={styles.licenseText}>
          هذا التطبيق يستخدم لأغراض تعليمية فقط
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
    paddingTop: spacing.xl,
    paddingBottom: spacing.xl,
    paddingHorizontal: spacing.lg,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  logoContainer: {
    marginBottom: spacing.md,
  },
  logo: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: "rgba(255,255,255,0.2)",
    justifyContent: "center",
    alignItems: "center",
  },
  appName: {
    fontSize: fontSize.xl,
    fontWeight: "bold",
    color: Colors.dark.text,
    marginBottom: spacing.xs,
  },
  versionText: {
    fontSize: fontSize.sm,
    color: Colors.dark.textSecondary,
    marginBottom: spacing.md,
  },
  description: {
    fontSize: fontSize.md,
    color: Colors.dark.text,
    textAlign: "center",
    lineHeight: 22,
  },
  statsContainer: {
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    backgroundColor: Colors.dark.surface,
    marginHorizontal: spacing.lg,
    marginTop: spacing.lg,
    borderRadius: 16,
    paddingVertical: spacing.lg,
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
    marginTop: spacing.lg,
    paddingHorizontal: spacing.lg,
  },
  sectionTitle: {
    fontSize: fontSize.lg,
    fontWeight: "bold",
    color: Colors.dark.text,
    marginBottom: spacing.md,
  },
  featuresGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  featureCard: {
    width: "48%",
    backgroundColor: Colors.dark.surface,
    borderRadius: 12,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  featureIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "rgba(29, 161, 242, 0.1)",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: spacing.sm,
  },
  featureTitle: {
    fontSize: fontSize.md,
    fontWeight: "600",
    color: Colors.dark.text,
    marginBottom: spacing.xs,
  },
  featureDescription: {
    fontSize: fontSize.xs,
    color: Colors.dark.textSecondary,
    lineHeight: 16,
  },
  devCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.dark.surface,
    borderRadius: 12,
    padding: spacing.md,
    marginBottom: spacing.sm,
  },
  devIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "rgba(29, 161, 242, 0.1)",
    justifyContent: "center",
    alignItems: "center",
    marginRight: spacing.md,
  },
  devInfo: {
    flex: 1,
  },
  devName: {
    fontSize: fontSize.md,
    fontWeight: "600",
    color: Colors.dark.text,
    marginBottom: 2,
  },
  devRole: {
    fontSize: fontSize.xs,
    color: Colors.dark.textSecondary,
  },
  techContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
  },
  techBadge: {
    backgroundColor: Colors.dark.surface,
    borderRadius: 8,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  techText: {
    fontSize: fontSize.sm,
    color: Colors.dark.text,
  },
  socialContainer: {
    flexDirection: "row",
    justifyContent: "center",
    gap: spacing.md,
  },
  socialButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: Colors.dark.surface,
    justifyContent: "center",
    alignItems: "center",
  },
  actionButtons: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: spacing.lg,
    marginTop: spacing.lg,
    gap: spacing.md,
  },
  actionButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: Colors.dark.surface,
    borderRadius: 12,
    paddingVertical: spacing.md,
    gap: spacing.sm,
  },
  actionButtonText: {
    fontSize: fontSize.sm,
    color: Colors.dark.text,
    fontWeight: "500",
  },
  footer: {
    alignItems: "center",
    marginTop: spacing.xl,
    paddingVertical: spacing.lg,
  },
  copyrightText: {
    fontSize: fontSize.xs,
    color: Colors.dark.textSecondary,
    marginBottom: spacing.xs,
  },
  licenseText: {
    fontSize: fontSize.xs,
    color: Colors.dark.textTertiary,
  },
});

export default AboutScreen;
