// AdMobService.tsx - Using Rewarded Ad (not Rewarded Interstitial)
import React, { useState } from "react";
import { Platform, ToastAndroid } from "react-native";
import mobileAds, {
  AdEventType,
  BannerAd,
  BannerAdSize,
  InterstitialAd,
  RewardedAd,
  RewardedAdEventType,
  TestIds,
} from "react-native-google-mobile-ads";

// Initialize AdMob
mobileAds().setRequestConfiguration({
  testDeviceIdentifiers: ["ca-app-pub-7401879888732563~5010633188"],
});
mobileAds().initialize();

// Ad Unit IDs
const AD_UNITS = {
  ANDROID: {
    BANNER: "ca-app-pub-7401879888732563/3697551514",
    INTERSTITIAL: "ca-app-pub-7401879888732563/7309493464",
    REWARDED: "ca-app-pub-7401879888732563/7384058810",
  },
  IOS: {
    BANNER: "ios-ad-unit-id",
    INTERSTITIAL: "ios-ad-unit-id",
    REWARDED: "ios-rewarded-ad-unit-id",
  },
};

function BannerAdWithErrorBoundary({
  unitId,
  size,
  requestOptions,
}: {
  unitId: string;
  size: BannerAdSize;
  requestOptions: any;
}) {
  const [show, setShow] = useState(true);
  if (!show) return null;
  return (
    <BannerAd
      unitId={unitId}
      size={size}
      requestOptions={requestOptions}
      onAdFailedToLoad={() => setShow(false)}
    />
  );
}

export class AdmobService {
  private interstitialAd: InterstitialAd | null = null;
  private adsEnabled = true;
  private lastInterstitialShownAt = 0;
  private readonly interstitialCooldownMs = 90 * 1000;
  private readonly interstitialDisplayChance = 0.35;
  private currentRewardedAd: RewardedAd | null = null;
  private isRewardedAdLoading = false;

  private shouldShowInterstitial(chance?: number): boolean {
    if (!this.adsEnabled) return false;
    const now = Date.now();
    const activeChance =
      typeof chance === "number" && chance >= 0 && chance <= 1
        ? chance
        : this.interstitialDisplayChance;
    const isInCooldown =
      now - this.lastInterstitialShownAt < this.interstitialCooldownMs;
    if (isInCooldown) return false;
    return Math.random() < activeChance;
  }

  private getAdUnitId(adType: "BANNER" | "INTERSTITIAL" | "REWARDED"): string {
    const platform = Platform.OS === "android" ? "ANDROID" : "IOS";
    if (__DEV__) {
      if (adType === "BANNER") return TestIds.BANNER;
      if (adType === "INTERSTITIAL") return TestIds.INTERSTITIAL;
      if (adType === "REWARDED") return TestIds.REWARDED;
    }
    return AD_UNITS[platform][adType];
  }

  /**
   * Show a rewarded ad for download
   * User must OPT IN to watch (this is Rewarded, not Rewarded Interstitial)
   */
  async showRewardedAd(): Promise<{
    rewarded: boolean;
    rewardType?: string;
    rewardAmount?: number;
  }> {
    if (!this.adsEnabled) return { rewarded: false };

    return new Promise((resolve) => {
      const adUnitId = this.getAdUnitId("REWARDED");
      const rewardedAd = RewardedAd.createForAdRequest(adUnitId, {
        requestNonPersonalizedAdsOnly: false,
        keywords: ["music", "entertainment", "songs", "download"],
      });

      let rewardGiven = false;
      let rewardType: string | undefined;
      let rewardAmount: number | undefined;
      let resolved = false;
      let timeoutId: ReturnType<typeof setTimeout>;

      timeoutId = setTimeout(() => {
        if (!resolved) {
          resolved = true;
          console.log("⏰ Rewarded ad loading timeout");
          unsubscribeReward();
          unsubscribeClosed();
          unsubscribeError();
          unsubscribeLoaded();
          resolve({ rewarded: false });
        }
      }, 15000);

      const onReward = (reward: { type: string; amount: number }) => {
        rewardGiven = true;
        rewardType = reward.type;
        rewardAmount = reward.amount;
        console.log(`💰 Reward earned: ${reward.amount} ${reward.type}`);
      };

      const unsubscribeReward = rewardedAd.addAdEventListener(
        RewardedAdEventType.EARNED_REWARD,
        onReward,
      );

      const unsubscribeClosed = rewardedAd.addAdEventListener(
        AdEventType.CLOSED,
        () => {
          if (!resolved) {
            resolved = true;
            clearTimeout(timeoutId);
            unsubscribeReward();
            unsubscribeClosed();
            unsubscribeError();
            unsubscribeLoaded();
            console.log(`📢 Ad closed, reward given: ${rewardGiven}`);
            resolve({ rewarded: rewardGiven, rewardType, rewardAmount });
          }
        },
      );

      const unsubscribeError = rewardedAd.addAdEventListener(
        AdEventType.ERROR,
        (error) => {
          if (!resolved) {
            resolved = true;
            clearTimeout(timeoutId);
            this.handleAdError("REWARDED", error);
            unsubscribeReward();
            unsubscribeClosed();
            unsubscribeError();
            unsubscribeLoaded();
            resolve({ rewarded: false });
          }
        },
      );

      const unsubscribeLoaded = rewardedAd.addAdEventListener(
        RewardedAdEventType.LOADED,
        () => {
          console.log("✅ Rewarded ad loaded, showing...");
          rewardedAd.show();
        },
      );

      rewardedAd.load();
    });
  }

