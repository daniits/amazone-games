/**
 * PurchaseManager: in-app purchases for the Amazon Appstore, with a safe mock mode.
 *   - "Remove Ads": an Entitlement (bought once, kept forever, can be restored)
 *   - Coin packs: Consumables (can be bought again and again)
 *
 * Mock mode (default): no store SDK is imported, so the app runs in Expo Go and on any device.
 * <MockAdOverlay /> shows a stand-in store sheet where you can test both "buy" and "cancel".
 *
 * Going live on Amazon Fire OS (development/production build, not Expo Go). See README.md:
 *   1. npx expo install expo-iap
 *   2. app.json plugins: ["expo-iap", { "modules": { "amazon": { "fireOS": true } } }]
 *   3. In the Amazon Developer Console create:
 *        - an Entitlement item with the SKU PURCHASE_CONFIG.REMOVE_ADS_SKU
 *        - a Consumable item for every coin pack SKU in COIN_PACKS (constants/shop.js)
 *   4. In App.js:  import * as ExpoIap from 'expo-iap';  PurchaseManager.init({ sdk: ExpoIap });
 *   5. Check the build does not contain Google Play Billing:
 *        cd android && ./gradlew :app:dependencies | grep -i billing     (expect no output)
 *      and test through Amazon App Tester / Live App Testing before release.
 *   Passing the SDK in (instead of importing it here) keeps this file bundling cleanly whether or
 *   not the native module is installed.
 *
 * Coins are handed out through setCoinsHandler(fn), never by the screen that started the purchase.
 * The store can deliver a coin purchase later (for example after the app was closed mid-purchase),
 * and that purchase must still give its coins exactly once.
 *
 * Public API (identical in mock and live mode, and it never throws):
 *   init({ sdk })            -> Promise<void>
 *   getPriceLabel()          -> string    Remove Ads price, e.g. '$1.99' (store price once loaded)
 *   getPackPrice(packId)     -> string    a coin pack's price label
 *   buyRemoveAds()           -> Promise<boolean>  true only when the purchase went through
 *   restoreRemoveAds()       -> Promise<boolean>  true if the player already owns it
 *   buyCoinPack(packId)      -> Promise<number>   coins granted (0 if cancelled or failed)
 *   setCoinsHandler(fn)      -> unsubscribe function; fn(coins) adds coins to the player's wallet
 *   setMockPresenter(fn)     -> unsubscribe function (used by <MockAdOverlay />)
 */
import { MONETIZATION_ENABLED } from '../constants/gameConfig';
import { COIN_PACKS } from '../constants/shop';

export const PURCHASE_CONFIG = {
  REMOVE_ADS_SKU: 'com.colorbusjam.trafficescape.removeads',
  FALLBACK_PRICE: '$1.99',
  // Safety net: if the store never answers, stop waiting.
  PURCHASE_TIMEOUT_MS: 120000,
};

const formatCoins = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
const hasFn = (obj, name) => !!obj && typeof obj[name] === 'function';
const packBySku = (sku) => COIN_PACKS.find((p) => p.sku === sku) || null;
const purchaseKey = (purchase) => purchase.transactionId || purchase.purchaseToken || purchase.id || null;

/**
 * The purchase request for one SKU. expo-iap's request format differs between versions: check it
 * against the version you install (see README) and change it only here.
 */
const purchaseRequest = (sku) => ({ request: { google: { skus: [sku] } }, type: 'in-app' });

class PurchaseManagerClass {
  constructor() {
    this.sdk = null;
    this.mode = 'mock'; // 'mock' | 'live'
    this.initPromise = null;
    this.prices = {}; // sku -> store price label
    this.mockPresenter = null;
    this.coinsHandler = null;
    this.undelivered = 0; // coins bought before a handler was registered
    this.granted = new Set(); // transactions already rewarded in this session
    this.pending = null; // { sku, resolve, timer }
  }

  init(options = {}) {
    if (this.initPromise) return this.initPromise;
    if (!MONETIZATION_ENABLED) {
      // Purchases are switched off (gameConfig.MONETIZATION_ENABLED): never connect to the store.
      this.mode = 'mock';
      this.initPromise = Promise.resolve();
      return this.initPromise;
    }
    const { sdk } = options;
    const validSdk =
      hasFn(sdk, 'initConnection') &&
      hasFn(sdk, 'requestPurchase') &&
      hasFn(sdk, 'purchaseUpdatedListener') &&
      hasFn(sdk, 'finishTransaction');
    if (!validSdk) {
      this.mode = 'mock';
      this.initPromise = Promise.resolve();
      return this.initPromise;
    }
    this.sdk = sdk;
    this.initPromise = this.initLive().catch(() => {
      // Store unavailable (e.g. sideloaded build without the Appstore): keep the game working in mock mode.
      this.mode = 'mock';
      this.sdk = null;
    });
    return this.initPromise;
  }

