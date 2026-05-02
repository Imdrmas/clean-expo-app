import React, { useRef } from "react";
import { StyleSheet, View } from "react-native";
import {
    BannerAd,
    BannerAdSize,
    TestIds,
} from "react-native-google-mobile-ads";

const adUnitId = __DEV__
  ? TestIds.BANNER // ✅ test ads in development
  : "ca-app-pub-7401879888732563/3697551514"; // ✅ your real ad

export default function BannerAd4() {
  const bannerRef = useRef<BannerAd>(null);

  return (
    <View style={styles.container}>
      <BannerAd
        ref={bannerRef}
        unitId={adUnitId}
        size={BannerAdSize.LARGE_BANNER}
        requestOptions={{
          requestNonPersonalizedAdsOnly: true,
        }}
        // ✅ Events (important for debugging)
        onAdLoaded={() => {
          console.log("✅ Ad loaded");
        }}
        onAdFailedToLoad={(error) => {
          console.log("❌ Ad failed to load:", error);

          // 🔁 Retry after 3 seconds
          setTimeout(() => {
            bannerRef.current?.load();
          }, 3000);
        }}
        onAdOpened={() => {
          console.log("📱 Ad opened");
        }}
        onAdClosed={() => {
          console.log("🔒 Ad closed");
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    marginVertical: 12,
  },
});
