import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { deleteUser, getAuth } from "firebase/auth";
import React, { useState } from "react";
import {
  Alert,
  Image,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import Colors from "../constants/Colors";
import { useAuth } from "../context/AuthContext";
import { fontSize, spacing } from "../utils/responsive";

interface SettingsSection {
  id: string;
  title: string;
  items: SettingsItem[];
}

interface SettingsItem {
  id: string;
  title: string;
  icon: keyof typeof Ionicons.glyphMap;
  type: "link" | "toggle" | "button";
  value?: boolean;
  onPress?: () => void;
  badge?: string;
  danger?: boolean;
}

const SettingsScreen = () => {
  const router = useRouter();
  const { user, signOut, isLoggedIn } = useAuth();

  // Settings states
  const [notifications, setNotifications] = useState(true);
  const [darkMode, setDarkMode] = useState(true);
  const [autoPlay, setAutoPlay] = useState(false);
  const [downloadOnlyWifi, setDownloadOnlyWifi] = useState(true);
  const [highQuality, setHighQuality] = useState(false);
  const [explicitContent, setExplicitContent] = useState(false);

  const handleLogout = async () => {
    Alert.alert("تسجيل الخروج", "هل أنت متأكد من رغبتك في تسجيل الخروج؟", [
      { text: "إلغاء", style: "cancel" },
      {
        text: "تسجيل خروج",
        style: "destructive",
        onPress: async () => {
          await signOut();
          router.push("/login");
        },
      },
    ]);
  };

  const handleClearCache = () => {
    Alert.alert(
      "مسح الذاكرة المؤقتة",
      "سيتم حذف جميع الملفات المؤقتة. هل أنت متأكد؟",
      [
        { text: "إلغاء", style: "cancel" },
        {
          text: "مسح",
          onPress: () => {
            // Implement cache clearing logic
            Alert.alert("تم", "تم مسح الذاكرة المؤقتة بنجاح");
          },
        },
      ],
    );
  };

  const handleDeleteAccount = () => {
    Alert.alert(
      "حذف الحساب",
      "هذا الإجراء لا يمكن التراجع عنه. سيتم حذف جميع بياناتك بشكل دائم. هل أنت متأكد؟",
      [
        { text: "إلغاء", style: "cancel" },
        {
          text: "حذف الحساب",
          style: "destructive",
          onPress: async () => {
            try {
              const auth = getAuth();
              const user = auth.currentUser;
              if (user) {
                await deleteUser(user);
                Alert.alert("تم", "تم حذف الحساب بنجاح");
                await signOut();
                router.push("/login");
              } else {
                Alert.alert("خطأ", "لم يتم العثور على مستخدم حالي.");
              }
            } catch (error: any) {
              let errorMessage = "حدث خطأ أثناء حذف الحساب.";
              if (error.code === "auth/requires-recent-login") {
                errorMessage = "يجب عليك تسجيل الدخول مرة أخرى قبل حذف الحساب.";
              }
              Alert.alert("خطأ", errorMessage);
            }
          },
        },
      ],
    );
  };

  const handleLanguage = () => {
    Alert.alert("اختر اللغة", "Select Language", [
      { text: "العربية", onPress: () => console.log("Arabic selected") },
      { text: "English", onPress: () => console.log("English selected") },
      { text: "إلغاء", style: "cancel" },
    ]);
  };

  const handleAbout = () => {
    router.push("/about");
  };

  const handlePrivacy = () => {
    router.push("/privacy");
  };

  const handleTerms = () => {
    router.push("/terms");
  };

  const handleHelp = () => {
    router.push("/help");
  };

  // Settings sections
  const settingsSections: SettingsSection[] = [
    {
      id: "account",
      title: "الحساب",
      items: [
        {
          id: "profile",
          title: "الملف الشخصي",
          icon: "person-outline",
          type: "link",
          onPress: () => router.push("/profile"),
        },
        {
          id: "language",
          title: "اللغة",
          icon: "language-outline",
          type: "link",
          onPress: handleLanguage,
          badge: "العربية",
        },
      ],
    },
    {
      id: "preferences",
      title: "التفضيلات",
      items: [
        {
          id: "notifications",
          title: "الإشعارات",
          icon: "notifications-outline",
          type: "toggle",
          value: notifications,
          onPress: () => setNotifications(!notifications),
        },
        {
          id: "darkMode",
          title: "الوضع الليلي",
          icon: "moon-outline",
          type: "toggle",
          value: darkMode,
          onPress: () => setDarkMode(!darkMode),
        },
        {
          id: "autoPlay",
          title: "التشغيل التلقائي",
          icon: "play-circle-outline",
          type: "toggle",
          value: autoPlay,
          onPress: () => setAutoPlay(!autoPlay),
        },
      ],
    },
    {
      id: "playback",
      title: "تشغيل الموسيقى",
      items: [
        {
          id: "downloadOnlyWifi",
          title: "التحميل عبر الواي فاي فقط",
          icon: "wifi-outline",
          type: "toggle",
          value: downloadOnlyWifi,
          onPress: () => setDownloadOnlyWifi(!downloadOnlyWifi),
        },
        {
          id: "highQuality",
          title: "جودة عالية",
          icon: "musical-notes-outline",
          type: "toggle",
          value: highQuality,
          onPress: () => setHighQuality(!highQuality),
        },
        {
          id: "explicitContent",
          title: "المحتوى الصريح",
          icon: "warning-outline",
          type: "toggle",
          value: explicitContent,
          onPress: () => setExplicitContent(!explicitContent),
        },
      ],
    },
    {
      id: "storage",
      title: "التخزين",
      items: [
        {
          id: "clearCache",
          title: "مسح الذاكرة المؤقتة",
          icon: "trash-outline",
          type: "button",
          onPress: handleClearCache,
        },
        {
          id: "storageInfo",
          title: "معلومات التخزين",
          icon: "folder-outline",
          type: "link",
          onPress: () => console.log("Storage info"),
          badge: "128 MB مستخدم",
        },
      ],
    },
    {
      id: "support",
      title: "الدعم",
      items: [
        {
          id: "help",
          title: "المساعدة",
          icon: "help-circle-outline",
          type: "link",
          onPress: handleHelp,
        },
        {
          id: "privacy",
          title: "سياسة الخصوصية",
          icon: "shield-outline",
          type: "link",
          onPress: handlePrivacy,
        },
        {
          id: "terms",
          title: "شروط الاستخدام",
          icon: "document-text-outline",
          type: "link",
          onPress: handleTerms,
        },
        {
          id: "about",
          title: "عن التطبيق",
          icon: "information-circle-outline",
          type: "link",
          onPress: handleAbout,
        },
      ],
    },
  ];

  // Add logout section if logged in
  if (isLoggedIn) {
    settingsSections.push({
      id: "accountActions",
      title: "الحساب",
      items: [
        {
          id: "logout",
          title: "تسجيل الخروج",
          icon: "log-out-outline",
          type: "button",
          onPress: handleLogout,
          danger: true,
        },
        {
          id: "deleteAccount",
          title: "حذف الحساب",
          icon: "trash-outline",
          type: "button",
          onPress: handleDeleteAccount,
          danger: true,
        },
      ],
    });
  }

  const renderSettingItem = (item: SettingsItem) => {
    const isDanger = item.danger === true;

    return (
      <TouchableOpacity
        key={item.id}
        style={[styles.settingItem, isDanger && styles.dangerItem]}
        onPress={item.type === "toggle" ? undefined : item.onPress}
        activeOpacity={item.type === "toggle" ? 1 : 0.7}
      >
        <View style={styles.settingLeft}>
          <View style={[styles.iconContainer, isDanger && styles.dangerIcon]}>
            <Ionicons
              name={item.icon}
              size={22}
              color={isDanger ? Colors.dark.error : Colors.dark.accent}
            />
          </View>
          <Text style={[styles.settingTitle, isDanger && styles.dangerText]}>
            {item.title}
          </Text>
        </View>

        <View style={styles.settingRight}>
          {item.type === "toggle" && (
            <Switch
              value={item.value}
              onValueChange={item.onPress}
              trackColor={{
                false: Colors.dark.surfaceVariant,
                true: Colors.dark.accent,
              }}
              thumbColor="#fff"
            />
          )}
          {item.type === "link" && item.badge && (
            <Text style={styles.badgeText}>{item.badge}</Text>
          )}
          {(item.type === "link" || item.type === "button") && !item.badge && (
            <Ionicons
              name="chevron-forward"
              size={20}
              color={Colors.dark.textSecondary}
            />
          )}
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <ScrollView
      style={styles.container}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={styles.contentContainer}
    >
      {/* User Profile Section */}
      {isLoggedIn && user && (
        <TouchableOpacity
          style={styles.profileSection}
          onPress={() => router.push("/profile")}
        >
          <View style={styles.avatarContainer}>
            {user.photoURL ? (
              <Image source={{ uri: user.photoURL }} style={styles.avatar} />
            ) : (
              <View style={styles.avatarPlaceholder}>
                <Ionicons name="person" size={30} color={Colors.dark.text} />
              </View>
            )}
          </View>
          <View style={styles.profileInfo}>
            <Text style={styles.userName}>
              {user.displayName || user.email}
            </Text>
            <Text style={styles.userEmail}>{user.email}</Text>
          </View>
          <Ionicons
            name="chevron-forward"
            size={20}
            color={Colors.dark.textSecondary}
          />
        </TouchableOpacity>
      )}

      {/* Settings Sections */}
      {settingsSections.map((section) => (
        <View key={section.id} style={styles.section}>
          <Text style={styles.sectionTitle}>{section.title}</Text>
          <View style={styles.sectionContent}>
            {section.items.map(renderSettingItem)}
          </View>
        </View>
      ))}

      {/* App Info Footer */}
      <View style={styles.footer}>
        <Text style={styles.versionText}>الإصدار 1.0.0</Text>
        <Text style={styles.copyrightText}>© 2026 تطبيق الموسيقى</Text>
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
  profileSection: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.dark.surface,
    marginHorizontal: spacing.lg,
    marginTop: spacing.lg,
    marginBottom: spacing.md,
    padding: spacing.md,
    borderRadius: 16,
  },
  avatarContainer: {
    marginRight: spacing.md,
  },
  avatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
  },
  avatarPlaceholder: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: Colors.dark.surfaceVariant,
    justifyContent: "center",
    alignItems: "center",
  },
  profileInfo: {
    flex: 1,
  },
  userName: {
    fontSize: fontSize.lg,
    fontWeight: "bold",
    color: Colors.dark.text,
    marginBottom: 2,
  },
  userEmail: {
    fontSize: fontSize.sm,
    color: Colors.dark.textSecondary,
  },
  section: {
    marginBottom: spacing.lg,
  },
  sectionTitle: {
    fontSize: fontSize.sm,
    fontWeight: "600",
    color: Colors.dark.textSecondary,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    marginTop: spacing.sm,
  },
  sectionContent: {
    backgroundColor: Colors.dark.surface,
    marginHorizontal: spacing.lg,
    borderRadius: 12,
    overflow: "hidden",
  },
  settingItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.dark.border,
  },
  settingLeft: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  iconContainer: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: Colors.dark.surfaceVariant,
    justifyContent: "center",
    alignItems: "center",
    marginRight: spacing.md,
  },
  settingTitle: {
    fontSize: fontSize.md,
    color: Colors.dark.text,
    flex: 1,
  },
  settingRight: {
    flexDirection: "row",
    alignItems: "center",
  },
  badgeText: {
    fontSize: fontSize.sm,
    color: Colors.dark.textSecondary,
    marginRight: spacing.sm,
  },
  dangerItem: {
    borderBottomColor: Colors.dark.border,
  },
  dangerIcon: {
    backgroundColor: "rgba(255, 68, 68, 0.1)",
  },
  dangerText: {
    color: Colors.dark.error,
  },
  footer: {
    alignItems: "center",
    paddingVertical: spacing.xl,
    marginTop: spacing.md,
  },
  versionText: {
    fontSize: fontSize.sm,
    color: Colors.dark.textSecondary,
    marginBottom: spacing.xs,
  },
  copyrightText: {
    fontSize: fontSize.xs,
    color: Colors.dark.textTertiary,
  },
});

export default SettingsScreen;
