# Color Bus Jam: Traffic Escape

A color-sorting traffic puzzle built with Expo (SDK 58, React Native 0.88).
Tap passengers that have a clear path out of the parking lot. Each one boards the matching bus
or waits in the Holding Dock. Fill the buses before the dock jams.

The dock has 7 slots: 4 are open and 3 are locked. A locked slot opens for one level by watching a
rewarded ad or paying 100 coins (tap the 🔒 slot or the "Open Slot" button). Every level can be won
with only the 4 open slots, so unlocking is a help and never required.

## Features

| Feature | Where |
|---|---|
| **Daily Reward**: 7-day calendar (20, 30, 40, 60, 80, 100, then 200 coins + 1 free Shuffle + 1 free Open Slot). Missing a day starts again at day 1. Optional ad doubles the coins. | 🎁 on Home, opens by itself once a day |
| **Coins x2** after a win, with an optional rewarded ad | Win screen |
| **"So close!"** lose screen: passengers left, a progress bar, and a "SO CLOSE!" banner when 9 or fewer are left | Lose screen |
| **HARD 🔥 levels**: every 5th level is a harder puzzle that pays double coins | Home, level list, game header |
| **New mechanics** introduced with a tip card: ❓ Mystery (level 5), 🧊 Frozen, 2 taps to break the ice (level 12), 🚌 Big bus with 5 seats (level 18), 🔒 Locked area that opens when the 🔑 key passenger leaves (level 26) | In game |
| **Shop**: 13 bus skins bought with coins, from 100 coins (Police Bus, Fire Truck, Ice Cream Van) up to 1,000 (Royal Gold), and backgrounds (Starry Night, Snow, Desert). A skin only decorates the bus; the body keeps the passenger color. | 🛒 on Home |
| **Coin packs** *(only when `MONETIZATION_ENABLED` is true)*: 500 / 1,200 / 3,500 / 8,000 coins for $0.99 / $1.99 / $4.99 / $9.99, plus "Free Coins" (+30 for an optional ad, 5 a day) | Shop, or the 🪙 + pill on Home |
| **Cities**: a new city (chapter) every 20 levels, with its own skyline; "City N unlocked!" on the win screen | Home, level list |
| **Daily Challenge**: one puzzle per day, the same for every player (picked from the date), +50 coins once a day | "Daily" on Home |
| **Remove Ads** *(only when `MONETIZATION_ENABLED` is true)*: in-app purchase ($1.99), with Restore purchase | Shop and Settings |

There are no lives or energy, and every rewarded ad is optional: coins can always be used instead,
or the player can simply retry.

## Monetization switch (`MONETIZATION_ENABLED`)

One flag in `src/constants/gameConfig.js` turns all ads and purchases on or off:

```js
export const MONETIZATION_ENABLED = false; // v1.0, first Amazon release
```

**`false` (v1.0).** The game has no ads and no purchases:
- no interstitials, and no "watch an ad" option anywhere (Coins x2 on the win screen, x2 on the
  daily reward, Revive, Shuffle and Open Slot by ad);
- no coin packs, "Free Coins", "Remove Ads" or "Restore purchase" (Shop and Settings), and the Home
  coin pill only shows the balance (no "+" button);
- `<MockAdOverlay />` is not rendered, and `AdManager` / `PurchaseManager` refuse to show anything
  (they never load an SDK, never open a mock screen and never grant a purchase);
- Revive exists only as an ad, so it is hidden; the lose screen offers Try Again and Home.

Everything paid with coins keeps working: Shuffle and Open Slot for coins, bus skins, backgrounds,
the daily reward and the Daily Challenge.

**`true` (planned January update).** Everything above comes back exactly as before: rewarded ads,
interstitials (none in levels 1–5, then every 3rd level), coin packs and Remove Ads. Before
shipping with `true`, wire up the real SDKs (sections "Ads" and "Remove Ads and coin packs" below)
and update the privacy policy in `../docs/color-bus-jam/privacy.html`; while no SDK is passed in, both services run
in mock mode with test screens.

## Building the APK for the Amazon Appstore

