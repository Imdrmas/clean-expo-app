import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { sendEmailVerification } from "firebase/auth";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { auth } from "../../config/firebase";
import Colors from "../../constants/Colors";
import { fontSize, spacing } from "../../utils/responsive";

export default function ProfileScreen() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Get current user directly from Firebase Auth
    const currentUser = auth.currentUser;

    if (currentUser) {
      setUser({
        uid: currentUser.uid,
        email: currentUser.email,
        displayName: currentUser.displayName,
        photoURL: currentUser.photoURL,
        phoneNumber: currentUser.phoneNumber,
        emailVerified: currentUser.emailVerified,
        createdAt: currentUser.metadata.creationTime,
        lastLoginAt: currentUser.metadata.lastSignInTime,
      });
    }
    setLoading(false);

    // Listen for auth changes
    const unsubscribe = auth.onAuthStateChanged((firebaseUser) => {
      if (firebaseUser) {
        setUser({
          uid: firebaseUser.uid,
          email: firebaseUser.email,
          displayName: firebaseUser.displayName,
          photoURL: firebaseUser.photoURL,
          phoneNumber: firebaseUser.phoneNumber,
          emailVerified: firebaseUser.emailVerified,
          createdAt: firebaseUser.metadata.creationTime,
          lastLoginAt: firebaseUser.metadata.lastSignInTime,
        });
      } else {
        setUser(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const formatDate = (dateString?: string): string => {
    if (!dateString) return "غير معروف";
    const date = new Date(dateString);
    return date.toLocaleDateString("ar-EG");
  };

  const handleSendVerification = async () => {
    try {
      const currentUser = auth.currentUser;
      if (currentUser) {
        console.log("Attempting to send verification to:", currentUser.email);
        await sendEmailVerification(currentUser);
        console.log("sendEmailVerification promise resolved");
        Alert.alert(
          "تم الإرسال",
          `تم إرسال رسالة تأكيد البريد الإلكتروني (${currentUser.email}). يرجى التحقق من بريدك الإلكتروني.\nبعد التحقق، أعد تحميل الصفحة أو سجل الخروج ثم سجل الدخول مرة أخرى لتحديث الحالة.`,
        );
      } else {
        console.log("No currentUser found for verification email");
      }
    } catch (error) {
      console.error("Error sending verification:", error);
      Alert.alert("خطأ", "تعذر إرسال رسالة التأكيد. حاول مرة أخرى.");
    }
  };

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color={Colors.dark.accent} />
        <Text style={styles.loadingText}>جاري التحميل...</Text>
      </View>
    );
  }

  if (!user) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <View style={styles.avatarPlaceholder}>
            <Ionicons name="person" size={50} color={Colors.dark.text} />
          </View>
          <Text style={styles.name}>الرجاء تسجيل الدخول</Text>
          <Text style={styles.email}>للاطلاع على معلومات حسابك</Text>
          <TouchableOpacity
            style={styles.loginButton}
            onPress={() => router.push("/login")}
            activeOpacity={0.8}
          >
            <Ionicons
              name="log-in-outline"
              size={20}
              color="#fff"
              style={{ marginRight: 8 }}
            />
            <Text style={{ color: "#fff", fontWeight: "bold" }}>
              تسجيل الدخول
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{ paddingBottom: 40 }}
    >
      <View style={styles.header}>
        <View style={styles.avatarContainer}>
          {user?.photoURL ? (
            <Image source={{ uri: user.photoURL }} style={styles.avatar} />
          ) : (
            <View style={styles.avatarPlaceholder}>
              <Text style={styles.avatarText}>
                {user?.displayName?.charAt(0) || user?.email?.charAt(0) || "U"}
              </Text>
            </View>
          )}
        </View>
        <Text style={styles.name}>{user?.displayName || "مستخدم"}</Text>
        <Text style={styles.email}>{user?.email}</Text>

        {/* Email Verification Status */}
        <View style={styles.verificationContainer}>
          {user?.emailVerified ? (
            <>
              <Ionicons name="checkmark-circle" size={16} color="#4CAF50" />
              <Text style={styles.verifiedText}>البريد الإلكتروني مؤكد</Text>
            </>
          ) : (
            <>
              <Ionicons name="alert-circle" size={16} color="#FF9800" />
              <Text style={styles.unverifiedText}>
                البريد الإلكتروني غير مؤكد
              </Text>
              <TouchableOpacity onPress={handleSendVerification}>
                <Text style={styles.verifyLink}>إرسال تأكيد</Text>
              </TouchableOpacity>
            </>
          )}
        </View>
      </View>

      {/* Account Info Section */}
      <View style={styles.infoSection}>
        <Text style={styles.sectionTitle}>معلومات الحساب</Text>

        <View style={styles.infoItem}>
          <Ionicons
            name="person-outline"
            size={20}
            color={Colors.dark.accent}
          />
          <View style={styles.infoContent}>
            <Text style={styles.infoLabel}>الاسم</Text>
            <Text style={styles.infoValue}>
              {user?.displayName || "غير محدد"}
            </Text>
          </View>
        </View>

        <View style={styles.infoItem}>
          <Ionicons name="mail-outline" size={20} color={Colors.dark.accent} />
          <View style={styles.infoContent}>
            <Text style={styles.infoLabel}>البريد الإلكتروني</Text>
            <Text style={styles.infoValue}>{user?.email || "غير محدد"}</Text>
          </View>
        </View>

        <View style={styles.infoItem}>
          <Ionicons name="call-outline" size={20} color={Colors.dark.accent} />
          <View style={styles.infoContent}>
            <Text style={styles.infoLabel}>رقم الهاتف</Text>
            <Text style={styles.infoValue}>
              {user?.phoneNumber || "غير محدد"}
            </Text>
          </View>
        </View>

        <View style={styles.infoItem}>
          <Ionicons
            name="calendar-outline"
            size={20}
            color={Colors.dark.accent}
          />
          <View style={styles.infoContent}>
            <Text style={styles.infoLabel}>تاريخ التسجيل</Text>
            <Text style={styles.infoValue}>{formatDate(user?.createdAt)}</Text>
          </View>
        </View>

        <View style={styles.infoItem}>
          <Ionicons
            name="log-in-outline"
            size={20}
            color={Colors.dark.accent}
          />
          <View style={styles.infoContent}>
            <Text style={styles.infoLabel}>آخر تسجيل دخول</Text>
            <Text style={styles.infoValue}>
              {formatDate(user?.lastLoginAt)}
            </Text>
          </View>
        </View>

        <View style={styles.infoItem}>
          <Ionicons name="key-outline" size={20} color={Colors.dark.accent} />
          <View style={styles.infoContent}>
            <Text style={styles.infoLabel}>معرف المستخدم (UID)</Text>
            <Text style={styles.infoValue}>
              {user?.uid?.substring(0, 20)}...
            </Text>
          </View>
        </View>
      </View>

      {/* Action Buttons */}
      <View style={styles.actionSection}>
        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => router.push("/edit-profile")}
        >
          <Ionicons name="create-outline" size={20} color={Colors.dark.text} />
          <Text style={styles.actionButtonText}>تعديل الملف الشخصي</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => router.push("/change-password")}
        >
          <Ionicons name="key-outline" size={20} color={Colors.dark.text} />
          <Text style={styles.actionButtonText}>تغيير كلمة المرور</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.dark.background,
    marginBottom: spacing.lg,
    paddingBottom: spacing.lg + 50,
  },
  centerContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: Colors.dark.background,
  },
  loadingText: {
    marginTop: spacing.md,
    fontSize: fontSize.md,
    color: Colors.dark.textSecondary,
  },
  header: {
    alignItems: "center",
    paddingVertical: spacing.xl,
    backgroundColor: Colors.dark.surface,
    marginBottom: spacing.lg,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  avatarContainer: {
    marginBottom: spacing.md,
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
  },
  avatarPlaceholder: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: Colors.dark.accent,
    justifyContent: "center",
    alignItems: "center",
  },
  avatarText: {
    fontSize: 40,
    fontWeight: "bold",
    color: "#fff",
  },
  name: {
    fontSize: fontSize.xl,
    fontWeight: "bold",
    color: Colors.dark.text,
    marginBottom: spacing.xs,
  },
  email: {
    fontSize: fontSize.md,
    color: Colors.dark.textSecondary,
    marginBottom: spacing.sm,
  },
  verificationContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
    marginBottom: spacing.xs,
  },
  verifiedText: {
    fontSize: fontSize.xs,
    color: "#4CAF50",
  },
  unverifiedText: {
    fontSize: fontSize.xs,
    color: "#FF9800",
  },
  verifyLink: {
    fontSize: fontSize.xs,
    color: Colors.dark.accent,
    marginLeft: spacing.xs,
  },
  loginButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.dark.accent,
    borderRadius: 8,
    paddingVertical: 10,
    paddingHorizontal: 24,
    marginTop: spacing.lg,
  },
  infoSection: {
    backgroundColor: Colors.dark.surface,
    marginHorizontal: spacing.lg,
    borderRadius: 16,
    padding: spacing.md,
    marginBottom: spacing.lg,
  },
  sectionTitle: {
    fontSize: fontSize.lg,
    fontWeight: "bold",
    color: Colors.dark.text,
    marginBottom: spacing.md,
  },
  infoItem: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: spacing.md,
    gap: spacing.md,
  },
  infoContent: {
    flex: 1,
  },
  infoLabel: {
    fontSize: fontSize.xs,
    color: Colors.dark.textSecondary,
    marginBottom: 2,
  },
  infoValue: {
    fontSize: fontSize.md,
    color: Colors.dark.text,
  },
  actionSection: {
    marginHorizontal: spacing.lg,
    gap: spacing.sm,
  },
  actionButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.dark.surface,
    borderRadius: 12,
    padding: spacing.md,
    gap: spacing.md,
  },
  actionButtonText: {
    fontSize: fontSize.md,
    color: Colors.dark.text,
  },
});
