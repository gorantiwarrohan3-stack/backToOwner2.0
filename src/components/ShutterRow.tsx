import { Pressable, View } from 'react-native';
import { sizes, spacing, useTheme } from '@/theme';
import { Button } from './Button';
import { Icon, type IconName } from './Icon';

export interface ShutterRowProps {
  onShutter?: () => void;
  onGallery: () => void;
  flashOn?: boolean;
  onToggleFlash?: () => void;
  /** Hide the shutter and flash when there is no usable camera. */
  cameraReady: boolean;
  /** No camera hardware: show one large centered gallery button. */
  noCamera?: boolean;
}

function SideButton({
  icon,
  label,
  onPress,
  active,
}: {
  icon: IconName;
  label: string;
  onPress: () => void;
  active?: boolean;
}) {
  const { colors } = useTheme();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected: !!active }}
      style={{
        width: sizes.touch,
        height: sizes.touch,
        borderRadius: sizes.touch / 2,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: active ? colors.tints.crimson : colors.surface,
        borderWidth: 1,
        borderColor: active ? colors.brand.crimson : colors.border,
      }}
    >
      <Icon name={icon} size={22} />
    </Pressable>
  );
}

export function ShutterRow({
  onShutter,
  onGallery,
  flashOn,
  onToggleFlash,
  cameraReady,
  noCamera,
}: ShutterRowProps) {
  const { colors } = useTheme();
  if (noCamera) {
    return (
      <View style={{ alignItems: 'center' }}>
        <Button
          label="Choose from gallery"
          icon="image"
          onPress={onGallery}
          style={{ minHeight: 64 }}
        />
      </View>
    );
  }
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: spacing.xl,
      }}
    >
      <SideButton icon="image" label="Choose from gallery" onPress={onGallery} />
      {cameraReady && onShutter ? (
        <Pressable
          onPress={onShutter}
          accessibilityRole="button"
          accessibilityLabel="Take photo"
          style={({ pressed }) => ({
            width: sizes.shutter,
            height: sizes.shutter,
            borderRadius: sizes.shutter / 2,
            backgroundColor: colors.white,
            borderWidth: 4,
            borderColor: colors.ink,
            opacity: pressed ? 0.7 : 1,
          })}
        />
      ) : (
        <View style={{ width: sizes.shutter }} />
      )}
      {cameraReady && onToggleFlash ? (
        <SideButton
          icon={flashOn ? 'zap' : 'zap-off'}
          label={flashOn ? 'Flash on' : 'Flash off'}
          onPress={onToggleFlash}
          active={flashOn}
        />
      ) : (
        <View style={{ width: sizes.touch }} />
      )}
    </View>
  );
}
