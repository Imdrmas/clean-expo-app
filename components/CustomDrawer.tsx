import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router, usePathname } from "expo-router";
import React, { useState } from "react";
import {
  Alert,
  I18nManager,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import Colors from "../constants/Colors";
import { useAudio } from "../context/AudioContext";
import { useAuth } from "../context/AuthContext";
import { useDrawer } from "../context/DrawerContext";

interface DrawerItem {
  id: string;
  title: string;
  icon: keyof typeof Ionicons.glyphMap;
  route: string;
  badge?: number;
}

const CustomDrawer = () => {
  const pathname = usePathname();
  const { user, signOut, isLoggedIn } = useAuth();
  const { closeDrawer } = useDrawer();
  const { currentSong, isPlaying } = useAudio();

  const [activeItem, setActiveItem] = useState(pathname);

  const handleNavigation = (route: string, itemId: string) => {
    setActiveItem(route);
    closeDrawer();
    setTimeout(() => {
      router.push(route as any);
    }, 300);
  };

  const handleLogout = () => {
    Alert.alert("تسجيل الخروج", "هل أنت متأكد من رغبتك في تسجيل الخروج؟", [
      { text: "إلغاء", style: "cancel" },
      {
        text: "تسجيل خروج",
        style: "destructive",
        onPress: async () => {
          await signOut();
          closeDrawer();
          router.push("/login");
        },
      },
    ]);
  };

  const handleLogin = () => {
    closeDrawer();
    setTimeout(() => {
      router.push("/login");
    }, 300);
  };

  // Main menu items
  const mainItems: DrawerItem[] = [
    { id: "home", title: "الرئيسية", icon: "home-outline", route: "/" },
    { id: "search", title: "بحث", icon: "search-outline", route: "/search" },
    {
      id: "favorites",
      title: "المفضلة",
      icon: "heart-outline",
      route: "/favorites",
    },
    {
      id: "playlists",
      title: "قوائم التشغيل",
      icon: "list-outline",
      route: "/playlists",
    },
    {
      id: "recent",
      title: "المشغولة مؤخراً",
      icon: "time-outline",
      route: "/recent-tracks",
    },
  ];

  // Library items
  const libraryItems: DrawerItem[] = [
    {
      id: "albums",
      title: "الألبومات",
      icon: "albums-outline",
      route: "/all-albums",
    },
    {
      id: "new-songs",
      title: "أغاني جديدة",
      icon: "musical-notes-outline",
      route: "/all-new-songs",
    },
    {
      id: "rap-sudan",
      title: "راب السودان",
      icon: "mic-outline",
      route: "/rap-songs",
    },
    {
      id: "archive",
      title: "الأرشيف",
      icon: "archive-outline",
      route: "/all-archives",
    },
  ];

  // Settings items
  const settingsItems: DrawerItem[] = [
    {
      id: "settings",
      title: "الإعدادات",
      icon: "settings-outline",
      route: "/settings",
    },
    {
      id: "help",
      title: "المساعدة",
      icon: "help-circle-outline",
      route: "/help",
    },
    {
      id: "about",
      title: "عن التطبيق",
      icon: "information-circle-outline",
      route: "/about",
    },
  ];

  const renderDrawerItem = (item: DrawerItem) => {
    const isActive = activeItem === item.route;

    return (
      <TouchableOpacity
        key={item.id}
        style={[styles.drawerItem, isActive && styles.drawerItemActive]}
        onPress={() => handleNavigation(item.route, item.id)}
        activeOpacity={0.7}
      >
        <View
          style={[styles.iconContainer, isActive && styles.iconContainerActive]}
        >
          <Ionicons
            name={item.icon}
            size={22}
            color={isActive ? Colors.dark.accent : Colors.dark.text}
          />
        </View>
        <Text
          style={[
            styles.drawerItemText,
            isActive && styles.drawerItemTextActive,
          ]}
        >
          {item.title}
        </Text>
        {item.badge && item.badge > 0 && (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{item.badge}</Text>
          </View>
        )}
      </TouchableOpacity>
    );
  };

  const renderSection = (title: string, items: DrawerItem[]) => (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {items.map(renderDrawerItem)}
    </View>
  );

  // Get user info
  const userName = user?.displayName || user?.email?.split("@")[0] || "ضيف";
  const userEmail = user?.email || "guest@example.com";
  const userAvatar = user?.photoURL || null;

  return (
    <View style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Header with Gradient */}
        <LinearGradient
          colors={[Colors.dark.accent, Colors.dark.background]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.header}
        >
          <TouchableOpacity style={styles.closeButton} onPress={closeDrawer}>
            <Ionicons name="close" size={24} color={Colors.dark.text} />
          </TouchableOpacity>

          {/* Now Playing Indicator */}
          {currentSong && (
            <TouchableOpacity
              style={styles.nowPlaying}
              onPress={() => {
                closeDrawer();
                router.push("/player");
              }}
            >
              <View style={styles.nowPlayingImageContainer}>
                <Image
                  source={{
                    uri:
                      currentSong.artwork ||
                      "https://i.postimg.cc/QxWMzf4j/icon.png",
                  }}
                  style={styles.nowPlayingImage}
                />
                {isPlaying && (
                  <View style={styles.nowPlayingOverlay}>
                    <Ionicons
                      name="play-circle"
                      size={20}
                      color={Colors.dark.accent}
                    />
                  </View>
                )}
              </View>
              <View style={styles.nowPlayingInfo}>
                <Text style={styles.nowPlayingTitle} numberOfLines={1}>
                  {currentSong.title}
                </Text>
                <Text style={styles.nowPlayingArtist} numberOfLines={1}>
                  {currentSong.artist}
                </Text>
              </View>
            </TouchableOpacity>
          )}

          {/* User Info */}
          {isLoggedIn ? (
            <TouchableOpacity
              style={styles.userInfo}
              onPress={() => {
                closeDrawer();
                router.push("/profile");
              }}
            >
              <View style={styles.avatarContainer}>
                {userAvatar ? (
                  <Image source={{ uri: userAvatar }} style={styles.avatar} />
                ) : (
                  <View style={styles.avatarPlaceholder}>
                    <Ionicons
                      name="person"
                      size={28}
                      color={Colors.dark.text}
                    />
                  </View>
                )}
              </View>
              <View style={styles.userTextContainer}>
                <Text style={styles.userName}>{userName}</Text>
                <Text style={styles.userEmail}>{userEmail}</Text>
              </View>
            </TouchableOpacity>
          ) : (
            <View style={styles.guestContainer}>
              <View style={styles.guestIconContainer}>
                <Ionicons
                  name="person-outline"
                  size={32}
                  color={Colors.dark.accent}
                />
              </View>
              <Text style={styles.guestTitle}>مرحباً، ضيف!</Text>
              <TouchableOpacity
                style={styles.loginButton}
                onPress={handleLogin}
              >
                <Ionicons name="log-in-outline" size={18} color="#fff" />
                <Text style={styles.loginButtonText}>تسجيل الدخول</Text>
              </TouchableOpacity>
            </View>
          )}
        </LinearGradient>

        {/* Drawer Items */}
        {renderSection("الرئيسية", mainItems)}
        {renderSection("المكتبة", libraryItems)}
        {renderSection("الإعدادات", settingsItems)}

        {/* Divider */}
        <View style={styles.divider} />

        {/* Logout Button */}
        {isLoggedIn && (
          <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
            <View style={styles.iconContainer}>
              <Ionicons
                name="log-out-outline"
                size={22}
                color={Colors.dark.error}
              />
            </View>
            <Text style={[styles.drawerItemText, { color: Colors.dark.error }]}>
              تسجيل الخروج
            </Text>
          </TouchableOpacity>
        )}

        {/* Version Info */}
        <View style={styles.footer}>
          <Text style={styles.versionText}>الإصدار 1.0.0</Text>
          <Text style={styles.copyrightText}>© 2026 تطبيق نغم السودان</Text>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.dark.background,
     paddingBottom: 20,
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 20,
  },
  header: {
    paddingTop: 20,
    paddingBottom: 24,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    marginBottom: 8,
  },
  closeButton: {
    position: "absolute",
    top: 25,
    right: 16,
    zIndex: 10,
    padding: 8,
  },
  nowPlaying: {
    flexDirection: I18nManager.isRTL ? "row-reverse" : "row",
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.1)",
    marginHorizontal: 16,
    marginTop: 16,
    marginBottom: 24,
    padding: 12,
    borderRadius: 12,
    gap: 12,
  },
  nowPlayingImageContainer: {
    position: "relative",
    width: 50,
    height: 50,
    borderRadius: 8,
    overflow: "hidden",
  },
  nowPlayingImage: {
    width: "100%",
    height: "100%",
  },
  nowPlayingOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  nowPlayingInfo: {
    flex: 1,
  },
  nowPlayingTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: Colors.dark.text,
    marginBottom: 2,
  },
  nowPlayingArtist: {
    fontSize: 12,
    color: Colors.dark.textSecondary,
  },
  userInfo: {
    flexDirection: I18nManager.isRTL ? "row-reverse" : "row",
    alignItems: "center",
    marginHorizontal: 16,
    padding: 12,
    borderRadius: 12,
    backgroundColor: "rgba(255,255,255,0.05)",
    gap: 12,
  },
  avatarContainer: {
    position: "relative",
  },
  avatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
  },
  avatarPlaceholder: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: Colors.dark.surfaceVariant,
    justifyContent: "center",
    alignItems: "center",
  },
  userTextContainer: {
    flex: 1,
  },
  userName: {
    fontSize: 16,
    fontWeight: "bold",
    color: Colors.dark.text,
    marginBottom: 2,
  },
  userEmail: {
    fontSize: 12,
    color: Colors.dark.textSecondary,
  },
  guestContainer: {
    alignItems: "center",
    marginHorizontal: 16,
    paddingVertical: 20,
    backgroundColor: "rgba(255,255,255,0.05)",
    borderRadius: 16,
  },
  guestIconContainer: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: "rgba(255,255,255,0.1)",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
  },
  guestTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: Colors.dark.text,
    marginBottom: 12,
  },
  loginButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.dark.accent,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 25,
    gap: 8,
  },
  loginButtonText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "600",
  },
  section: {
    marginBottom: 8,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: "600",
    color: Colors.dark.textSecondary,
    paddingHorizontal: 20,
    paddingVertical: 12,
    marginTop: 8,
  },
  drawerItem: {
    flexDirection: I18nManager.isRTL ? "row-reverse" : "row",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 12,
    marginHorizontal: 12,
    borderRadius: 12,
    gap: 12,
  },
  drawerItemActive: {
    backgroundColor: Colors.dark.accent + "20",
  },
  iconContainer: {
    width: 32,
    height: 32,
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
  },
  iconContainerActive: {
    backgroundColor: Colors.dark.accent + "30",
  },
  drawerItemText: {
    flex: 1,
    fontSize: 15,
    fontWeight: "500",
    color: Colors.dark.text,
  },
  drawerItemTextActive: {
    color: Colors.dark.accent,
  },
  badge: {
    backgroundColor: Colors.dark.accent,
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 2,
    minWidth: 20,
    alignItems: "center",
  },
  badgeText: {
    fontSize: 11,
    color: "#fff",
    fontWeight: "bold",
  },
  divider: {
    height: 1,
    backgroundColor: Colors.dark.border,
    marginHorizontal: 20,
    marginVertical: 16,
  },
  logoutButton: {
    flexDirection: I18nManager.isRTL ? "row-reverse" : "row",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 12,
    marginHorizontal: 12,
    borderRadius: 12,
    gap: 12,
  },
  footer: {
    alignItems: "center",
    paddingVertical: 20,
    marginTop: 16,
  },
  versionText: {
    fontSize: 12,
    color: Colors.dark.textTertiary,
    marginBottom: 4,
  },
  copyrightText: {
    fontSize: 10,
    color: Colors.dark.textTertiary,
  },
});

export default CustomDrawer;
