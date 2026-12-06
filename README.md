# BackToOwner

Campus lost and found app (React Native, Expo, Android).

## Google Maps setup

1. In [Google Cloud Console](https://console.cloud.google.com/), create or pick a project and enable **Maps SDK for Android**.
2. Create an API key under APIs & Services > Credentials.
3. Restrict the key to **Android apps** with package name `edu.wpi.backtoowner` and your debug (or release) SHA-1 fingerprint.
4. Copy `.env.example` to `.env` and set `GOOGLE_MAPS_API_KEY=<your key>`. Never commit `.env`.
5. Build and run a development build on an emulator (with Google Play services) or a device:

   ```bash
   npm install
   npx expo run:android
   ```

   Re-run `npx expo run:android` whenever the key changes, because it is baked into the native build.

Expo Go can show the map for quick checks, but a development build is the supported way to use the project's own key.

If the key is missing, the app still works. The Map tab and the "Where?" step show "Map unavailable. Add a Google Maps API key to see the campus map." with the building list.

## Scripts

```bash
npm run typecheck
npm run lint
npm test
```