  async initLive() {
    const connected = await this.sdk.initConnection();
    if (connected === false) throw new Error('store not connected');
    this.mode = 'live';
    this.sdk.purchaseUpdatedListener((purchase) => this.handlePurchase(purchase));
    if (hasFn(this.sdk, 'purchaseErrorListener')) {
      this.sdk.purchaseErrorListener(() => this.settle(null, this.pending && this.pending.sku, false));
    }
    if (hasFn(this.sdk, 'fetchProducts')) {
      try {
        const skus = [PURCHASE_CONFIG.REMOVE_ADS_SKU, ...COIN_PACKS.map((p) => p.sku)];
        const products = await this.sdk.fetchProducts({ skus, type: 'in-app' });
        if (Array.isArray(products)) {
          products.forEach((product) => {
            if (product && typeof product.id === 'string' && typeof product.displayPrice === 'string') this.prices[product.id] = product.displayPrice;
          });
        }
      } catch {
        // Prices stay at their fallback labels.
      }
    }
  }

  getPriceLabel() {
    return this.prices[PURCHASE_CONFIG.REMOVE_ADS_SKU] || PURCHASE_CONFIG.FALLBACK_PRICE;
  }

  getPackPrice(packId) {
    const pack = COIN_PACKS.find((p) => p.id === packId);
    if (!pack) return '';
    return this.prices[pack.sku] || pack.price;
  }

  setCoinsHandler(handler) {
    this.coinsHandler = handler;
    if (handler && this.undelivered > 0) {
      const coins = this.undelivered;
      this.undelivered = 0;
      handler(coins);
    }
    return () => {
      if (this.coinsHandler === handler) this.coinsHandler = null;
    };
  }

  grantCoins(coins) {
    if (this.coinsHandler) this.coinsHandler(coins);
    else this.undelivered += coins;
  }

  async handlePurchase(purchase) {
    if (!purchase) return;
    const sku = purchase.productId;
    if (sku === PURCHASE_CONFIG.REMOVE_ADS_SKU) {
      try {
        await this.sdk.finishTransaction({ purchase, isConsumable: false });
      } catch {
        // Finishing can be retried by the store; the entitlement is still granted.
      }
      this.settle(sku, sku, true);
      return;
    }
    const pack = packBySku(sku);
    if (!pack) return;
    const key = purchaseKey(purchase);
    if (key && this.granted.has(key)) return;
    if (key) this.granted.add(key);
    // Give the coins first, then tell the store it is done: if the app dies in between, the store
    // delivers the purchase again instead of losing it.
    this.grantCoins(pack.coins);
    try {
      await this.sdk.finishTransaction({ purchase, isConsumable: true });
    } catch {
      // The store will deliver it again; `granted` stops a double reward in this session.
    }
    this.settle(sku, sku, pack.coins);
  }

  /** Resolves the purchase the player is waiting on, if it is for `sku`. */
  settle(deliveredSku, pendingSku, result) {
    const pending = this.pending;
    if (!pending) return;
    if (deliveredSku && pending.sku !== deliveredSku) return;
    if (pendingSku && pending.sku !== pendingSku) return;
    this.pending = null;
    clearTimeout(pending.timer);
    pending.resolve(result);
  }

  setMockPresenter(presenter) {
    this.mockPresenter = presenter;
    return () => {
      if (this.mockPresenter === presenter) this.mockPresenter = null;
    };
  }

  /** Mock store sheet: resolves true when the tester presses "Buy". */
  mockBuy(title, price) {
    if (!MONETIZATION_ENABLED || !this.mockPresenter) return Promise.resolve(false);
    return new Promise((resolve) => {
      this.mockPresenter({ type: 'purchase', title, price, onClose: (bought) => resolve(!!bought) });
    });
  }

  /** Starts a live purchase and waits for the store's answer. */
  livePurchase(sku, failValue) {
    return new Promise((resolve) => {
      const timer = setTimeout(() => this.settle(null, sku, failValue), PURCHASE_CONFIG.PURCHASE_TIMEOUT_MS);
      this.pending = { sku, resolve, timer };
      try {
        const request = this.sdk.requestPurchase(purchaseRequest(sku));
        if (request && typeof request.catch === 'function') request.catch(() => this.settle(null, sku, failValue));
      } catch {
        this.settle(null, sku, failValue);
      }
    });
  }

  async buyRemoveAds() {
    if (!MONETIZATION_ENABLED || this.pending) return false;
    try {
      await this.init();
      if (this.mode !== 'live') return await this.mockBuy('Remove Ads', this.getPriceLabel());
      return !!(await this.livePurchase(PURCHASE_CONFIG.REMOVE_ADS_SKU, false));
    } catch {
      return false;
    }
  }

  async restoreRemoveAds() {
    if (!MONETIZATION_ENABLED) return false;
    try {
      await this.init();
      if (this.mode !== 'live' || !hasFn(this.sdk, 'getAvailablePurchases')) return false;
      const purchases = await this.sdk.getAvailablePurchases();
      return Array.isArray(purchases) && purchases.some((p) => p && p.productId === PURCHASE_CONFIG.REMOVE_ADS_SKU);
    } catch {
      return false;
    }
  }

  async buyCoinPack(packId) {
    const pack = COIN_PACKS.find((p) => p.id === packId);
    if (!MONETIZATION_ENABLED || !pack || this.pending) return 0;
    try {
      await this.init();
      if (this.mode !== 'live') {
        const bought = await this.mockBuy(`${formatCoins(pack.coins)} Coins`, this.getPackPrice(packId));
        if (!bought) return 0;
        this.grantCoins(pack.coins);
        return pack.coins;
      }
      return (await this.livePurchase(pack.sku, 0)) || 0;
    } catch {
      return 0;
    }
  }
}

const PurchaseManager = new PurchaseManagerClass();
export default PurchaseManager;
