// app/edit-profile.tsx
import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import {
  EmailAuthProvider,
  getAuth,
  reauthenticateWithCredential,
  updateEmail,
  updatePassword,
  updateProfile,
} from "firebase/auth";
import { getDownloadURL, getStorage, ref, uploadBytes } from "firebase/storage";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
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

export default function EditProfileScreen() {
  const auth = getAuth(app);
  const storage = getStorage(app);
  const currentUser = auth.currentUser;

  // Form states
  const [displayName, setDisplayName] = useState(
    currentUser?.displayName || "",
  );
  const [email, setEmail] = useState(currentUser?.email || "");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [photoURL, setPhotoURL] = useState(currentUser?.photoURL || "");

  // Loading states
  const [loading, setLoading] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);

  // Error states
  const [displayNameError, setDisplayNameError] = useState("");
  const [emailError, setEmailError] = useState("");
  const [currentPasswordError, setCurrentPasswordError] = useState("");
  const [newPasswordError, setNewPasswordError] = useState("");
  const [confirmPasswordError, setConfirmPasswordError] = useState("");

  // Edit mode states
  const [isEditingName, setIsEditingName] = useState(false);
  const [isEditingEmail, setIsEditingEmail] = useState(false);
  const [isEditingPassword, setIsEditingPassword] = useState(false);

  // Validate display name
  const validateDisplayName = (name: string) => {
    if (!name.trim()) {
      setDisplayNameError("الاسم الكامل مطلوب");
      return false;
    } else if (name.length < 3) {
      setDisplayNameError("الاسم يجب أن يكون 3 أحرف على الأقل");
      return false;
    } else {
      setDisplayNameError("");
      return true;
    }
  };

  // Validate email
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
    if (password && password.length < 6) {
      setNewPasswordError("كلمة المرور يجب أن تكون 6 أحرف على الأقل");
      return false;
    } else {
      setNewPasswordError("");
      return true;
    }
  };

  // Validate confirm password
  const validateConfirmPassword = (confirm: string) => {
    if (newPassword && confirm !== newPassword) {
      setConfirmPasswordError("كلمة المرور غير متطابقة");
      return false;
    } else {
      setConfirmPasswordError("");
      return true;
    }
  };

  // Handle display name change
  const handleDisplayNameChange = (text: string) => {
    setDisplayName(text);
    validateDisplayName(text);
  };

  // Handle email change
  const handleEmailChange = (text: string) => {
    setEmail(text);
    validateEmail(text);
  };

  // Handle new password change
  const handleNewPasswordChange = (text: string) => {
    setNewPassword(text);
    validatePassword(text);
    if (confirmPassword) {
      validateConfirmPassword(confirmPassword);
    }
  };

  // Handle confirm password change
  const handleConfirmPasswordChange = (text: string) => {
    setConfirmPassword(text);
    validateConfirmPassword(text);
  };

  // Pick image from library
  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      Alert.alert("خطأ", "الرجاء السماح بالوصول إلى المعرض");
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: "images",
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.5,
    });
    if (
      !result.canceled &&
      result.assets &&
      result.assets[0] &&
      result.assets[0].uri
    ) {
      uploadImage(result.assets[0].uri);
    } else {
      Alert.alert("خطأ", "لم يتم اختيار صورة صالحة.");
    }
  };

  // Take photo with camera
  const takePhoto = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== "granted") {
      Alert.alert("خطأ", "الرجاء السماح بالوصول إلى الكاميرا");
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: "images",
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.5,
    });

    if (
      !result.canceled &&
      result.assets &&
      result.assets[0] &&
      result.assets[0].uri
    ) {
      uploadImage(result.assets[0].uri);
    } else {
      Alert.alert("خطأ", "لم يتم التقاط صورة صالحة.");
    }
  };

  // Upload image to Firebase Storage
  const uploadImage = async (uri: string) => {
    if (!currentUser) return;
    if (!uri) {
      Alert.alert("خطأ", "رابط الصورة غير صالح.");
      return;
    }

    setUploadingImage(true);
    try {
      console.log("Uploading image, URI:", uri);
      const response = await fetch(uri);
      if (!response.ok)
        throw new Error(
          "Network request failed: " +
            response.status +
            " " +
            response.statusText,
        );
      const blob = await response.blob();
      const imageRef = ref(storage, `profile_images/${currentUser.uid}`);
      await uploadBytes(imageRef, blob);
      const downloadURL = await getDownloadURL(imageRef);

      // Update user profile
      await updateProfile(currentUser, { photoURL: downloadURL });
      setPhotoURL(downloadURL);

      Alert.alert("نجاح", "تم تحديث الصورة بنجاح");
    } catch (error: any) {
      Alert.alert(
        "خطأ",
        `فشل تحميل الصورة. تحقق من اتصال الإنترنت أو صلاحيات التخزين.\n${error?.message || error}`,
      );
      console.error("Image upload error:", error);
    } finally {
      setUploadingImage(false);
    }
  };

  // Show image picker options
  const showImagePickerOptions = () => {
    Alert.alert(
      "تحديث الصورة الشخصية",
      "اختر طريقة",
      [
        { text: "المعرض", onPress: pickImage },
        { text: "الكاميرا", onPress: takePhoto },
        { text: "إلغاء", style: "cancel" },
      ],
      { cancelable: true },
    );
  };

  // Update display name
  const updateDisplayName = async () => {
    if (!validateDisplayName(displayName)) return;
    if (!currentUser) return;

    setLoading(true);
    try {
      await updateProfile(currentUser, { displayName });
      Alert.alert("نجاح", "تم تحديث الاسم بنجاح");
      setIsEditingName(false);
    } catch (error: any) {
      Alert.alert("خطأ", error.message || "فشل تحديث الاسم");
    } finally {
      setLoading(false);
    }
  };

  // Update email
  const updateEmailAddress = async () => {
    if (!validateEmail(email)) return;
    if (!currentUser) return;
    if (!currentPassword) {
      Alert.alert("تنبيه", "الرجاء إدخال كلمة المرور الحالية لتأكيد التغيير");
      return;
    }

    setLoading(true);
    try {
      // Re-authenticate user
      const credential = EmailAuthProvider.credential(
        currentUser.email!,
        currentPassword,
      );
      await reauthenticateWithCredential(currentUser, credential);

      // Update email
      await updateEmail(currentUser, email);

      Alert.alert("نجاح", "تم تحديث البريد الإلكتروني بنجاح");
      setIsEditingEmail(false);
      setCurrentPassword("");
    } catch (error: any) {
      if (error.code === "auth/wrong-password") {
        Alert.alert("خطأ", "كلمة المرور الحالية غير صحيحة");
      } else if (error.code === "auth/email-already-in-use") {
        Alert.alert("خطأ", "البريد الإلكتروني مستخدم بالفعل");
      } else {
        Alert.alert("خطأ", error.message || "فشل تحديث البريد الإلكتروني");
      }
    } finally {
      setLoading(false);
    }
  };

  // Update password
  const updateUserPassword = async () => {
    if (!currentPassword) {
      Alert.alert("تنبيه", "الرجاء إدخال كلمة المرور الحالية");
      return;
    }
    if (!validatePassword(newPassword)) return;
    if (!validateConfirmPassword(confirmPassword)) return;
    if (!currentUser) return;

    setLoading(true);
    try {
      // Re-authenticate user
      const credential = EmailAuthProvider.credential(
        currentUser.email!,
        currentPassword,
      );
      await reauthenticateWithCredential(currentUser, credential);

      // Update password
      await updatePassword(currentUser, newPassword);

      Alert.alert("نجاح", "تم تحديث كلمة المرور بنجاح");
      setIsEditingPassword(false);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (error: any) {
      if (error.code === "auth/wrong-password") {
        Alert.alert("خطأ", "كلمة المرور الحالية غير صحيحة");
      } else {
        Alert.alert("خطأ", error.message || "فشل تحديث كلمة المرور");
      }
    } finally {
      setLoading(false);
    }
  };

  // Cancel editing
  const cancelEditing = (type: string) => {
    if (type === "name") {
      setDisplayName(currentUser?.displayName || "");
      setDisplayNameError("");
      setIsEditingName(false);
    } else if (type === "email") {
      setEmail(currentUser?.email || "");
      setEmailError("");
      setCurrentPassword("");
      setIsEditingEmail(false);
    } else if (type === "password") {
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setNewPasswordError("");
      setConfirmPasswordError("");
      setIsEditingPassword(false);
    }
  };

  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
      <SafeAreaView style={styles.container}>
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={styles.keyboardAvoidingView}
        >
          <ScrollView
            contentContainerStyle={styles.scrollViewContent}
            showsVerticalScrollIndicator={false}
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
              <Text style={styles.headerTitle}>تعديل الملف الشخصي</Text>
              <View style={styles.placeholder} />
            </View>

            {/* Profile Image */}
            <View style={styles.imageContainer}>
              <TouchableOpacity
                onPress={showImagePickerOptions}
                disabled={uploadingImage}
              >
                {uploadingImage ? (
                  <View style={styles.imagePlaceholder}>
                    <ActivityIndicator
                      size="large"
                      color={Colors.dark.accent}
                    />
                  </View>
                ) : photoURL ? (
                  <Image
                    source={{ uri: photoURL }}
                    style={styles.profileImage}
                  />
                ) : (
                  <LinearGradient
                    colors={[Colors.dark.accent, Colors.dark.background]}
                    style={styles.imagePlaceholder}
                  >
                    <Ionicons name="camera" size={40} color="#fff" />
                  </LinearGradient>
                )}
                <View style={styles.editIcon}>
                  <Ionicons name="camera" size={16} color="#fff" />
                </View>
              </TouchableOpacity>
              <Text style={styles.changePhotoText}>تغيير الصورة الشخصية</Text>
            </View>

            {/* Display Name Section */}
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Ionicons
                  name="person-outline"
                  size={22}
                  color={Colors.dark.accent}
                />
                <Text style={styles.sectionTitle}>الاسم الكامل</Text>
              </View>

              {isEditingName ? (
                <View style={styles.editContainer}>
                  <TextInput
                    style={[
                      styles.input,
                      displayNameError ? styles.inputError : null,
                    ]}
                    placeholder="الاسم الكامل"
                    placeholderTextColor={Colors.dark.textTertiary}
                    value={displayName}
                    onChangeText={handleDisplayNameChange}
                    textAlign="right"
                  />
                  {displayNameError ? (
                    <Text style={styles.errorText}>{displayNameError}</Text>
                  ) : null}
                  <View style={styles.buttonRow}>
                    <TouchableOpacity
                      style={[styles.actionButton, styles.cancelButton]}
                      onPress={() => cancelEditing("name")}
                    >
                      <Text style={styles.cancelButtonText}>إلغاء</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[styles.actionButton, styles.saveButton]}
                      onPress={updateDisplayName}
                      disabled={loading}
                    >
                      {loading ? (
                        <ActivityIndicator color="#fff" size="small" />
                      ) : (
                        <Text style={styles.saveButtonText}>حفظ</Text>
                      )}
                    </TouchableOpacity>
                  </View>
                </View>
              ) : (
                <TouchableOpacity
                  style={styles.infoRow}
                  onPress={() => setIsEditingName(true)}
                >
                  <Text style={styles.infoLabel}>الاسم</Text>
                  <Text style={styles.infoValue}>
                    {displayName || "غير محدد"}
                  </Text>
                  <Ionicons
                    name="chevron-forward"
                    size={20}
                    color={Colors.dark.textSecondary}
                  />
                </TouchableOpacity>
              )}
            </View>

            {/* Email Section */}
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Ionicons
                  name="mail-outline"
                  size={22}
                  color={Colors.dark.accent}
                />
                <Text style={styles.sectionTitle}>البريد الإلكتروني</Text>
              </View>

              {isEditingEmail ? (
                <View style={styles.editContainer}>
                  <TextInput
                    style={[
                      styles.input,
                      emailError ? styles.inputError : null,
                    ]}
                    placeholder="البريد الإلكتروني"
                    placeholderTextColor={Colors.dark.textTertiary}
                    value={email}
                    onChangeText={handleEmailChange}
                    autoCapitalize="none"
                    keyboardType="email-address"
                    textAlign="right"
                  />
                  {emailError ? (
                    <Text style={styles.errorText}>{emailError}</Text>
                  ) : null}
                  <TextInput
                    style={styles.input}
                    placeholder="كلمة المرور الحالية"
                    placeholderTextColor={Colors.dark.textTertiary}
                    value={currentPassword}
                    onChangeText={setCurrentPassword}
                    secureTextEntry
                    textAlign="right"
                  />
                  {currentPasswordError ? (
                    <Text style={styles.errorText}>{currentPasswordError}</Text>
                  ) : null}
                  <View style={styles.buttonRow}>
                    <TouchableOpacity
                      style={[styles.actionButton, styles.cancelButton]}
                      onPress={() => cancelEditing("email")}
                    >
                      <Text style={styles.cancelButtonText}>إلغاء</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[styles.actionButton, styles.saveButton]}
                      onPress={updateEmailAddress}
                      disabled={loading}
                    >
                      {loading ? (
                        <ActivityIndicator color="#fff" size="small" />
                      ) : (
                        <Text style={styles.saveButtonText}>حفظ</Text>
                      )}
                    </TouchableOpacity>
                  </View>
                </View>
              ) : (
                <TouchableOpacity
                  style={styles.infoRow}
                  onPress={() => setIsEditingEmail(true)}
                >
                  <Text style={styles.infoLabel}>البريد</Text>
                  <Text style={styles.infoValue}>{email}</Text>
                  <Ionicons
                    name="chevron-forward"
                    size={20}
                    color={Colors.dark.textSecondary}
                  />
                </TouchableOpacity>
              )}
            </View>

            {/* Password Section */}
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Ionicons
                  name="lock-closed-outline"
                  size={22}
                  color={Colors.dark.accent}
                />
                <Text style={styles.sectionTitle}>كلمة المرور</Text>
              </View>

              {isEditingPassword ? (
                <View style={styles.editContainer}>
                  <TextInput
                    style={styles.input}
                    placeholder="كلمة المرور الحالية"
                    placeholderTextColor={Colors.dark.textTertiary}
                    value={currentPassword}
                    onChangeText={setCurrentPassword}
                    secureTextEntry
                    textAlign="right"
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
                    secureTextEntry
                    textAlign="right"
                  />
                  {newPasswordError ? (
                    <Text style={styles.errorText}>{newPasswordError}</Text>
                  ) : null}
                  <TextInput
                    style={[
                      styles.input,
                      confirmPasswordError ? styles.inputError : null,
                    ]}
                    placeholder="تأكيد كلمة المرور الجديدة"
                    placeholderTextColor={Colors.dark.textTertiary}
                    value={confirmPassword}
                    onChangeText={handleConfirmPasswordChange}
                    secureTextEntry
                    textAlign="right"
                  />
                  {confirmPasswordError ? (
                    <Text style={styles.errorText}>{confirmPasswordError}</Text>
                  ) : null}
                  <View style={styles.buttonRow}>
                    <TouchableOpacity
                      style={[styles.actionButton, styles.cancelButton]}
                      onPress={() => cancelEditing("password")}
                    >
                      <Text style={styles.cancelButtonText}>إلغاء</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[styles.actionButton, styles.saveButton]}
                      onPress={updateUserPassword}
                      disabled={loading}
                    >
                      {loading ? (
                        <ActivityIndicator color="#fff" size="small" />
                      ) : (
                        <Text style={styles.saveButtonText}>حفظ</Text>
                      )}
                    </TouchableOpacity>
                  </View>
                </View>
              ) : (
                <TouchableOpacity
                  style={styles.infoRow}
                  onPress={() => setIsEditingPassword(true)}
                >
                  <Text style={styles.infoLabel}>كلمة المرور</Text>
                  <Text style={styles.infoValue}>********</Text>
                  <Ionicons
                    name="chevron-forward"
                    size={20}
                    color={Colors.dark.textSecondary}
                  />
                </TouchableOpacity>
              )}
            </View>

            {/* Note about email/password change */}
            <Text style={styles.noteText}>
              ملاحظة: تغيير البريد الإلكتروني أو كلمة المرور يتطلب إدخال كلمة
              المرور الحالية
            </Text>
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
  imageContainer: {
    alignItems: "center",
    marginVertical: spacing.xl,
  },
  profileImage: {
    width: 120,
    height: 120,
    borderRadius: 60,
  },
  imagePlaceholder: {
    width: 120,
    height: 120,
    borderRadius: 60,
    justifyContent: "center",
    alignItems: "center",
  },
  editIcon: {
    position: "absolute",
    bottom: 0,
    right: 10,
    backgroundColor: Colors.dark.accent,
    borderRadius: 20,
    padding: 8,
    borderWidth: 2,
    borderColor: Colors.dark.background,
  },
  changePhotoText: {
    fontSize: fontSize.sm,
    color: Colors.dark.accent,
    marginTop: spacing.sm,
  },
  section: {
    marginHorizontal: spacing.lg,
    marginBottom: spacing.lg,
    backgroundColor: Colors.dark.surface,
    borderRadius: scale(12),
    padding: spacing.md,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    marginBottom: spacing.md,
    paddingBottom: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: Colors.dark.border,
  },
  sectionTitle: {
    fontSize: fontSize.md,
    fontWeight: "600",
    color: Colors.dark.text,
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: spacing.sm,
  },
  infoLabel: {
    fontSize: fontSize.sm,
    color: Colors.dark.textSecondary,
    width: 80,
  },
  infoValue: {
    flex: 1,
    fontSize: fontSize.md,
    color: Colors.dark.text,
    textAlign: "right",
  },
  editContainer: {
    marginTop: spacing.sm,
  },
  input: {
    backgroundColor: Colors.dark.background,
    borderRadius: scale(8),
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    fontSize: fontSize.md,
    color: Colors.dark.text,
    marginBottom: spacing.sm,
    borderWidth: 1,
    borderColor: Colors.dark.border,
    textAlign: "right",
  },
  inputError: {
    borderColor: "#FF4444",
  },
  errorText: {
    color: "#FF4444",
    fontSize: fontSize.sm,
    marginBottom: spacing.sm,
    textAlign: "right",
  },
  buttonRow: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  actionButton: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: scale(8),
    minWidth: 80,
    alignItems: "center",
  },
  saveButton: {
    backgroundColor: Colors.dark.accent,
  },
  saveButtonText: {
    color: "#fff",
    fontSize: fontSize.sm,
    fontWeight: "600",
  },
  cancelButton: {
    backgroundColor: Colors.dark.border,
  },
  cancelButtonText: {
    color: Colors.dark.textSecondary,
    fontSize: fontSize.sm,
  },
  noteText: {
    fontSize: fontSize.sm,
    color: Colors.dark.textTertiary,
    textAlign: "center",
    marginHorizontal: spacing.lg,
    marginTop: spacing.md,
  },
});
