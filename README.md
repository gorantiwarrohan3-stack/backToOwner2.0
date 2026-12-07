# BackToOwner

BackToOwner is a campus lost-and-found app for WPI students. A finder posts a found item in a few steps (photo → describe → where). The app suggests removable AI tags and matches the report against open lost reports. The presumed owner sees an explainable match card (strength label plus clue-by-clue evidence), answers an owner-check question, chats in-app, and picks the item up at a staffed Safe Zone desk with a one-time pickup code.

This repo is a front-end-only Android build with mock data. A real backend can replace the repository later without rewriting the screens.

## Tech stack

- **Expo** (SDK 58) / **React Native** / **TypeScript** (`strict`)
- **Expo Router** for navigation
- **Zustand** for client state
- **react-native-maps** (Google Maps on Android)
- Theme tokens in `src/theme`; screens read data only through `src/data/repository.ts`

## Setup

1. Install **Node.js 20+** (LTS).
2. Install dependencies:

   ```bash
   npm install
   ```

3. Set up a Google Maps API key (next section) and copy the env file:

   ```bash
   cp .env.example .env
   ```

   Put your key in `.env`. Never commit `.env`.

## Google Maps API key

1. In [Google Cloud Console](https://console.cloud.google.com/), create or pick a project and enable **Maps SDK for Android**.
2. Create an API key under APIs & Services → Credentials.
3. Restrict the key to **Android apps** with:
   - Package name: `edu.wpi.backtoowner`
   - Your debug (or release) **SHA-1** fingerprint
4. Copy `.env.example` to `.env` and set:

   ```
   GOOGLE_MAPS_API_KEY=your_real_key
   ```

5. Rebuild the native app whenever the key changes — it is baked into the Android build:

   ```bash
   npx expo run:android
   ```

Expo Go can show a map for quick checks, but a **development build** is the supported way to use this project’s own key.

If the key is missing, the app still runs. The Map tab and the “Where?” step show “Map unavailable…” and fall back to the building list.

### SHA-1 for a local debug build

```bash
cd android
./gradlew signingReport
```

Use the SHA-1 under the `debug` variant.

## Run (development)

```bash
npm install
npx expo run:android
npx expo start --dev-client
```

`run:android` installs a development client on an emulator (with Google Play services) or a device. After that, start Metro with `--dev-client` and open the installed app.

## Build an installable APK (EAS)

This project includes an EAS **preview** profile that produces an APK for internal distribution, plus a **production** profile.

```bash
npx eas-cli login
npx eas-cli build -p android --profile preview
```

Install the APK from the build page link on a device or emulator.

### Maps key on EAS (`.env` is not uploaded)

`app.config.ts` reads `process.env.GOOGLE_MAPS_API_KEY` at build time. Local `.env` is gitignored and is **not** sent to EAS.

Create the variable for **preview** and **production**:

```bash
npx eas-cli env:create
```

- Name: `GOOGLE_MAPS_API_KEY`
- Value: your Maps API key
- Select environments: **preview** and **production**
- Visibility: **secret**

After the first Android credentials exist, restrict the cloud key using the SHA-1 shown by:

```bash
npx eas-cli credentials
```

Pick the Android keystore for this project and copy the SHA-1 fingerprint into the Google Cloud key restriction (package `edu.wpi.backtoowner` + that SHA-1).

## Demo script (evaluation tasks)

### Demo tools

Open **Profile → Demo tools**:

- **Simulate match alert** — opens the lock-screen notification simulation (Task 2 entry).
- **Reset demo data** — restores seed items, matches, and chats, then returns to Home.

### Task 1 — Report a found item

1. From **Home**, tap **Report Found**.
2. Take or skip a photo → toggle AI chips (wrong **Soap** is visible by default) → optional words → Next.
3. Building (auto or pick) → floor → optional place description → custody → review → **Post**.
4. On the posted screen, tap **Done**. Confirm the new item at the top of Home and on the Map.

Aim for about six taps from Home (not counting typing). The flow should still work if camera or location permission is denied.

### Task 2 — Respond to a match

1. **Profile → Demo tools → Simulate match alert** → tap the notification card.
2. On the Match Card: strength label, four clues (one **?**), warning, three exits.
3. Tap **?** → How matching works → back.
4. **Not mine** branch: choose a reason → return to Home.
5. Reset if needed, simulate again, then **Not sure** → ask finder → owner check → chat (lock bar, quick replies, mock reply) → pickup spot (Safe Zone map) → confirm → code screen with **Directions** → **I got it back** → Reunited → **Done** (both items close).

## Brand assets (placeholders)

Simple crimson placeholders ship in:

| File | Role |
| --- | --- |
| `assets/icon.png` | App icon |
| `assets/splash-icon.png` | Splash logo (on crimson background via config plugin) |
| `assets/android-icon-foreground.png` | Adaptive icon foreground |
| `assets/android-icon-background.png` | Adaptive icon background |
| `assets/android-icon-monochrome.png` | Adaptive monochrome |
| `assets/favicon.png` | Small favicon |

Replace those files with final art when ready, then rebuild (`npx expo run:android` or an EAS build).

## Scripts

```bash
npm run typecheck
npm run lint
npm test
```