`eas.json` has two Android profiles, both producing an `.apk` (Amazon accepts APK files):

| Profile | Use |
|---|---|
| `preview` | Test build you can install on a phone or Fire tablet (`distribution: internal`, shareable link) |
| `production` | The build you upload to Amazon. `versionCode` goes up by itself on every build. |

The app version numbers are kept on Expo's servers (`"appVersionSource": "remote"`), so
`android.versionCode` in `app.json` is only the starting value; the first production build uses 2.

```bash
npm install --global eas-cli         # or use: npx eas-cli@latest <command>
eas login                            # your Expo account
eas build -p android --profile preview      # optional test APK
eas build -p android --profile production   # APK for Amazon
```

When the build finishes, download the APK from the link EAS prints and upload it in the Amazon
Developer Console. The first `eas build` asks to create the EAS project (it adds `extra.eas.projectId`
to `app.json`) and to generate an Android keystore: let EAS create and keep the keystore. Every
update must be signed with the same key.

The game page and privacy policy for the store listing are in `docs/color-bus-jam/` at the root of
the private `amazone-games` repository. They are published to the public `amazone-games-site`
repository with `git subtree push --prefix docs site master` (see the root README), so the privacy
policy URL is `https://daniits.github.io/amazone-games-site/color-bus-jam/privacy.html`. Replace `CONTACT_EMAIL_HERE`
in `docs/color-bus-jam/index.html` and `docs/color-bus-jam/privacy.html` before publishing.

The game has no Google dependencies: no Firebase, no AdMob and no Play Services. That makes it
suitable for the Amazon Appstore and Fire OS.

## Quick start

```bash
# 1. Create the project (already done for this repo)
npx create-expo-app@latest color-bus-jam --template blank
cd color-bus-jam

# 2. Install the runtime packages (expo install picks SDK-compatible versions)
npx expo install @react-native-async-storage/async-storage expo-audio expo-asset expo-haptics react-native-safe-area-context expo-linear-gradient expo-font

# Optional: run in a browser with `npm run web`
npx expo install react-dom react-native-web @expo/metro-runtime

# 3. Install the linter
npx expo lint

# 4. Generate the sound effects (the generated WAVs are already in assets/sounds)
npm run sounds

# 5. Run it: scan the QR code with Expo Go, or press "a" for an Android emulator
npx expo start
```

Everything runs in Expo Go. With `MONETIZATION_ENABLED = false` (v1.0) there are no ads or
purchases at all; with `true`, they are mocked until you switch on AppLovin MAX and Amazon In-App
Purchasing (see below).

## Splash screen and icons

- **Native splash** (`expo-splash-screen`, configured in `app.json`): sky blue with the bus logo
  (`assets/splash-icon.png`). It stays up until saved progress and fonts are loaded. Expo Go shows
  the app icon instead of the native splash; the real splash appears in a preview or production build.
- **Animated intro** (`src/components/SplashIntro.js`): the title bounces, the bus drives in and a
  loading bar fills for about 2 seconds, then it fades into the Home screen. Tap to skip. It runs
  everywhere, Expo Go included.
- **Icons**: `assets/icon.png`, the Android adaptive icon layers and `favicon.png` show the game's bus.

## Folder structure