  /**
   * Preload a rewarded ad for faster display
   */
  async preloadRewardedAd(): Promise<void> {
    if (!this.adsEnabled || this.isRewardedAdLoading) return;

    try {
      this.isRewardedAdLoading = true;
      const adUnitId = this.getAdUnitId("REWARDED");
      this.currentRewardedAd = RewardedAd.createForAdRequest(adUnitId, {
        requestNonPersonalizedAdsOnly: false,
        keywords: ["music", "entertainment", "songs", "download"],
      });

      this.currentRewardedAd.load();
      console.log("🎬 Preloading rewarded ad...");

      this.currentRewardedAd.addAdEventListener(
        RewardedAdEventType.LOADED,
        () => {
          console.log("✅ Rewarded ad preloaded successfully");
          this.isRewardedAdLoading = false;
        },
      );

      this.currentRewardedAd.addAdEventListener(AdEventType.ERROR, (error) => {
        console.error("❌ Failed to preload rewarded ad:", error);
        this.isRewardedAdLoading = false;
      });
    } catch (error) {
      console.error("Error preloading rewarded ad:", error);
      this.isRewardedAdLoading = false;
    }
  }

  /**
   * Show preloaded rewarded ad
   */
  async showPreloadedRewardedAd(): Promise<boolean> {
    return new Promise((resolve) => {
      if (!this.currentRewardedAd) {
        console.log("No preloaded rewarded ad available, loading new one");
        this.showRewardedAd().then((result) => resolve(result.rewarded));
        return;
      }

      let rewardGiven = false;
      let resolved = false;
      let timeoutId: ReturnType<typeof setTimeout>;

      timeoutId = setTimeout(() => {
        if (!resolved) {
          resolved = true;
          console.log("⏰ Preloaded rewarded ad timeout");
          resolve(false);
        }
      }, 15000);

      const unsubscribeReward = this.currentRewardedAd.addAdEventListener(
        RewardedAdEventType.EARNED_REWARD,
        () => {
          rewardGiven = true;
          console.log("💰 Reward earned from preloaded ad");
        },
      );

      const unsubscribeClosed = this.currentRewardedAd.addAdEventListener(
        AdEventType.CLOSED,
        () => {
          if (!resolved) {
            resolved = true;
            clearTimeout(timeoutId);
            unsubscribeReward();
            unsubscribeClosed();
            console.log(`📢 Preloaded ad closed, reward given: ${rewardGiven}`);
            resolve(rewardGiven);
            this.preloadRewardedAd();
          }
        },
      );

      const unsubscribeError = this.currentRewardedAd.addAdEventListener(
        AdEventType.ERROR,
        (error) => {
          if (!resolved) {
            resolved = true;
            clearTimeout(timeoutId);
            this.handleAdError("REWARDED", error);
            unsubscribeReward();
            unsubscribeClosed();
            unsubscribeError();
            console.log("❌ Preloaded ad error");
            resolve(false);
          }
        },
      );

      this.currentRewardedAd.show();
    });
  }

  /**
   * Handle download with rewarded ad (user opts in)
   */
  async handleDownloadWithRewardedAd(): Promise<boolean> {
    try {
      console.log("🎬 User requested download - showing rewarded ad...");
      ToastAndroid.show("شاهد الإعلان للحصول على التحميل", ToastAndroid.SHORT);

      const rewardEarned = await this.showPreloadedRewardedAd();

      if (rewardEarned) {
        ToastAndroid.show(
          "شكراً لمشاهدة الإعلان! يمكنك الآن تحميل الأغنية",
          ToastAndroid.LONG,
        );
        return true;
      } else {
        ToastAndroid.show(
          "لم يتم مشاهدة الإعلان بالكامل، حاول مرة أخرى",
          ToastAndroid.SHORT,
        );
        return false;
      }
    } catch (error) {
      console.error("Error in handleDownloadWithRewardedAd:", error);
      ToastAndroid.show(
        "حدث خطأ في عرض الإعلان، حاول مرة أخرى",
        ToastAndroid.SHORT,
      );
      return false;
    }
  }

