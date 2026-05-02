// app/change-password.tsx
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import {
    EmailAuthProvider,
    getAuth,
    reauthenticateWithCredential,
    updatePassword,
} from "firebase/auth";
import React, { useState } from "react";
import {
    ActivityIndicator,
    Alert,
    Keyboard,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    TouchableWithoutFeedback,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { app } from "../../config/firebase";
import Colors from "../../constants/Colors";
import { fontSize, scale, spacing } from "../../utils/responsive";

export default function ChangePasswordScreen() {
  const auth = getAuth(app);
  const currentUser = auth.currentUser;

  // Form states
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  // Loading states
  const [loading, setLoading] = useState(false);

  // Visibility states
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Error states
  const [currentPasswordError, setCurrentPasswordError] = useState("");
  const [newPasswordError, setNewPasswordError] = useState("");
  const [confirmPasswordError, setConfirmPasswordError] = useState("");

  // Validate current password
  const validateCurrentPassword = (password: string) => {
    if (!password) {
      setCurrentPasswordError("كلمة المرور الحالية مطلوبة");
      return false;
    } else {
      setCurrentPasswordError("");
      return true;
    }
  };

  // Validate new password
  const validateNewPassword = (password: string) => {
    if (!password) {
      setNewPasswordError("كلمة المرور الجديدة مطلوبة");
      return false;
    } else if (password.length < 6) {
      setNewPasswordError("كلمة المرور يجب أن تكون 6 أحرف على الأقل");
      return false;
    } else {
      setNewPasswordError("");
      return true;
    }
  };

  // Validate confirm password
  const validateConfirmPassword = (confirm: string) => {
    if (!confirm) {
      setConfirmPasswordError("الرجاء تأكيد كلمة المرور الجديدة");
      return false;
    } else if (confirm !== newPassword) {
      setConfirmPasswordError("كلمة المرور غير متطابقة");
      return false;
    } else {
      setConfirmPasswordError("");
      return true;
    }
  };

  // Handle current password change
  const handleCurrentPasswordChange = (text: string) => {
    setCurrentPassword(text);
    validateCurrentPassword(text);
  };

  // Handle new password change
  const handleNewPasswordChange = (text: string) => {
    setNewPassword(text);
    validateNewPassword(text);
    if (confirmPassword) {
      validateConfirmPassword(confirmPassword);
    }
  };

  // Handle confirm password change
  const handleConfirmPasswordChange = (text: string) => {
    setConfirmPassword(text);
    validateConfirmPassword(text);
  };

  // Update password
  const handleUpdatePassword = async () => {
    // Dismiss keyboard
    Keyboard.dismiss();

    // Validate all fields
    const isCurrentPasswordValid = validateCurrentPassword(currentPassword);
    const isNewPasswordValid = validateNewPassword(newPassword);
    const isConfirmPasswordValid = validateConfirmPassword(confirmPassword);

    if (
      !isCurrentPasswordValid ||
      !isNewPasswordValid ||
      !isConfirmPasswordValid
    ) {
      return;
    }

    // Check if new password is same as current
    if (currentPassword === newPassword) {
      Alert.alert("تنبيه", "كلمة المرور الجديدة يجب أن تكون مختلفة عن الحالية");
      return;
    }

    setLoading(true);

    try {
      // Re-authenticate user
      const credential = EmailAuthProvider.credential(
        currentUser!.email!,
        currentPassword,
      );
      await reauthenticateWithCredential(currentUser!, credential);

      // Update password
      await updatePassword(currentUser!, newPassword);

      Alert.alert("نجاح", "تم تغيير كلمة المرور بنجاح", [
        {
          text: "حسناً",
          onPress: () => router.back(),
        },
      ]);
    } catch (error: any) {
      console.error("Password change error:", error);

      let errorMessage = "حدث خطأ غير متوقع";
      switch (error.code) {
        case "auth/wrong-password":
          errorMessage = "كلمة المرور الحالية غير صحيحة";
          break;
        case "auth/too-many-requests":
          errorMessage = "تم تعطيل الحساب مؤقتاً. حاول مرة أخرى لاحقاً";
          break;
        case "auth/requires-recent-login":
          errorMessage = "الرجاء تسجيل الدخول مرة أخرى قبل تغيير كلمة المرور";
          break;
        case "auth/weak-password":
          errorMessage = "كلمة المرور الجديدة ضعيفة";
          break;
        case "auth/network-request-failed":
          errorMessage = "خطأ في الاتصال بالإنترنت";
          break;
      }

      Alert.alert("خطأ", errorMessage);
    } finally {
      setLoading(false);
    }
  };

  // Reset form
  const resetForm = () => {
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
    setCurrentPasswordError("");
    setNewPasswordError("");
    setConfirmPasswordError("");
  };

  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
      <SafeAreaView style={styles.container}>
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={styles.keyboardAvoidingView}
          keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 20}
        >
          <ScrollView
            contentContainerStyle={styles.scrollViewContent}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            {/* Header */}
            <View style={styles.header}>
              <TouchableOpacity
                style={styles.backButton}
                onPress={() => router.back()}
              >
                <Ionicons
                  name="arrow-back"
                  size={24}
                  color={Colors.dark.text}
                />
              </TouchableOpacity>
              <Text style={styles.headerTitle}>تغيير كلمة المرور</Text>
              <View style={styles.placeholder} />
            </View>

            {/* Icon */}
            <View style={styles.iconContainer}>
              <LinearGradient
                colors={[Colors.dark.accent, Colors.dark.background]}
                style={styles.iconWrapper}
              >
                <Ionicons name="key-outline" size={50} color="#fff" />
              </LinearGradient>
            </View>

            {/* Info Text */}
            <View style={styles.infoContainer}>
              <Ionicons
                name="information-circle-outline"
                size={20}
                color={Colors.dark.accent}
              />
              <Text style={styles.infoText}>
                كلمة المرور الجديدة يجب أن تكون 6 أحرف على الأقل
              </Text>
            </View>

            {/* Form */}
            <View style={styles.form}>
              {/* Current Password */}
              <View style={styles.inputWrapper}>
                <Ionicons
                  name="lock-closed-outline"
                  size={20}
                  color={Colors.dark.textSecondary}
                />
                <TextInput
                  style={[
                    styles.input,
                    currentPasswordError ? styles.inputError : null,
                  ]}
                  placeholder="كلمة المرور الحالية"
                  placeholderTextColor={Colors.dark.textTertiary}
                  value={currentPassword}
                  onChangeText={handleCurrentPasswordChange}
                  secureTextEntry={!showCurrentPassword}
                  textAlign="right"
                  editable={!loading}
                />
                <TouchableOpacity
                  onPress={() => setShowCurrentPassword(!showCurrentPassword)}
                  style={styles.eyeIcon}
                >
                  <Ionicons
                    name={
                      showCurrentPassword ? "eye-off-outline" : "eye-outline"
                    }
                    size={20}
                    color={Colors.dark.textSecondary}
                  />
                </TouchableOpacity>
              </View>
              {currentPasswordError ? (
                <Text style={styles.errorText}>{currentPasswordError}</Text>
              ) : null}

              {/* New Password */}
              <View style={styles.inputWrapper}>
                <Ionicons
                  name="lock-closed-outline"
                  size={20}
                  color={Colors.dark.textSecondary}
                />
                <TextInput
                  style={[
                    styles.input,
                    newPasswordError ? styles.inputError : null,
                  ]}
                  placeholder="كلمة المرور الجديدة"
                  placeholderTextColor={Colors.dark.textTertiary}
                  value={newPassword}
                  onChangeText={handleNewPasswordChange}
                  secureTextEntry={!showNewPassword}
                  textAlign="right"
                  editable={!loading}
                />
                <TouchableOpacity
                  onPress={() => setShowNewPassword(!showNewPassword)}
                  style={styles.eyeIcon}
                >
                  <Ionicons
                    name={showNewPassword ? "eye-off-outline" : "eye-outline"}
                    size={20}
                    color={Colors.dark.textSecondary}
                  />
                </TouchableOpacity>
              </View>
              {newPasswordError ? (
                <Text style={styles.errorText}>{newPasswordError}</Text>
              ) : null}

              {/* Confirm Password */}
              <View style={styles.inputWrapper}>
                <Ionicons
                  name="lock-closed-outline"
                  size={20}
                  color={Colors.dark.textSecondary}
                />
                <TextInput
                  style={[
                    styles.input,
                    confirmPasswordError ? styles.inputError : null,
                  ]}
                  placeholder="تأكيد كلمة المرور الجديدة"
                  placeholderTextColor={Colors.dark.textTertiary}
                  value={confirmPassword}
                  onChangeText={handleConfirmPasswordChange}
                  secureTextEntry={!showConfirmPassword}
                  textAlign="right"
                  editable={!loading}
                />
                <TouchableOpacity
                  onPress={() => setShowConfirmPassword(!showConfirmPassword)}
                  style={styles.eyeIcon}
                >
                  <Ionicons
                    name={
                      showConfirmPassword ? "eye-off-outline" : "eye-outline"
                    }
                    size={20}
                    color={Colors.dark.textSecondary}
                  />
                </TouchableOpacity>
              </View>
              {confirmPasswordError ? (
                <Text style={styles.errorText}>{confirmPasswordError}</Text>
              ) : null}

              {/* Password Requirements */}
              <View style={styles.requirementsContainer}>
                <Text style={styles.requirementsTitle}>
                  متطلبات كلمة المرور:
                </Text>
                <View style={styles.requirementRow}>
                  <Ionicons
                    name={
                      newPassword.length >= 6
                        ? "checkmark-circle"
                        : "ellipse-outline"
                    }
                    size={16}
                    color={
                      newPassword.length >= 6
                        ? "#4CAF50"
                        : Colors.dark.textTertiary
                    }
                  />
                  <Text style={styles.requirementText}>6 أحرف على الأقل</Text>
                </View>
                <View style={styles.requirementRow}>
                  <Ionicons
                    name={
                      newPassword &&
                      confirmPassword &&
                      newPassword === confirmPassword
                        ? "checkmark-circle"
                        : "ellipse-outline"
                    }
                    size={16}
                    color={
                      newPassword &&
                      confirmPassword &&
                      newPassword === confirmPassword
                        ? "#4CAF50"
                        : Colors.dark.textTertiary
                    }
                  />
                  <Text style={styles.requirementText}>
                    كلمة المرور متطابقة
                  </Text>
                </View>
                <View style={styles.requirementRow}>
                  <Ionicons
                    name={
                      currentPassword !== newPassword && newPassword
                        ? "checkmark-circle"
                        : "ellipse-outline"
                    }
                    size={16}
                    color={
                      currentPassword !== newPassword && newPassword
                        ? "#4CAF50"
                        : Colors.dark.textTertiary
                    }
                  />
                  <Text style={styles.requirementText}>
                    مختلفة عن كلمة المرور الحالية
                  </Text>
                </View>
              </View>

              {/* Update Button */}
              <TouchableOpacity
                style={styles.updateButton}
                onPress={handleUpdatePassword}
                disabled={loading}
              >
                {loading ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text style={styles.updateButtonText}>تحديث كلمة المرور</Text>
                )}
              </TouchableOpacity>

              {/* Reset Button */}
              <TouchableOpacity
                style={styles.resetButton}
                onPress={resetForm}
                disabled={loading}
              >
                <Text style={styles.resetButtonText}>إعادة تعيين</Text>
              </TouchableOpacity>
            </View>

            {/* Security Note */}
            <View style={styles.securityNote}>
              <Ionicons
                name="shield-checkmark-outline"
                size={20}
                color={Colors.dark.accent}
              />
              <Text style={styles.securityNoteText}>
                سيتم تسجيل خروجك من جميع الأجهزة بعد تغيير كلمة المرور
              </Text>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </TouchableWithoutFeedback>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.dark.background,
  },
  keyboardAvoidingView: {
    flex: 1,
  },
  scrollViewContent: {
    flexGrow: 1,
    paddingBottom: spacing.xl,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: spacing.md,
  },
  backButton: {
    padding: spacing.sm,
  },
  headerTitle: {
    fontSize: fontSize.lg,
    fontWeight: "bold",
    color: Colors.dark.text,
  },
  placeholder: {
    width: 40,
  },
  iconContainer: {
    alignItems: "center",
    marginBottom: spacing.lg,

  },
  iconWrapper: {
    width: 100,
    height: 100,
    borderRadius: 50,
    justifyContent: "center",
    alignItems: "center",
  },
  infoContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.sm,
    backgroundColor: Colors.dark.surface,
    marginHorizontal: spacing.lg,
    padding: spacing.md,
    borderRadius: scale(12),
    marginBottom: spacing.lg,
  },
  infoText: {
    fontSize: fontSize.sm,
    color: Colors.dark.textSecondary,
    flex: 1,
    textAlign: "center",
  },
  form: {
    marginHorizontal: spacing.lg,
  },
  inputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.dark.surface,
    borderRadius: scale(12),
    paddingHorizontal: spacing.md,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: Colors.dark.border,
  },
  inputError: {
    borderColor: "#FF4444",
  },
  input: {
    flex: 1,
    fontSize: fontSize.md,
    color: Colors.dark.text,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.sm,
  },
  eyeIcon: {
    padding: spacing.sm,
  },
  errorText: {
    color: "#FF4444",
    fontSize: fontSize.sm,
    marginTop: -spacing.sm,
    marginBottom: spacing.sm,
    textAlign: "right",
  },
  requirementsContainer: {
    backgroundColor: Colors.dark.surface,
    borderRadius: scale(12),
    padding: spacing.md,
    marginVertical: spacing.md,
  },
  requirementsTitle: {
    fontSize: fontSize.sm,
    fontWeight: "600",
    color: Colors.dark.text,
    marginBottom: spacing.sm,
  },
  requirementRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    marginBottom: spacing.xs,
  },
  requirementText: {
    fontSize: fontSize.sm,
    color: Colors.dark.textSecondary,
  },
  updateButton: {
    backgroundColor: Colors.dark.accent,
    borderRadius: scale(30),
    paddingVertical: spacing.md,
    alignItems: "center",
    marginTop: spacing.md,
  },
  updateButtonText: {
    fontSize: fontSize.md,
    fontWeight: "600",
    color: "#fff",
  },
  resetButton: {
    backgroundColor: Colors.dark.surface,
    borderRadius: scale(30),
    paddingVertical: spacing.md,
    alignItems: "center",
    marginTop: spacing.sm,
    borderWidth: 1,
    borderColor: Colors.dark.border,
  },
  resetButtonText: {
    fontSize: fontSize.md,
    color: Colors.dark.textSecondary,
  },
  securityNote: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.sm,
    marginTop: spacing.xl,
    marginHorizontal: spacing.lg,
    padding: spacing.md,
  },
  securityNoteText: {
    fontSize: fontSize.sm,
    color: Colors.dark.textTertiary,
    textAlign: "center",
    flex: 1,
  },
});