```
color-bus-jam/
├── App.js                      # Providers, screen switching, Android back button
├── eas.json                    # EAS Build profiles: preview and production APK
├── index.js                    # Expo entry point
├── app.json                    # App config (package id, icons, blocks the microphone permission)
├── assets/
│   └── sounds/*.wav            # Generated sound effects
├── scripts/
│   └── generate-sounds.js      # Synthesizes the WAV files with no third-party audio
└── src/
    ├── constants/
    │   ├── gameConfig.js       # Bus capacity, dock slots, coin costs, rewards, ad pacing, timings
    │   ├── cities.js           # Cities (chapters) of 20 levels
    │   ├── shop.js             # Bus skins and background themes with prices
    │   └── theme.js            # UI colors and passenger palette (8 colors)
    ├── context/
    │   └── AppContext.js       # Progress, coins and settings, persisted with AsyncStorage
    ├── game/                   # Pure game logic, with no React
    │   ├── engine.js           # Game state, tap resolution, win/lose rules, power-ups
    │   ├── busLogic.js         # Boarding, departures, arrivals, dock-to-bus transfers
    │   ├── generator.js        # Builds levels that are guaranteed to be solvable
    │   ├── levels.js           # 15 designed levels, endless mode and wall patterns
    │   ├── pathfinding.js      # Exit reachability (BFS) and walk paths
    │   └── rng.js              # Seeded PRNG
    ├── services/
    │   ├── AdManager.js        # AppLovin MAX wrapper with a safe mock mode
    │   ├── PurchaseManager.js  # Remove Ads and coin pack purchases with a safe mock mode
    │   └── SoundManager.js     # expo-audio sound effects and expo-haptics
    ├── storage/
    │   └── storage.js          # AsyncStorage read/write with data validation
    ├── utils/
    │   ├── dates.js            # Local calendar days for the daily reward and challenge
    │   └── layout.js           # Responsive layout math for phones and tablets
    ├── components/             # Bus, BusSkinParts (skin drawings), Grid, HoldingDock, BusStation, modals…
    └── screens/
        ├── HomeScreen.js
        ├── LevelSelectScreen.js
        ├── ShopScreen.js
        └── GameScreen.js       # Runs the animation steps from the engine
```

## How the levels stay fair

Each level is generated from a fixed seed, so it is the same on every device.

1. The generator first works out an order in which every passenger can walk out.
2. It colors the passengers so that this order fills the buses exactly.
3. It then scrambles the colors. A swap is kept only if the solution still needs at most
   `dockLimit` dock slots, which is never more than the 4 slots that are open from the start.
4. Mechanics are then added on top without breaking that order: ice only on passengers, the
   key passenger always comes before the locked area it opens, and big buses replace three
   3-seat buses with three 5-seat buses, so the seat count still matches exactly.

**Difficulty.** Seeds and scramble settings were chosen offline by simulation against a "smart"
player model. It always boards when it can and, when it must use the dock, docks the color whose
bus comes soonest. Its win rate is the difficulty target:

| Levels | Smart-player win rate (4 open slots, no power-ups) |
|---|---|
| 1–4 | 100% to 98% (tutorial) |
| 5–9 | about 80% down to 70% |
| 11–14 | about 65% down to 50% |
| Endless (16+) | about 45–75% |
| HARD 🔥 (10, 15, 20, …) | about 20–40% |

A casual "tap whatever matches" player loses much more often. Every level stays solvable,
because a winning order is built in.

**Endless mode.** Levels after 15 cycle through 60 puzzles tuned the same way (`ENDLESS_TABLE` in
`levels.js`). Each later pass through the cycle swaps every color and mirrors the lot. That changes
the look but not the difficulty, so the game never runs out of levels and the device does no extra
work. Generation was tested on levels 16–400 and on very large levels up to 9,999,999, including
ice, locks and big buses; all were solvable. The slowest level takes about 55ms to generate on a
desktop CPU.

The level list is grouped by city. It shows every unlocked level and runs to the end of the city
that holds the next 12 locked levels, so it grows as the player wins.

## Ads: going live with AppLovin MAX

`src/services/AdManager.js` uses the `react-native-applovin-max` v9 API: `initialize`,
`InterstitialAd`/`RewardedAd` with `loadAd`, `isAdReady` and `showAd`, event listeners and retry
with backoff.

1. Run `npx expo install react-native-applovin-max`.
2. Fill in `AD_CONFIG.SDK_KEY` and the ad unit IDs in `AdManager.js`.
3. In `App.js`, pass the SDK in:
   ```js
   import AppLovinMAX, { InterstitialAd, RewardedAd } from 'react-native-applovin-max';
   AdManager.init({ sdk: { AppLovinMAX, InterstitialAd, RewardedAd } });
   ```
4. Build a development or production binary, for example with
   `npx eas-cli@latest build -p android`. Expo Go cannot load the native ad SDK.

