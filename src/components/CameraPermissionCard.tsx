import { View } from 'react-native';
import { spacing } from '@/theme';
import { AppText } from './AppText';
import { Button } from './Button';
import { Card } from './Card';
import { Icon } from './Icon';

export interface CameraPermissionCardProps {
  onAllow: () => void;
  onGallery: () => void;
}

export function CameraPermissionCard({ onAllow, onGallery }: CameraPermissionCardProps) {
  return (
    <Card style={{ alignItems: 'center', gap: spacing.md, paddingVertical: spacing.lg }}>
      <Icon name="camera-off" size={28} />
      <AppText variant="heading">Camera access is off</AppText>
      <AppText variant="body" muted style={{ textAlign: 'center' }}>
        Allow the camera to snap the item, or pick a photo you already have.
      </AppText>
      <View style={{ alignSelf: 'stretch', gap: spacing.sm }}>
        <Button label="Allow camera" onPress={onAllow} />
        <Button label="Choose from gallery" variant="outline" onPress={onGallery} />
      </View>
    </Card>
  );
}
