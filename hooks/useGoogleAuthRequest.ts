import * as Google from "expo-auth-session/providers/google";
import { useCallback } from "react";
import { Platform } from "react-native";
import AuthService from "../services/AuthService";

export function useGoogleAuthRequest() {
  const [request, response, promptAsync] = Google.useAuthRequest({
    androidClientId: "YOUR_ANDROID_CLIENT_ID.apps.googleusercontent.com",
    iosClientId: "YOUR_IOS_CLIENT_ID.apps.googleusercontent.com",
    webClientId: "YOUR_WEB_CLIENT_ID.apps.googleusercontent.com",
  });

  // Call this to start Google sign-in
  const signIn = useCallback(async () => {
    if (Platform.OS === "web") {
      // Use web popup
      return await AuthService.signInWithGoogleWeb();
    } else {
      // Native: prompt user
      const result = await promptAsync();
      if (result.type === "success" && result.params.id_token) {
        return await AuthService.signInWithGoogleCredential(
          result.params.id_token,
        );
      } else {
        return { success: false, error: "Google Sign-In cancelled or failed" };
      }
    }
  }, [promptAsync]);

  return { request, response, signIn };
}
