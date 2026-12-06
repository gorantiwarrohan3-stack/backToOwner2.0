import Constants from 'expo-constants';

/** True when app.config.ts found a Google Maps API key at build time. */
export function hasMapsKey(): boolean {
  const extra = Constants.expoConfig?.extra as { hasMapsKey?: boolean } | undefined;
  return extra?.hasMapsKey === true;
}
