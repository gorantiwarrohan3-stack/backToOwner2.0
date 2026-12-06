import { Linking } from 'react-native';
import type { Coords } from './geo';

/** Google Maps walking directions. Coordinates stay inside the URL, never in the UI. */
export function directionsUrl(to: Coords): string {
  return `https://www.google.com/maps/dir/?api=1&destination=${to.latitude},${to.longitude}&travelmode=walking`;
}

/** Opens directions. Returns false when nothing could open the link. */
export async function openDirections(to: Coords): Promise<boolean> {
  try {
    await Linking.openURL(directionsUrl(to));
    return true;
  } catch {
    return false;
  }
}