  private getBannerSize(size: BannerAdSize | string): BannerAdSize {
    return BannerAdSize.ANCHORED_ADAPTIVE_BANNER;
  }

  async showInterstitialAd(chance?: number): Promise<boolean> {
    return new Promise((resolve) => {
      try {
        if (!this.shouldShowInterstitial(chance)) {
          resolve(false);
          return;
        }

        const adUnitId = this.getAdUnitId("INTERSTITIAL");
        const interstitial = InterstitialAd.createForAdRequest(adUnitId, {
          requestNonPersonalizedAdsOnly: false,
          keywords: ["music", "app", "entertainment"],
        });

        let adLoaded = false;
        const unsubscribe = interstitial.addAdEventListener(
          AdEventType.LOADED,
          () => {
            adLoaded = true;
            interstitial.show();
          },
        );

        interstitial.addAdEventListener(AdEventType.ERROR, (error) => {
          this.handleAdError("INTERSTITIAL", error);
          unsubscribe();
          resolve(false);
        });

        interstitial.addAdEventListener(AdEventType.CLOSED, () => {
          unsubscribe();
          if (adLoaded) this.lastInterstitialShownAt = Date.now();
          resolve(adLoaded);
        });

        interstitial.load();
      } catch (error) {
        console.error("Error in showInterstitialAd:", error);
        resolve(false);
      }
    });
  }

  preloadInterstitialAd(): void {
    if (!this.adsEnabled) return;
    try {
      const adUnitId = this.getAdUnitId("INTERSTITIAL");
      this.interstitialAd = InterstitialAd.createForAdRequest(adUnitId, {
        requestNonPersonalizedAdsOnly: false,
      });
      this.interstitialAd.load();
    } catch (error) {
      console.error("Error preloading interstitial:", error);
    }
  }

  async showPreloadedInterstitial(): Promise<boolean> {
    if (!this.adsEnabled || !this.interstitialAd) return false;
    return new Promise((resolve) => {
      let adShown = false;
      const unsubscribe = this.interstitialAd!.addAdEventListener(
        AdEventType.LOADED,
        () => {
          adShown = true;
          this.interstitialAd!.show();
        },
      );
      this.interstitialAd!.addAdEventListener(AdEventType.CLOSED, () => {
        unsubscribe();
        resolve(adShown);
        this.interstitialAd?.load();
      });
      this.interstitialAd!.addAdEventListener(AdEventType.ERROR, (error) => {
        this.handleAdError("INTERSTITIAL", error);
        unsubscribe();
        resolve(false);
      });
    });
  }

  /**
   * Create a banner ad component
   */
  createBannerAd(
    bannerSize: BannerAdSize = BannerAdSize.ANCHORED_ADAPTIVE_BANNER,
    position: "top" | "bottom" = "bottom",
  ): React.ReactElement | null {
    if (!this.adsEnabled) {
      return null;
    }

    const bannerSizeValue = this.getBannerSize(bannerSize);

    return (
      <BannerAdWithErrorBoundary
        unitId={this.getAdUnitId("BANNER")}
        size={bannerSizeValue}
        requestOptions={{
          requestNonPersonalizedAdsOnly: false,
          keywords: ["music", "entertainment", "songs"],
        }}
      />
    );
  }

  setAdsEnabled(enabled: boolean): void {
    this.adsEnabled = enabled;
    if (!enabled) {
      this.interstitialAd = null;
      this.currentRewardedAd = null;
    }
  }

  hideAllAds(): void {
    this.setAdsEnabled(false);
  }

  showAllAds(): void {
    this.setAdsEnabled(true);
  }

  isAdsEnabled(): boolean {
    return this.adsEnabled;
  }

  private handleAdError(adType: string, error: any): void {
    console.error(`${adType} Ad Error:`, error);
  }

  getAvailableBannerSizes(): Record<string, BannerAdSize> {
    return {
      BANNER: BannerAdSize.BANNER,
      LARGE_BANNER: BannerAdSize.LARGE_BANNER,
      MEDIUM_RECTANGLE: BannerAdSize.MEDIUM_RECTANGLE,
      FULL_BANNER: BannerAdSize.FULL_BANNER,
      LEADERBOARD: BannerAdSize.LEADERBOARD,
      ADAPTIVE_BANNER: BannerAdSize.ANCHORED_ADAPTIVE_BANNER,
    };
  }
}

export const admobService = new AdmobService();
