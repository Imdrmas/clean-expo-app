import { Platform } from "react-native";
import { TestIds } from "react-native-google-mobile-ads";

const isAndroid = Platform.OS === "android";

export const AD_UNITS = {
  BANNER: __DEV__
    ? TestIds.BANNER
    : isAndroid
      ? "ca-app-pub-7401879888732563/3697551514"
      : "ios-banner-id",

  INTERSTITIAL: __DEV__
    ? TestIds.INTERSTITIAL
    : isAndroid
      ? "ca-app-pub-7401879888732563/7309493464"
      : "ios-interstitial-id",

  REWARDED: __DEV__
    ? TestIds.REWARDED
    : isAndroid
      ? "ca-app-pub-7401879888732563/7384058810"
      : "ios-rewarded-id",
};
