/**
 * AdManager — AppLovin MAX (react-native-applovin-max v9 API), with a safe mock mode.
 *
 * Mock mode (default): no ad SDK is imported, so the app runs in Expo Go and on any device
 * without crashing. Interstitials and rewarded videos are simulated by <MockAdOverlay />.
 *
 * Going live with AppLovin MAX (requires a development/production build, not Expo Go):
 *   1. npx expo install react-native-applovin-max
 *   2. Put your SDK key and ad unit IDs in AD_CONFIG below.
 *   3. In App.js, replace `AdManager.init()` with:
 *        import AppLovinMAX, { InterstitialAd, RewardedAd } from 'react-native-applovin-max';
 *        AdManager.init({ sdk: { AppLovinMAX, InterstitialAd, RewardedAd } });
 *   Passing the SDK in (instead of importing it here) keeps this file bundling cleanly
 *   whether or not the native module is installed.
 *
 * Public API (identical in mock and live mode, and it never throws):
 *   init({ sdk })                -> Promise<void>
 *   showInterstitial(placement)  -> Promise<boolean>  true if an ad was shown
 *   showRewarded(placement)      -> Promise<boolean>  true ONLY if the user earned the reward
 *   onLevelComplete(level)       -> Promise<boolean>  interstitial pacing: none in the first levels, then every N
 *   setAdsRemoved(removed)       -> void              after the "Remove Ads" purchase: no more interstitials
 *   setMockPresenter(fn)         -> unsubscribe function (used by <MockAdOverlay />)
 *   isShowingAd                  -> boolean
 */
import { Platform } from 'react-native';
import { INTERSTITIAL_EVERY_N_LEVELS, INTERSTITIAL_FREE_LEVELS, MONETIZATION_ENABLED } from '../constants/gameConfig';

export const AD_CONFIG = {
  SDK_KEY: 'YOUR_APPLOVIN_SDK_KEY',
  INTERSTITIAL_AD_UNIT_ID: Platform.select({
    android: 'YOUR_ANDROID_INTERSTITIAL_AD_UNIT_ID',
    ios: 'YOUR_IOS_INTERSTITIAL_AD_UNIT_ID',
    default: 'YOUR_ANDROID_INTERSTITIAL_AD_UNIT_ID',
  }),
  REWARDED_AD_UNIT_ID: Platform.select({
    android: 'YOUR_ANDROID_REWARDED_AD_UNIT_ID',
    ios: 'YOUR_IOS_REWARDED_AD_UNIT_ID',
    default: 'YOUR_ANDROID_REWARDED_AD_UNIT_ID',
  }),
  INTERSTITIAL_EVERY_N_LEVELS,
  INTERSTITIAL_FREE_LEVELS,
  MOCK_INTERSTITIAL_MS: 3000,
  MOCK_REWARDED_MS: 4000,
  // Safety net: if the SDK never reports the ad closed, resume the game anyway.
  SHOW_TIMEOUT_MS: 90000,
  MAX_RETRY_EXPONENT: 6, // reload backoff caps at 2^6 = 64 s
};

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

class AdManagerClass {
  constructor() {
    this.sdk = null;
    this.mode = 'mock'; // 'mock' | 'live'
    this.initPromise = null;
    this.isShowingAd = false;
    this.levelsSinceInterstitial = 0;
    this.adsRemoved = false;
    this.mockPresenter = null;

    this.interstitialRetry = 0;
    this.rewardedRetry = 0;
    this.pendingInterstitial = null; // resolve fn
    this.pendingRewarded = null; // { resolve, earned }
    this.showTimeout = null;
  }

  // ---------------------------------------------------------------- init

