// services/AuthService.ts
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as WebBrowser from "expo-web-browser";
import {
  createUserWithEmailAndPassword,
  EmailAuthProvider,
  GoogleAuthProvider,
  onAuthStateChanged,
  reauthenticateWithCredential,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithCredential,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateEmail,
  updatePassword,
  updateProfile,
  User,
} from "firebase/auth";
import { get, getDatabase, ref } from "firebase/database";
import { auth } from "../config/firebase";

WebBrowser.maybeCompleteAuthSession();

export interface UserData {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
  phoneNumber: string | null;
  emailVerified: boolean;
  createdAt?: number;
  lastLoginAt?: number;
}

export interface AuthResponse {
  success: boolean;
  user?: UserData;
  error?: string;
}

class AuthService {
  private static instance: AuthService;
  private currentUser: User | null = null;
  private authListeners: ((user: User | null) => void)[] = [];

  private constructor() {
    // Listen to auth state changes
    onAuthStateChanged(auth, (user) => {
      this.currentUser = user;
      this.notifyListeners(user);
      this.saveUserToStorage(user);
    });
  }

  public static getInstance(): AuthService {
    if (!AuthService.instance) {
      AuthService.instance = new AuthService();
    }
    return AuthService.instance;
  }

  private notifyListeners(user: User | null) {
    this.authListeners.forEach((listener) => listener(user));
  }

  public onAuthStateChanged(listener: (user: User | null) => void) {
    this.authListeners.push(listener);
    return () => {
      this.authListeners = this.authListeners.filter((l) => l !== listener);
    };
  }

  private async saveUserToStorage(user: User | null) {
    if (user) {
      const userData: UserData = {
        uid: user.uid,
        email: user.email,
        displayName: user.displayName,
        photoURL: user.photoURL,
        phoneNumber: user.phoneNumber,
        emailVerified: user.emailVerified,
        createdAt: user.metadata.creationTime
          ? new Date(user.metadata.creationTime).getTime()
          : undefined,
        lastLoginAt: user.metadata.lastSignInTime
          ? new Date(user.metadata.lastSignInTime).getTime()
          : undefined,
      };
      await AsyncStorage.setItem("user_data", JSON.stringify(userData));
    } else {
      await AsyncStorage.removeItem("user_data");
    }
  }

  public async getStoredUser(): Promise<UserData | null> {
    try {
      const userData = await AsyncStorage.getItem("user_data");
      return userData ? JSON.parse(userData) : null;
    } catch (error) {
      console.error("Error getting stored user:", error);
      return null;
    }
  }

  // Google Sign-In for Web
  public async signInWithGoogleWeb(): Promise<AuthResponse> {
    try {
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      return this.handleAuthResult(result.user);
    } catch (error: any) {
      return {
        success: false,
        error: error.message || "Google Sign-In error",
      };
    }
  }

  // Sign in with Google Credential (for native)
  public async signInWithGoogleCredential(
    idToken: string,
  ): Promise<AuthResponse> {
    try {
      const credential = GoogleAuthProvider.credential(idToken);
      const userCredential = await signInWithCredential(auth, credential);
      return this.handleAuthResult(userCredential.user);
    } catch (error: any) {
      return {
        success: false,
        error: error.message || "Google Sign-In error",
      };
    }
  }

  // Sign in with Email and Password
  public async signInWithEmail(
    email: string,
    password: string,
  ): Promise<AuthResponse> {
    try {
      const userCredential = await signInWithEmailAndPassword(
        auth,
        email,
        password,
      );
      return this.handleAuthResult(userCredential.user);
    } catch (error: any) {
      console.error("Email Sign-In error:", error);
      let errorMessage = "فشل تسجيل الدخول";
      switch (error.code) {
        case "auth/user-not-found":
          errorMessage = "المستخدم غير موجود";
          break;
        case "auth/wrong-password":
          errorMessage = "كلمة المرور غير صحيحة";
          break;
        case "auth/invalid-email":
          errorMessage = "البريد الإلكتروني غير صالح";
          break;
        case "auth/user-disabled":
          errorMessage = "تم تعطيل هذا الحساب";
          break;
        case "auth/too-many-requests":
          errorMessage = "محاولات كثيرة جداً. حاول لاحقاً";
          break;
      }
      return {
        success: false,
        error: errorMessage,
      };
    }
  }

