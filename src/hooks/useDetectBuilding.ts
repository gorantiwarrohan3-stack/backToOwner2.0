import * as Location from 'expo-location';
import { useEffect, useState } from 'react';
import { detectBuilding, type Building } from '@/data/repository';

export type DetectStatus = 'detecting' | 'found' | 'outside-campus' | 'denied' | 'unavailable';

/**
 * Asks for foreground location once, then snaps the fix to a campus building.
 * Any failure resolves to a status; it never throws.
 */
/** `onFound` must be a stable function (e.g. a zustand action). */
export function useDetectBuilding(onFound: (building: Building) => void, skip: boolean) {
  const [status, setStatus] = useState<DetectStatus>(skip ? 'unavailable' : 'detecting');

  useEffect(() => {
    if (skip) return;
    let alive = true;
    (async () => {
      try {
        const perm = await Location.requestForegroundPermissionsAsync();
        if (!alive) return;
        if (!perm.granted) return setStatus('denied');
        const pos = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced,
        });
        if (!alive) return;
        const building = detectBuilding(pos.coords);
        if (!building) return setStatus('outside-campus');
        onFound(building);
        setStatus('found');
      } catch {
        if (alive) setStatus('unavailable');
      }
    })();
    return () => {
      alive = false;
    };
  }, [skip, onFound]);

  return status;
}
