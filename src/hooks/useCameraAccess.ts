import { CameraView, useCameraPermissions } from 'expo-camera';
import { useCallback, useEffect, useState } from 'react';
import { Linking } from 'react-native';

export type CameraAccess = 'checking' | 'granted' | 'denied' | 'no-camera';

/** Camera permission + hardware check. Never a dead end: callers show a fallback for any non-granted state. */
export function useCameraAccess() {
  const [permission, requestPermission] = useCameraPermissions();
  const [hasHardware, setHasHardware] = useState<boolean | null>(null);

  useEffect(() => {
    let alive = true;
    CameraView.isAvailableAsync()
      .then((ok: boolean) => alive && setHasHardware(ok))
      .catch(() => alive && setHasHardware(false));
    return () => {
      alive = false;
    };
  }, []);

  const request = useCallback(async () => {
    if (permission && !permission.granted && !permission.canAskAgain) {
      await Linking.openSettings().catch(() => undefined);
      return;
    }
    await requestPermission().catch(() => undefined);
  }, [permission, requestPermission]);

  let access: CameraAccess = 'checking';
  if (hasHardware === false) access = 'no-camera';
  else if (permission && hasHardware !== null) access = permission.granted ? 'granted' : 'denied';

  return { access, request };
}