  init(options = {}) {
    if (this.initPromise) return this.initPromise;
    if (!MONETIZATION_ENABLED) {
      // Ads are switched off (gameConfig.MONETIZATION_ENABLED): never load an SDK.
      this.mode = 'mock';
      this.initPromise = Promise.resolve();
      return this.initPromise;
    }
    const { sdk } = options;
    const validSdk =
      sdk && sdk.AppLovinMAX && sdk.InterstitialAd && sdk.RewardedAd && typeof sdk.AppLovinMAX.initialize === 'function';
    if (!validSdk) {
      this.mode = 'mock';
      this.initPromise = Promise.resolve();
      return this.initPromise;
    }
    this.sdk = sdk;
    this.initPromise = this.initLive().catch(() => {
      // Initialization failed (no network, bad key...): fall back to mock so the game keeps working.
      this.mode = 'mock';
      this.sdk = null;
    });
    return this.initPromise;
  }

  async initLive() {
    const { AppLovinMAX } = this.sdk;
    await AppLovinMAX.initialize(AD_CONFIG.SDK_KEY);
    this.mode = 'live';
    this.attachInterstitialListeners();
    this.attachRewardedListeners();
    this.loadInterstitial();
    this.loadRewarded();
  }

  attachInterstitialListeners() {
    const { InterstitialAd } = this.sdk;
    InterstitialAd.addAdLoadedEventListener(() => {
      this.interstitialRetry = 0;
    });
    InterstitialAd.addAdLoadFailedEventListener(() => {
      this.interstitialRetry = Math.min(this.interstitialRetry + 1, AD_CONFIG.MAX_RETRY_EXPONENT);
      setTimeout(() => this.loadInterstitial(), 2 ** this.interstitialRetry * 1000);
    });
    InterstitialAd.addAdHiddenEventListener(() => {
      this.finishInterstitial(true);
      this.loadInterstitial();
    });
    InterstitialAd.addAdFailedToDisplayEventListener(() => {
      this.finishInterstitial(false);
      this.loadInterstitial();
    });
  }

  attachRewardedListeners() {
    const { RewardedAd } = this.sdk;
    RewardedAd.addAdLoadedEventListener(() => {
      this.rewardedRetry = 0;
    });
    RewardedAd.addAdLoadFailedEventListener(() => {
      this.rewardedRetry = Math.min(this.rewardedRetry + 1, AD_CONFIG.MAX_RETRY_EXPONENT);
      setTimeout(() => this.loadRewarded(), 2 ** this.rewardedRetry * 1000);
    });
    RewardedAd.addAdReceivedRewardEventListener(() => {
      if (this.pendingRewarded) this.pendingRewarded.earned = true;
    });
    RewardedAd.addAdHiddenEventListener(() => {
      this.finishRewarded();
      this.loadRewarded();
    });
    RewardedAd.addAdFailedToDisplayEventListener(() => {
      if (this.pendingRewarded) this.pendingRewarded.earned = false;
      this.finishRewarded();
      this.loadRewarded();
    });
  }

  loadInterstitial() {
    if (this.mode !== 'live') return;
    try {
      this.sdk.InterstitialAd.loadAd(AD_CONFIG.INTERSTITIAL_AD_UNIT_ID);
    } catch {
      // ignored: retried on next show
    }
  }

  loadRewarded() {
    if (this.mode !== 'live') return;
    try {
      this.sdk.RewardedAd.loadAd(AD_CONFIG.REWARDED_AD_UNIT_ID);
    } catch {
      // ignored: retried on next show
    }
  }

  armShowTimeout(onTimeout) {
    this.clearShowTimeout();
    this.showTimeout = setTimeout(onTimeout, AD_CONFIG.SHOW_TIMEOUT_MS);
  }

  clearShowTimeout() {
    if (this.showTimeout) clearTimeout(this.showTimeout);
    this.showTimeout = null;
  }

  finishInterstitial(shown) {
    this.clearShowTimeout();
    this.isShowingAd = false;
    const resolve = this.pendingInterstitial;
    this.pendingInterstitial = null;
    if (resolve) resolve(shown);
  }

