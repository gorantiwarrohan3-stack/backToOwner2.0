import { CameraView, useCameraPermissions } from 'expo-camera';
import { useCallback, useEffect, useState } from 'react';
import { Linking, Platform } from 'react-native';

export type CameraAccess = 'checking' | 'granted' | 'denied' | 'no-camera';

type PermissionSnapshot = { granted: boolean } | null;

/**
 * Pure state for tests: native assumes a camera unless mount failed;
 * web uses an explicit isAvailableAsync result (errors do not mean no camera).
 */
export function resolveCameraAccess(
  permission: PermissionSnapshot,
  opts: {
    /** null while the web availability check is in flight. Native starts true. */
    hardwareAvailable: boolean | null;
    mountFailed: boolean;
  },
): CameraAccess {
  if (opts.mountFailed || opts.hardwareAvailable === false) return 'no-camera';
  if (permission == null || opts.hardwareAvailable === null) return 'checking';
  return permission.granted ? 'granted' : 'denied';
}

/** Camera permission + hardware. Never a dead end: callers show a fallback for any non-granted state. */
export function useCameraAccess() {
  const [permission, requestPermission] = useCameraPermissions();
  // Native: assume hardware until CameraView reports onMountError.
  // Web: null until isAvailableAsync resolves (false → no-camera; throw → assume available).
  const [hardwareAvailable, setHardwareAvailable] = useState<boolean | null>(
    Platform.OS === 'web' ? null : true,
  );
  const [mountFailed, setMountFailed] = useState(false);

  useEffect(() => {
    if (Platform.OS !== 'web') return;
    let alive = true;
    CameraView.isAvailableAsync()
      .then((ok: boolean) => {
        if (alive) setHardwareAvailable(ok);
      })
      .catch(() => {
        // Unavailability / probe errors are not "no camera" — keep trying the viewfinder.
        if (alive) setHardwareAvailable(true);
      });
    return () => {
      alive = false;
    };
  }, []);

  const reportMountError = useCallback(() => {
    setMountFailed(true);
  }, []);

  const request = useCallback(async () => {
    if (permission && !permission.granted && !permission.canAskAgain) {
      await Linking.openSettings().catch(() => undefined);
      return;
    }
    await requestPermission().catch(() => undefined);
  }, [permission, requestPermission]);

  const access = resolveCameraAccess(permission, { hardwareAvailable, mountFailed });

  return { access, request, reportMountError };
}
