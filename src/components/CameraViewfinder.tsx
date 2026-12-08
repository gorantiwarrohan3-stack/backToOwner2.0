import { CameraView } from 'expo-camera';
import type { Ref } from 'react';
import { View } from 'react-native';
import { radius, useTheme } from '@/theme';

export interface CameraViewfinderProps {
  cameraRef: Ref<CameraView>;
  flashOn: boolean;
  /** Side of the square preview in dp. The caller sizes it to the window and orientation. */
  size: number;
  /** Fired when the native camera fails to mount (no hardware / driver error). */
  onMountError?: () => void;
}

/** Square live preview with a dashed guide inset 15%. */
export function CameraViewfinder({
  cameraRef,
  flashOn,
  size,
  onMountError,
}: CameraViewfinderProps) {
  const { colors } = useTheme();
  return (
    <View
      style={{
        width: size,
        height: size,
        alignSelf: 'center',
        borderRadius: radius.card,
        overflow: 'hidden',
        backgroundColor: colors.camera.backdrop,
      }}
    >
      <CameraView
        ref={cameraRef}
        style={{ flex: 1 }}
        facing="back"
        flash={flashOn ? 'on' : 'off'}
        onMountError={() => onMountError?.()}
        accessibilityLabel="Camera viewfinder"
      />
      <View
        pointerEvents="none"
        style={{
          position: 'absolute',
          top: '15%',
          bottom: '15%',
          left: '15%',
          right: '15%',
          borderWidth: 2,
          borderStyle: 'dashed',
          borderColor: colors.camera.guide,
          borderRadius: radius.card,
        }}
      />
    </View>
  );
}