  // Create new user with Email and Password
  public async signUpWithEmail(
    email: string,
    password: string,
    displayName?: string,
  ): Promise<AuthResponse> {
    try {
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        email,
        password,
      );

      // Update profile with display name
      if (displayName && userCredential.user) {
        await updateProfile(userCredential.user, { displayName });
      }

      // Send email verification
      await sendEmailVerification(userCredential.user);

      return this.handleAuthResult(userCredential.user);
    } catch (error: any) {
      console.error("Email Sign-Up error:", error);
      let errorMessage = "فشل إنشاء الحساب";
      switch (error.code) {
        case "auth/email-already-in-use":
          errorMessage = "البريد الإلكتروني مستخدم بالفعل";
          break;
        case "auth/invalid-email":
          errorMessage = "البريد الإلكتروني غير صالح";
          break;
        case "auth/weak-password":
          errorMessage = "كلمة المرور ضعيفة جداً";
          break;
      }
      return {
        success: false,
        error: errorMessage,
      };
    }
  }

  // Send email verification
  public async sendVerificationEmail(): Promise<boolean> {
    try {
      if (auth.currentUser) {
        await sendEmailVerification(auth.currentUser);
        return true;
      }
      return false;
    } catch (error) {
      console.error("Send verification email error:", error);
      return false;
    }
  }

  // Send password reset email
  public async sendPasswordReset(email: string): Promise<boolean> {
    try {
      await sendPasswordResetEmail(auth, email);
      return true;
    } catch (error) {
      console.error("Send password reset error:", error);
      return false;
    }
  }

  // Update user profile
  public async updateUserProfile(
    displayName?: string,
    photoURL?: string,
  ): Promise<boolean> {
    try {
      if (auth.currentUser) {
        const updates: any = {};
        if (displayName) updates.displayName = displayName;
        if (photoURL) updates.photoURL = photoURL;
        await updateProfile(auth.currentUser, updates);
        return true;
      }
      return false;
    } catch (error) {
      console.error("Update profile error:", error);
      return false;
    }
  }

  // Update email
  public async updateUserEmail(
    newEmail: string,
    password: string,
  ): Promise<AuthResponse> {
    try {
      if (!auth.currentUser) {
        return { success: false, error: "No user logged in" };
      }

      // Re-authenticate user
      const credential = EmailAuthProvider.credential(
        auth.currentUser.email!,
        password,
      );
      await reauthenticateWithCredential(auth.currentUser, credential);

      // Update email
      await updateEmail(auth.currentUser, newEmail);
      await this.sendVerificationEmail();

      return { success: true };
    } catch (error: any) {
      console.error("Update email error:", error);
      return {
        success: false,
        error: error.message || "Failed to update email",
      };
    }
  }

  // Update password
  public async updateUserPassword(
    currentPassword: string,
    newPassword: string,
  ): Promise<AuthResponse> {
    try {
      if (!auth.currentUser) {
        return { success: false, error: "No user logged in" };
      }

      // Re-authenticate user
      const credential = EmailAuthProvider.credential(
        auth.currentUser.email!,
        currentPassword,
      );
      await reauthenticateWithCredential(auth.currentUser, credential);

      // Update password
      await updatePassword(auth.currentUser, newPassword);

      return { success: true };
    } catch (error: any) {
      console.error("Update password error:", error);
      return {
        success: false,
        error: error.message || "Failed to update password",
      };
    }
  }

  // Sign out
  public async signOut(): Promise<boolean> {
    try {
      await signOut(auth);
      return true;
    } catch (error) {
      console.error("Sign out error:", error);
      return false;
    }
  }

  // Get current user
  public getCurrentUser(): User | null {
    return auth.currentUser;
  }

  // Get current user data
  public getCurrentUserData(): UserData | null {
    const user = auth.currentUser;
    if (!user) return null;

    return {
      uid: user.uid,
      email: user.email,
      displayName: user.displayName,
      photoURL: user.photoURL,
      phoneNumber: user.phoneNumber,
      emailVerified: user.emailVerified,
    };
  }

  // Check if user is logged in
  public isLoggedIn(): boolean {
    return auth.currentUser !== null;
  }

  // Delete account
  public async deleteAccount(password?: string): Promise<AuthResponse> {
    try {
      const user = auth.currentUser;
      if (!user) {
        return { success: false, error: "No user logged in" };
      }

      // If email user, re-authenticate first
      if (
        user.email &&
        password &&
        user.providerData[0]?.providerId === "password"
      ) {
        const credential = EmailAuthProvider.credential(user.email, password);
        await reauthenticateWithCredential(user, credential);
      }

      await user.delete();
      return { success: true };
    } catch (error: any) {
      console.error("Delete account error:", error);
      return {
        success: false,
        error: error.message || "Failed to delete account",
      };
    }
  }

  // Refresh token
  public async refreshToken(): Promise<boolean> {
    try {
      const user = auth.currentUser;
      if (user) {
        await user.getIdToken(true);
        return true;
      }
      return false;
    } catch (error) {
      console.error("Refresh token error:", error);
      return false;
    }
  }

  private handleAuthResult(user: User): AuthResponse {
    const userData: UserData = {
      uid: user.uid,
      email: user.email,
      displayName: user.displayName,
      photoURL: user.photoURL,
      phoneNumber: user.phoneNumber,
      emailVerified: user.emailVerified,
    };

    return {
      success: true,
      user: userData,
    };
  }
}

export const calculateTotalHours = (history: any): number => {
  if (!history) return 0;
  let totalSeconds = 0;
  Object.values(history).forEach((entry: any) => {
    if (entry.duration) totalSeconds += entry.duration;
  });
  return Math.round(totalSeconds / 3600); // convert seconds to hours
};

export const getUserStats = async (userId: string) => {
  const db = getDatabase();
  const favoritesRef = ref(db, `users/${userId}/favorites`);
  const playlistsRef = ref(db, `users/${userId}/playlists`);
  const historyRef = ref(db, `users/${userId}/listeningHistory`);

  const [favoritesSnap, playlistsSnap, historySnap] = await Promise.all([
    get(favoritesRef),
    get(playlistsRef),
    get(historyRef),
  ]);

  const favoriteSongs = favoritesSnap.exists()
    ? Object.keys(favoritesSnap.val()).length
    : 0;
  const playlists = playlistsSnap.exists()
    ? Object.keys(playlistsSnap.val()).length
    : 0;
  const listeningHours = historySnap.exists()
    ? calculateTotalHours(historySnap.val())
    : 0;

  return { favoriteSongs, playlists, listeningHours };
};

export default AuthService.getInstance();