If the SDK fails to initialize, AdManager falls back to mock mode, so the game never crashes.
The ads appear at these points:
- interstitials: none in the first 5 levels, then one after every 3rd completed level
  (`AdManager.onLevelComplete(level)`); never after the Daily Challenge, and never once Remove Ads
  is bought
- rewarded ads (always optional): Shuffle, Open Slot, Revive, Coins x2 on the win screen and x2 on
  the daily reward

## Remove Ads and coin packs: going live with Amazon In-App Purchasing

`src/services/PurchaseManager.js` runs in mock mode by default: the purchase sheet is a stand-in and
no money is charged. Live mode is written for [expo-iap](https://www.openiap.dev/docs/setup/expo),
which supports Amazon's Appstore SDK on Fire OS.

1. In the Amazon Developer Console, create an **Entitlement** item with the SKU
   `com.colorbusjam.trafficescape.removeads` (or change `PURCHASE_CONFIG.REMOVE_ADS_SKU`) and a $1.99 price,
   and one **Consumable** item for each coin pack SKU in `COIN_PACKS` (`src/constants/shop.js`):
   `...coins500`, `...coins1200`, `...coins3500`, `...coins8000`.
2. Run `npx expo install expo-iap`.
3. In `app.json`, add the plugin with Fire OS turned on:
   ```json
   "plugins": [["expo-iap", { "modules": { "amazon": { "fireOS": true } } }]]
   ```
4. In `App.js`, pass the module in:
   ```js
   import * as ExpoIap from 'expo-iap';
   PurchaseManager.init({ sdk: ExpoIap });
   ```
5. Build a binary (Expo Go cannot load it) and test with Amazon App Tester.
6. **Check that no Google billing library got in.** Run `npx expo prebuild -p android`, then in
   `android/` run `./gradlew :app:dependencies | grep -i billing`. It must not list
   `com.android.billingclient`. If it does, the Fire OS option is not set correctly. Fix the
   plugin config; do not ship that build to Amazon.
7. Check the `requestPurchase` call in `PurchaseManager.js` against the expo-iap version you
   install. Its request format changes between versions.

Remove Ads is saved on the device and can be restored from the Shop or Settings
("Restore purchase"). Resetting progress keeps it.

Coins from a pack are added by `PurchaseManager`'s coins handler (registered in `AppContext`), not
by the Shop screen. If the store delivers a purchase late, for example after the app was closed
during checkout, the coins are still added once. The coins are saved first and the transaction is
finished after, so a crash in between makes the store deliver it again instead of losing it.

Sources: [Amazon: OpenIAP for Fire OS](https://developer.amazon.com/apps-and-games/blogs/2026/08/amazon-sponsors-openiap-fire-os-vega-os),
[OpenIAP Amazon setup](https://www.openiap.dev/docs/setup/store/amazon),
[OpenIAP Expo setup](https://www.openiap.dev/docs/setup/expo),
[Amazon on dev.to](https://dev.to/amazonappdev/react-native-iap-one-package-to-rule-them-all-4f0n).

## Amazon Appstore / Fire OS notes

- **No Google services.** The only native modules are AsyncStorage, expo-audio, expo-asset, expo-haptics,
  expo-linear-gradient, expo-font and safe-area-context. AppLovin MAX and expo-iap (Amazon mode)
  are added only when you go live; see the billing check above.
- **Font.** The cartoon font (Fredoka) is bundled as TTF files in `assets/fonts` under the SIL Open Font
  License (`assets/fonts/OFL.txt`). It is loaded offline with `expo-font`; no Google Fonts package or network call.
- **No microphone permission.** The `expo-audio` plugin is set to drop `RECORD_AUDIO`.
- **Screen sizes.** One computed layout scales from small phones up to a Fire HD 10. On tablets
  the play area is capped and centered.
- **No vibration motor.** Haptics fail silently on Fire tablets that have none.
- **Building the APK.** See "Building the APK for the Amazon Appstore" above.
- **OS versions.** React Native 0.88 sets `minSdkVersion` to 24 (Android 7.0). That covers
  Fire OS 6, 7 and 8. Fire OS 5 (API 22) is not supported.
