# Tiny Zoo: Learn & Play

Six learning games for children aged 3 to 6, built with Expo (SDK 58, React Native 0.88) for the
Amazon Appstore. It is a **paid app**: no ads, no in-app purchases, no accounts and no data
collection. It runs in landscape and works offline.

A voice (the device's own text-to-speech) reads every instruction, so children who cannot read
can play alone. Every finished set of rounds earns a star and brings the next of 40 animals into
**My Zoo**. There are no time limits, no lives and no "game over": a wrong answer gets a soft
sound, a wobble and a hint.

## The games

| Game | Skill | A round | Rounds per set | Gets harder with |
|---|---|---|---|---|
| Color Feed | Colors | Drag (or tap) foods to the animal whose bowl has the same color | 5 | 2 to 4 animals, 3 to 6 colors, 3 to 5 foods |
| Shape Puzzle | Shapes | Drag each shape into its hole | 3 | 2 to 5 shapes |
| Count It | Numbers 1–10 | Tap to count (the voice counts along), then pick the number | 5 | up to 3, 5, 7, then 10 things |
| ABC Tracing | Letters | Trace a capital letter stroke by stroke ("A is for Apple") | 3 | goes through A to Z |
| Memory Match | Memory | Flip cards to find animal pairs | 2 | 2, 3, 4, then 6 pairs |
| Find the Animal | Animal names | "Find the giraffe!": tap the right animal | 6 | 3, 4, 6, then 8 choices |

The level of each game goes up by one after each completed set (`maxLevel` in
`src/constants/games.js`). A set's rounds are shown as dots in the header.

**ABC Tracing.** Every letter is stored as strokes in a 100 × 100 box (`src/game/letters.js`).
The strokes are cut into checkpoints 5 units apart; the finger reaches a checkpoint within 13 units
and may skip ahead up to 4 checkpoints, so tracing is forgiving but cannot be done with one tap.
A stroke can be traced from either end. The green dot marks where to start.

## Opening and Home

When the app opens, the native splash screen (`assets/splash-icon.png`, from `app.json`) stays up
until fonts and saved progress have loaded. It is then replaced by an animated title card
(`src/components/SplashIntro.js`, about 2.6 seconds, a tap skips it). The native splash only
exists in an installed build; Expo Go and the web show only the animated card.

The Home screen scrolls: three columns of game tiles on a landscape screen, two on a tall one,
each with its skill and the stars earned in it, then a strip with the animals in My Zoo.

## Grown-ups

The gear on the Home screen opens a **Parent Gate** (a random multiplication with four answers)
and then Settings: sound effects, voice, reset progress, and the credits.

## Quick start

```bash
npm install
npx expo start          # scan the QR code with Expo Go, or press "a" for an Android emulator
npm run web             # or play it in a browser
npm run sounds          # regenerates assets/sounds/*.wav (already generated)
npx expo lint
```

Everything runs in Expo Go. There are no native modules beyond the Expo SDK ones.

## Building the APK for the Amazon Appstore

`eas.json` has the same two profiles as Color Bus Jam, both producing an `.apk`:

| Profile | Use |
|---|---|
| `preview` | Test build to install on a phone or Fire tablet |
| `production` | The build you upload to Amazon. `versionCode` goes up by itself. |

```bash
npx eas-cli@latest login
npx eas-cli@latest build -p android --profile preview      # optional test APK
npx eas-cli@latest build -p android --profile production   # APK for Amazon
```

The first build asks to create the EAS project (it adds `owner` and `extra.eas.projectId` to
`app.json`) and to generate an Android keystore: let EAS create and keep it, because every update
must be signed with the same key.

Store listing text, icons and screenshots are in `store-listing/`. The app page and privacy policy
are in `docs/tiny-zoo/` at the root of the repository, published the same way as Color Bus Jam's,
so the privacy policy URL is `https://daniits.github.io/amazone-games-site/tiny-zoo/privacy.html`.
Replace `CONTACT_EMAIL_HERE` in both pages before publishing.

## Amazon Appstore / Fire OS notes

- **Made for children.** No ads, no purchases, no analytics, no links out, no account. Answer
  "directed at children: yes" and "collects data: no" in the console (see `store-listing/listing.md`).
- **Permissions.** The final manifest keeps only `INTERNET`, `VIBRATE` and
  `MODIFY_AUDIO_SETTINGS` (Expo defaults). Microphone, storage and overlay permissions are removed
  in `app.json`.
- **Voice.** `expo-speech` uses the device's text-to-speech engine (Fire tablets include one). Its
  manifest only adds a `TTS_SERVICE` query, no permission. If a device has no engine or no English
  voice, the game still works with the words on screen.
- **Pictures.** Animals, foods and icons are Noto Emoji PNGs bundled in `assets/emoji/` (256 px),
  so they look the same on every device, including older Fire tablets whose emoji font lacks newer
  animals.
- **No Google services.** No Firebase, no Play Services, no Google billing.
- **Screen sizes.** Layout scales from an 800 × 360 phone in landscape up to a Fire HD 10
  (`src/utils/layout.js`). Haptics fail silently on tablets without a vibration motor.
- **OS versions.** React Native 0.88 needs Android 7.0 (API 24): Fire OS 6, 7 and 8.

## Licenses of bundled assets

- **Pictures**: Noto Emoji, Copyright 2013 Google LLC, SIL Open Font License 1.1
  (`assets/emoji/LICENSE.txt`). The OFL allows bundling them in an app that is sold.
- **Font**: Fredoka, SIL Open Font License 1.1 (`assets/fonts/OFL.txt`).
- **Sounds**: synthesized by `scripts/generate-sounds.js`; no third-party audio.

Both licenses are credited in the app's Settings.

## Folder structure

```
tiny-zoo/
├── App.js                      # Providers, splash, screen switching, Android back button
├── app.json                    # Landscape, package id, icons, removed permissions
├── eas.json                    # EAS Build profiles: preview and production APK
├── assets/
│   ├── emoji/                  # Noto Emoji pictures (OFL 1.1)
│   ├── fonts/                  # Fredoka (OFL 1.1)
│   └── sounds/                 # Generated sound effects
├── scripts/generate-sounds.js  # Synthesizes the WAV files
├── store-listing/              # Amazon listing text, icons, screenshots
└── src/
    ├── constants/              # theme, games, content (animals, foods, colors, shapes), images
    ├── context/AppContext.js   # Stars, zoo, levels and settings, saved with AsyncStorage
    ├── game/letters.js         # Letter strokes and tracing checkpoints
    ├── services/               # SoundManager (effects + haptics), Voice (text-to-speech)
    ├── storage/storage.js      # AsyncStorage read/write with data validation
    ├── utils/                  # layout scale, random helpers, animation hooks, colors
    ├── components/             # SplashIntro, DragDrop, GameHeader, RewardModal, ParentGate, …
    └── screens/
        ├── HomeScreen.js
        ├── ZooScreen.js
        ├── GameShell.js        # Rounds, header and reward for every game
        └── games/              # ColorFeed, ShapePuzzle, Count, Tracing, Memory, FindAnimal
```
