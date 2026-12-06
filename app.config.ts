import type { ExpoConfig } from 'expo/config';

const mapsKey = process.env.GOOGLE_MAPS_API_KEY?.trim();
const hasMapsKey = !!mapsKey && mapsKey !== 'your_key_here';

const config: ExpoConfig = {
  name: 'BackToOwner',
  slug: 'backtoowner',
  version: '1.0.0',
  scheme: 'backtoowner',
  orientation: 'default',
  icon: './assets/icon.png',
  userInterfaceStyle: 'automatic',
  android: {
    package: 'edu.wpi.backtoowner',
    predictiveBackGestureEnabled: false,
    // Explicit: the window resizes for the keyboard, so Android needs no KeyboardAvoidingView
    // behavior (screens that do set it only for iOS).
    softwareKeyboardLayoutMode: 'resize',
    ...(hasMapsKey ? { config: { googleMaps: { apiKey: mapsKey } } } : {}),
    adaptiveIcon: {
      foregroundImage: './assets/android-icon-foreground.png',
      backgroundImage: './assets/android-icon-background.png',
      monochromeImage: './assets/android-icon-monochrome.png',
    },
  },
  extra: { hasMapsKey },
  plugins: [
    'expo-router',
    'expo-font',
    'expo-splash-screen',
    '@react-native-community/datetimepicker',
    [
      'expo-camera',
      {
        cameraPermission: 'BackToOwner uses the camera to photograph the item you found.',
        recordAudioAndroid: false,
      },
    ],
    [
      'expo-image-picker',
      { photosPermission: 'BackToOwner lets you choose a photo of the item you found.' },
    ],
    [
      'expo-location',
      {
        locationWhenInUsePermission:
          'We use your location to fill in the building name and to estimate walking time to a pickup desk.',
      },
    ],
  ],
};

export default config;
