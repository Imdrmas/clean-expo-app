import mobileAds, {
    AdEventType,
    InterstitialAd,
    RewardedAd,
    RewardedAdEventType,
} from "react-native-google-mobile-ads";
import { AD_UNITS } from "./adUnits";

class AdManager {
  private interstitial: InterstitialAd | null = null;
  private rewarded: RewardedAd | null = null;

  async init() {
    await mobileAds().initialize();
    console.log("Ads initialized");
  }

  // ---------------- INTERSTITIAL ----------------
  loadInterstitial() {
    this.interstitial = InterstitialAd.createForAdRequest(
      AD_UNITS.INTERSTITIAL,
    );
    this.interstitial.load();
  }

  showInterstitial(): Promise<boolean> {
    return new Promise((resolve) => {
      if (!this.interstitial) return resolve(false);

      const ad = this.interstitial;

      const unsub = ad.addAdEventListener(AdEventType.CLOSED, () => {
        unsub();
        resolve(true);
        this.loadInterstitial(); // preload next
      });

      ad.addAdEventListener(AdEventType.ERROR, () => {
        unsub();
        resolve(false);
      });

      ad.show();
    });
  }

  // ---------------- REWARDED ----------------
  loadRewarded() {
    this.rewarded = RewardedAd.createForAdRequest(AD_UNITS.REWARDED);
    this.rewarded.load();
  }

  showRewarded(): Promise<boolean> {
    return new Promise((resolve) => {
      if (!this.rewarded) return resolve(false);

      const ad = this.rewarded;
      let rewarded = false;

      const unsubReward = ad.addAdEventListener(
        RewardedAdEventType.EARNED_REWARD,
        () => {
          rewarded = true;
        },
      );

      const unsubClose = ad.addAdEventListener(AdEventType.CLOSED, () => {
        unsubReward();
        unsubClose();
        resolve(rewarded);
        this.loadRewarded();
      });

      ad.show();
    });
  }
}

export const adManager = new AdManager();
