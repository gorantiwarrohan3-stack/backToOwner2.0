import { resolveCameraAccess } from './useCameraAccess';

describe('resolveCameraAccess', () => {
  it('is checking while permission is unknown', () => {
    expect(
      resolveCameraAccess(null, { hardwareAvailable: true, mountFailed: false }),
    ).toBe('checking');
  });

  it('is checking while the web hardware probe is in flight', () => {
    expect(
      resolveCameraAccess({ granted: true }, { hardwareAvailable: null, mountFailed: false }),
    ).toBe('checking');
  });

  it('is granted when permission is granted and hardware is available', () => {
    expect(
      resolveCameraAccess({ granted: true }, { hardwareAvailable: true, mountFailed: false }),
    ).toBe('granted');
  });

  it('is denied when permission is denied and hardware is available', () => {
    expect(
      resolveCameraAccess({ granted: false }, { hardwareAvailable: true, mountFailed: false }),
    ).toBe('denied');
  });

  it('is no-camera when the web check returns false', () => {
    expect(
      resolveCameraAccess({ granted: true }, { hardwareAvailable: false, mountFailed: false }),
    ).toBe('no-camera');
  });

  it('is no-camera when CameraView reports a mount error', () => {
    expect(
      resolveCameraAccess({ granted: true }, { hardwareAvailable: true, mountFailed: true }),
    ).toBe('no-camera');
  });

  it('prefers no-camera over denied when mount failed', () => {
    expect(
      resolveCameraAccess({ granted: false }, { hardwareAvailable: true, mountFailed: true }),
    ).toBe('no-camera');
  });
});
