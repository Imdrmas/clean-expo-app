// app/login.tsx
import { Ionicons } from "@expo/vector-icons";
import * as Google from "expo-auth-session/providers/google";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import * as WebBrowser from "expo-web-browser";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Colors from "../../constants/Colors";
import { fontSize, scale, spacing } from "../../utils/responsive";

WebBrowser.maybeCompleteAuthSession();

export default function LoginScreen() {
  const [isLoginMode, setIsLoginMode] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [emailLoading, setEmailLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  // Validation states
  const [emailError, setEmailError] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [confirmPasswordError, setConfirmPasswordError] = useState("");
  const [displayNameError, setDisplayNameError] = useState("");

  const redirectUri = "https://auth.expo.io/@imdrmas/sudantunes";

  const [request, response, promptAsync] = Google.useAuthRequest({
    webClientId:
      "161224604460-0rnqrcfdvjkn45uuuhfa251g5o4m2d7o.apps.googleusercontent.com",
    androidClientId:
      "161224604460-pes30hhpnt86stc0a7ljorhrqqrq78ei.apps.googleusercontent.com",
    redirectUri: redirectUri,
  });

  console.log("🔴 Your redirect URI:", redirectUri);
  console.log("🔴 Add this exact URI to Google Cloud Console Web client");

  // Handle Google response
  useEffect(() => {
    const handleGoogleResponse = async () => {
      console.log("Google response type:", response?.type);

      if (response?.type === "success") {
        setGoogleLoading(true);
        const { authentication } = response;
        console.log("✅ Google Sign-In Success:", authentication);

        Alert.alert("نجاح", "تم تسجيل الدخول بنجاح");
        router.back();
        setGoogleLoading(false);
      } else if (response?.type === "error") {
        console.error("❌ Google Auth Error:", response.error);
        Alert.alert("خطأ", "فشل تسجيل الدخول بحساب Google");
        setGoogleLoading(false);
      }
    };

    handleGoogleResponse();
  }, [response]);

  // Validate email format
  const validateEmail = (email: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email) {
      setEmailError("البريد الإلكتروني مطلوب");
      return false;
    } else if (!emailRegex.test(email)) {
      setEmailError("البريد الإلكتروني غير صالح");
      return false;
    } else {
      setEmailError("");
      return true;
    }
  };

  // Validate password
  const validatePassword = (password: string) => {
    if (!password) {
      setPasswordError("كلمة المرور مطلوبة");
      return false;
    } else if (password.length < 6) {
      setPasswordError("كلمة المرور يجب أن تكون 6 أحرف على الأقل");
      return false;
    } else {
      setPasswordError("");
      return true;
    }
  };

  // Validate confirm password
  const validateConfirmPassword = (confirm: string) => {
    if (!isLoginMode && confirm !== password) {
      setConfirmPasswordError("كلمة المرور غير متطابقة");
      return false;
    } else {
      setConfirmPasswordError("");
      return true;
    }
  };

  // Validate display name
  const validateDisplayName = (name: string) => {
    if (!isLoginMode && !name.trim()) {
      setDisplayNameError("الاسم الكامل مطلوب");
      return false;
    } else {
      setDisplayNameError("");
      return true;
    }
  };

  // Handle email change
  const handleEmailChange = (text: string) => {
    setEmail(text);
    validateEmail(text);
  };

  // Handle password change
  const handlePasswordChange = (text: string) => {
    setPassword(text);
    validatePassword(text);
    if (!isLoginMode && confirmPassword) {
      validateConfirmPassword(confirmPassword);
    }
  };

  // Handle confirm password change
  const handleConfirmPasswordChange = (text: string) => {
    setConfirmPassword(text);
    validateConfirmPassword(text);
  };

  // Handle display name change
  const handleDisplayNameChange = (text: string) => {
    setDisplayName(text);
    validateDisplayName(text);
  };

  const handleEmailAuth = async () => {
    const isEmailValid = validateEmail(email);
    const isPasswordValid = validatePassword(password);
    const isConfirmPasswordValid = !isLoginMode
      ? validateConfirmPassword(confirmPassword)
      : true;
    const isDisplayNameValid = !isLoginMode
      ? validateDisplayName(displayName)
      : true;

    if (
      !isEmailValid ||
      !isPasswordValid ||
      !isConfirmPasswordValid ||
      !isDisplayNameValid
    ) {
      return;
    }

    setEmailLoading(true);
    try {
      let result;
      const AuthService = (await import("../../services/AuthService")).default;
      if (isLoginMode) {
        result = await AuthService.signInWithEmail(email, password);
      } else {
        result = await AuthService.signUpWithEmail(
          email,
          password,
          displayName,
        );
      }

      if (result.success) {
        Alert.alert(
          "نجاح",
          isLoginMode ? "تم تسجيل الدخول بنجاح" : "تم إنشاء الحساب بنجاح",
        );
        router.back();
      } else {
        Alert.alert(
          "خطأ",
          result.error ||
            (isLoginMode
              ? "المستخدم غير مسجل. تحقق من البريد الإلكتروني أو كلمة المرور."
              : "فشل إنشاء الحساب"),
        );
      }
    } catch (error) {
      console.error("Auth error:", error);
      Alert.alert("خطأ", "حدث خطأ غير متوقع");
    } finally {
      setEmailLoading(false);
    }
  };

  const handleGoogleAuth = async () => {
    if (!request) {
      Alert.alert("خطأ", "جاري تهيئة تسجيل الدخول، حاول مرة أخرى");
      return;
    }

    setGoogleLoading(true);
    try {
      await promptAsync();
    } catch (error: any) {
      console.error("Google Sign-In Error:", error);
      Alert.alert("خطأ", error.message || "حدث خطأ");
      setGoogleLoading(false);
    }
  };

  const handlePasswordReset = async () => {
    if (!email.trim()) {
      Alert.alert("تنبيه", "الرجاء إدخال البريد الإلكتروني");
      return;
    }

    if (!validateEmail(email)) {
      return;
    }

    try {
      const AuthService = (await import("../../services/AuthService")).default;
      const result = await AuthService.sendPasswordReset(email);
      if (result) {
        Alert.alert(
          "نجاح",
          "تم إرسال رابط إعادة تعيين كلمة المرور إلى بريدك الإلكتروني",
        );
      } else {
        Alert.alert(
          "خطأ",
          "تعذر إرسال رابط إعادة تعيين كلمة المرور. تحقق من البريد الإلكتروني وحاول مرة أخرى.",
        );
      }
    } catch (error) {
      console.error("Password reset error:", error);
      Alert.alert(
        "خطأ",
        "تعذر إرسال رابط إعادة تعيين كلمة المرور. حاول مرة أخرى.",
      );
    }
  };

  // Switch between login and register modes
  const switchMode = () => {
    setIsLoginMode(!isLoginMode);
    // Clear form
    setEmail("");
    setPassword("");
    setConfirmPassword("");
    setDisplayName("");
    // Clear errors
    setEmailError("");
    setPasswordError("");
    setConfirmPasswordError("");
    setDisplayNameError("");
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        style={styles.content}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={Platform.OS === "ios" ? 40 : 0}
      >
        <ScrollView
          contentContainerStyle={{ flexGrow: 1 }}
          keyboardShouldPersistTaps="handled"
        >
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => router.back()}
          >
            <Ionicons name="arrow-back" size={24} color={Colors.dark.text} />
          </TouchableOpacity>
          <LinearGradient
            colors={[Colors.dark.accent, Colors.dark.background]}
            style={styles.logoContainer}
          >
            <Ionicons name="musical-notes" size={50} color="#fff" />
          </LinearGradient>
          <Text style={styles.title}>Sudan Tunes</Text>
          <Text style={styles.subtitle}>
            {isLoginMode ? "مرحباً بك مرة أخرى" : "إنشاء حساب جديد"}
          </Text>
          <View style={styles.form}>
            {/* Display Name - Register only */}
            {!isLoginMode && (
              <>
                <View
                  style={[
                    styles.inputContainer,
                    displayNameError ? styles.inputError : null,
                  ]}
                >
                  <Ionicons
                    name="person"
                    size={20}
                    color={Colors.dark.textSecondary}
                  />
                  <TextInput
                    style={styles.input}
                    placeholder="الاسم الكامل"
                    placeholderTextColor={Colors.dark.textTertiary}
                    value={displayName}
                    onChangeText={handleDisplayNameChange}
                    textAlign="right"
                  />
                </View>
                {displayNameError ? (
                  <Text style={styles.errorText}>{displayNameError}</Text>
                ) : null}
              </>
            )}

            {/* Email Input */}
            <View
              style={[
                styles.inputContainer,
                emailError ? styles.inputError : null,
              ]}
            >
              <Ionicons
                name="mail"
                size={20}
                color={Colors.dark.textSecondary}
              />
              <TextInput
                style={styles.input}
                placeholder="البريد الإلكتروني"
                placeholderTextColor={Colors.dark.textTertiary}
                value={email}
                onChangeText={handleEmailChange}
                autoCapitalize="none"
                keyboardType="email-address"
                textAlign="right"
              />
            </View>
            {emailError ? (
              <Text style={styles.errorText}>{emailError}</Text>
            ) : null}

            {/* Password Input */}
            <View
              style={[
                styles.inputContainer,
                passwordError ? styles.inputError : null,
              ]}
            >
              <Ionicons
                name="lock-closed"
                size={20}
                color={Colors.dark.textSecondary}
              />
              <TextInput
                style={styles.input}
                placeholder="كلمة المرور"
                placeholderTextColor={Colors.dark.textTertiary}
                value={password}
                onChangeText={handlePasswordChange}
                secureTextEntry
                textAlign="right"
              />
            </View>
            {passwordError ? (
              <Text style={styles.errorText}>{passwordError}</Text>
            ) : null}

            {/* Confirm Password - Register only */}
            {!isLoginMode && (
              <>
                <View
                  style={[
                    styles.inputContainer,
                    confirmPasswordError ? styles.inputError : null,
                  ]}
                >
                  <Ionicons
                    name="lock-closed"
                    size={20}
                    color={Colors.dark.textSecondary}
                  />
                  <TextInput
                    style={styles.input}
                    placeholder="تأكيد كلمة المرور"
                    placeholderTextColor={Colors.dark.textTertiary}
                    value={confirmPassword}
                    onChangeText={handleConfirmPasswordChange}
                    secureTextEntry
                    textAlign="right"
                  />
                </View>
                {confirmPasswordError ? (
                  <Text style={styles.errorText}>{confirmPasswordError}</Text>
                ) : null}
              </>
            )}

            {/* Forgot Password - Login only */}
            {isLoginMode && (
              <TouchableOpacity
                style={styles.forgotPasswordButton}
                onPress={handlePasswordReset}
              >
                <Text style={styles.forgotPasswordText}>نسيت كلمة المرور؟</Text>
              </TouchableOpacity>
            )}

            {/* Submit Button */}
            <TouchableOpacity
              style={styles.submitButton}
              onPress={handleEmailAuth}
              disabled={emailLoading}
            >
              {emailLoading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.submitButtonText}>
                  {isLoginMode ? "تسجيل الدخول" : "إنشاء حساب"}
                </Text>
              )}
            </TouchableOpacity>

            {/* Divider */}
            <View style={styles.divider}>
              <View style={styles.dividerLine} />
              <Text style={styles.dividerText}>أو</Text>
              <View style={styles.dividerLine} />
            </View>

            {/* Google Sign In Button */}
            <TouchableOpacity
              style={styles.googleButton}
              onPress={handleGoogleAuth}
              disabled={googleLoading || !request}
            >
              {googleLoading ? (
                <ActivityIndicator color="#DB4437" />
              ) : (
                <>
                  <Ionicons name="logo-google" size={22} color="#DB4437" />
                  <Text style={styles.googleButtonText}>
                    {isLoginMode
                      ? "تسجيل الدخول بحساب Google"
                      : "إنشاء حساب بحساب Google"}
                  </Text>
                </>
              )}
            </TouchableOpacity>

            {/* Switch Mode Button */}
            <TouchableOpacity style={styles.switchButton} onPress={switchMode}>
              <Text style={styles.switchText}>
                {isLoginMode
                  ? "ليس لديك حساب؟ إنشاء حساب جديد"
                  : "لديك حساب بالفعل؟ تسجيل الدخول"}
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.dark.background,
  },
  content: {
    flex: 1,
    justifyContent: "center",
    padding: spacing.lg,
  },
  backButton: {
    position: "absolute",
    top: spacing.lg,
    left: spacing.lg,
    padding: spacing.sm,
    zIndex: 10,
  },
  logoContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    justifyContent: "center",
    alignItems: "center",
    alignSelf: "center",
    marginBottom: spacing.md,
  },
  title: {
    fontSize: fontSize.xxl,
    fontWeight: "bold",
    color: Colors.dark.text,
    textAlign: "center",
    marginBottom: spacing.xs,
  },
  subtitle: {
    fontSize: fontSize.md,
    color: Colors.dark.textSecondary,
    textAlign: "center",
    marginBottom: spacing.xl,
  },
  form: {
    width: "100%",
  },
  inputContainer: {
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
  errorText: {
    color: "#FF4444",
    fontSize: fontSize.sm,
    marginTop: -spacing.sm,
    marginBottom: spacing.sm,
    textAlign: "right",
  },
  input: {
    flex: 1,
    fontSize: fontSize.md,
    color: Colors.dark.text,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.sm,
  },
  submitButton: {
    backgroundColor: Colors.dark.accent,
    borderRadius: scale(30),
    paddingVertical: spacing.md,
    alignItems: "center",
    marginTop: spacing.md,
  },
  submitButtonText: {
    fontSize: fontSize.md,
    fontWeight: "600",
    color: "#fff",
  },
  forgotPasswordButton: {
    alignSelf: "flex-end",
    marginBottom: spacing.md,
  },
  forgotPasswordText: {
    fontSize: fontSize.sm,
    color: Colors.dark.accent,
  },
  divider: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: spacing.lg,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: Colors.dark.border,
  },
  dividerText: {
    marginHorizontal: spacing.md,
    color: Colors.dark.textSecondary,
    fontSize: fontSize.sm,
  },
  googleButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.sm,
    backgroundColor: Colors.dark.surface,
    borderRadius: scale(30),
    paddingVertical: spacing.md,
    borderWidth: 1,
    borderColor: Colors.dark.border,
  },
  googleButtonText: {
    fontSize: fontSize.md,
    fontWeight: "500",
    color: Colors.dark.text,
  },
  switchButton: {
    marginTop: spacing.lg,
    alignItems: "center",
  },
  switchText: {
    fontSize: fontSize.sm,
    color: Colors.dark.accent,
  },
});