  finishRewarded() {
    this.clearShowTimeout();
    this.isShowingAd = false;
    const pending = this.pendingRewarded;
    this.pendingRewarded = null;
    if (pending) pending.resolve(!!pending.earned);
  }

  // ---------------------------------------------------------------- mock

  setMockPresenter(presenter) {
    this.mockPresenter = presenter;
    return () => {
      if (this.mockPresenter === presenter) this.mockPresenter = null;
    };
  }

  presentMock(type, placement) {
    if (!MONETIZATION_ENABLED) return Promise.resolve(false);
    const durationMs = type === 'rewarded' ? AD_CONFIG.MOCK_REWARDED_MS : AD_CONFIG.MOCK_INTERSTITIAL_MS;
    if (!this.mockPresenter) {
      // No overlay mounted: simulate a short ad and grant the reward.
      this.isShowingAd = true;
      return delay(400).then(() => {
        this.isShowingAd = false;
        return true;
      });
    }
    return new Promise((resolve) => {
      this.isShowingAd = true;
      this.mockPresenter({
        type,
        placement,
        durationMs,
        onClose: (rewarded) => {
          this.isShowingAd = false;
          resolve(type === 'rewarded' ? !!rewarded : true);
        },
      });
    });
  }

  // ---------------------------------------------------------------- public API

  async showInterstitial(placement = 'level_complete') {
    if (!MONETIZATION_ENABLED || this.isShowingAd) return false;
    try {
      await this.init();
      if (this.mode !== 'live') return await this.presentMock('interstitial', placement);

      const { InterstitialAd } = this.sdk;
      const ready = await InterstitialAd.isAdReady(AD_CONFIG.INTERSTITIAL_AD_UNIT_ID);
      if (!ready) {
        this.loadInterstitial();
        return false;
      }
      return await new Promise((resolve) => {
        this.isShowingAd = true;
        this.pendingInterstitial = resolve;
        this.armShowTimeout(() => this.finishInterstitial(false));
        InterstitialAd.showAd(AD_CONFIG.INTERSTITIAL_AD_UNIT_ID, placement);
      });
    } catch {
      this.finishInterstitial(false);
      return false;
    }
  }

  async showRewarded(placement = 'powerup') {
    if (!MONETIZATION_ENABLED || this.isShowingAd) return false;
    try {
      await this.init();
      if (this.mode !== 'live') return await this.presentMock('rewarded', placement);

      const { RewardedAd } = this.sdk;
      const ready = await RewardedAd.isAdReady(AD_CONFIG.REWARDED_AD_UNIT_ID);
      if (!ready) {
        this.loadRewarded();
        return false;
      }
      return await new Promise((resolve) => {
        this.isShowingAd = true;
        this.pendingRewarded = { resolve, earned: false };
        this.armShowTimeout(() => this.finishRewarded());
        RewardedAd.showAd(AD_CONFIG.REWARDED_AD_UNIT_ID, placement);
      });
    } catch {
      this.finishRewarded();
      return false;
    }
  }

  /** "Remove Ads" purchase: interstitials stop. Rewarded ads stay available (the player chooses them). */
  setAdsRemoved(removed) {
    this.adsRemoved = !!removed;
  }

  /**
   * Call once per completed level with its number. New players see no interstitial during the first
   * INTERSTITIAL_FREE_LEVELS levels; after that one shows every INTERSTITIAL_EVERY_N_LEVELS completions.
   */
  async onLevelComplete(level = Infinity) {
    if (!MONETIZATION_ENABLED || this.adsRemoved || level <= AD_CONFIG.INTERSTITIAL_FREE_LEVELS) return false;
    this.levelsSinceInterstitial += 1;
    if (this.levelsSinceInterstitial < AD_CONFIG.INTERSTITIAL_EVERY_N_LEVELS) return false;
    this.levelsSinceInterstitial = 0;
    return this.showInterstitial('level_complete');
  }
}

const AdManager = new AdManagerClass();
export default AdManager;
