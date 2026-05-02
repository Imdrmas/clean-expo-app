import {
  BannerAd,
  BannerAdSize,
  TestIds,
} from "react-native-google-mobile-ads";

export default function AppBanner() {
  return (
    <BannerAd
      unitId={TestIds.BANNER}
      size={BannerAdSize.ANCHORED_ADAPTIVE_BANNER}
      onAdLoaded={() => console.log("✅ TEST LOADED")}
      onAdFailedToLoad={(e) => console.log("❌ TEST FAIL:", e)}
    />
  );
}
