// components/GoogleSignInWebView.tsx
import { GoogleAuthProvider, signInWithCredential } from "firebase/auth";
import React, { useState } from "react";
import {
    ActivityIndicator,
    Modal,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { WebView } from "react-native-webview";
import { auth } from "../../config/firebase";

interface GoogleSignInWebViewProps {
  visible: boolean;
  onClose: () => void;
  onSuccess: () => void;
  onError: (error: string) => void;
}

export default function GoogleSignInWebView({
  visible,
  onClose,
  onSuccess,
  onError,
}: GoogleSignInWebViewProps) {
  const [loading, setLoading] = useState(true);

  // Use Firebase's built-in sign-in page
  const getAuthUrl = () => {
    // Get the Firebase Auth emulator or production URL
    const apiKey = "AIzaSyDvdnu8ZS0FrB1pJsmBNqDL16-SQv5mHGc";
    const authDomain = "sudantunes-55e37.firebaseapp.com";

    // This URL triggers Firebase's OAuth flow
    return `https://${authDomain}/__/auth/action?apiKey=${apiKey}&mode=signIn&provider=google.com`;
  };

  const handleNavigationStateChange = async (navState: any) => {
    const { url } = navState;
    console.log("WebView URL:", url);

    // Look for Firebase redirect with id_token
    if (url.includes("id_token=")) {
      try {
        const idTokenMatch = url.match(/id_token=([^&]+)/);
        if (idTokenMatch && idTokenMatch[1]) {
          const idToken = decodeURIComponent(idTokenMatch[1]);
          const credential = GoogleAuthProvider.credential(idToken);
          await signInWithCredential(auth, credential);
          onSuccess();
          onClose();
        }
      } catch (error: any) {
        onError(error.message);
        onClose();
      }
    }

    // Handle Firebase redirect
    if (url.includes("firebaseapp.com/__/auth/iframe")) {
      // Still loading
    }
  };

  const authUrl = getAuthUrl();
  console.log("Loading Google Sign-In URL:", authUrl);

  return (
    <Modal visible={visible} animationType="slide">
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={onClose} style={styles.closeButton}>
            <Text style={styles.closeButtonText}>✕</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>تسجيل الدخول بحساب Google</Text>
        </View>

        {loading && (
          <View style={styles.loader}>
            <ActivityIndicator size="large" color="#DB4437" />
            <Text style={styles.loaderText}>جاري التحميل...</Text>
          </View>
        )}

        <WebView
          source={{ uri: authUrl }}
          onNavigationStateChange={handleNavigationStateChange}
          onLoadStart={() => setLoading(true)}
          onLoadEnd={() => setLoading(false)}
          onError={(error) => {
            console.error("WebView error:", error);
            setLoading(false);
            onError("فشل تحميل صفحة تسجيل الدخول");
          }}
          javaScriptEnabled={true}
          domStorageEnabled={true}
          startInLoadingState={true}
          style={styles.webview}
        />
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingTop: 50,
    paddingHorizontal: 20,
    paddingBottom: 10,
    backgroundColor: "#f5f5f5",
    borderBottomWidth: 1,
    borderBottomColor: "#ddd",
  },
  closeButton: {
    padding: 10,
  },
  closeButtonText: {
    fontSize: 20,
    color: "#DB4437",
  },
  headerTitle: {
    flex: 1,
    textAlign: "center",
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
  },
  loader: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#fff",
    zIndex: 1,
  },
  loaderText: {
    marginTop: 10,
    fontSize: 14,
    color: "#666",
  },
  webview: {
    flex: 1,
  },
});
