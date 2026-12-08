import type { CameraView } from 'expo-camera';
import * as ImagePicker from 'expo-image-picker';
import { router } from 'expo-router';
import { useRef, useState } from 'react';
import { ActivityIndicator, Pressable, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  AppText,
  CameraPermissionCard,
  CameraViewfinder,
  ConfirmSheet,
  ScreenContainer,
  ShutterRow,
  StepBar,
  TopBar,
  useToast,
  HomeButton,
} from '@/components';
import { useBreakpoint } from '@/hooks/useBreakpoint';
import { useCameraAccess } from '@/hooks/useCameraAccess';
import { useDiscardGuard } from '@/hooks/useDiscardGuard';
import { useReportDraft } from '@/store/useReportDraft';
import { sizes, spacing, useTheme } from '@/theme';
import type { ItemStatus } from '@/types';
import { reportCopy, reportPath } from './reportCopy';

export function PhotoStep({ status }: { status: ItemStatus }) {
  const guard = useDiscardGuard();
  const { colors } = useTheme();
  const toast = useToast();
  const { access, request, reportMountError } = useCameraAccess();
  const cameraRef = useRef<CameraView>(null);
  const [flashOn, setFlashOn] = useState(false);
  const [busy, setBusy] = useState(false);
  const setPhoto = useReportDraft((s) => s.setPhoto);
  const skipPhoto = useReportDraft((s) => s.skipPhoto);

  const next = () => router.push(reportPath(status, 'describe') as never);

  const takePhoto = async () => {
    if (busy) return;
    setBusy(true);
    try {
      const pic = await cameraRef.current?.takePictureAsync({ quality: 0.7 });
      if (pic?.uri) {
        setPhoto(pic.uri);
        next();
      }
    } catch {
      toast.show('Could not take the photo. Try again or choose from gallery.');
    } finally {
      setBusy(false);
    }
  };

  const pickFromGallery = async () => {
    try {
      const res = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        quality: 0.7,
      });
      if (!res.canceled && res.assets[0]) {
        setPhoto(res.assets[0].uri);
        next();
      }
    } catch {
      toast.show('Could not open the gallery.');
    }
  };

  const skip = () => {
    skipPhoto();
    next();
  };

  const ready = access === 'granted';

  // Size the square preview to the window: width-limited in portrait, height-limited in landscape.
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const { breakpoint } = useBreakpoint();
  const landscape = width > height;
  const columnWidth =
    Math.min(
      width - insets.left - insets.right,
      breakpoint === 'wide' ? sizes.maxContentWidth : width,
    ) -
    spacing.screenX * 2;
  const previewSize = landscape
    ? Math.max(
        sizes.cameraMin,
        Math.min(height - insets.top - insets.bottom - sizes.cameraChrome, columnWidth * 0.55),
      )
    : Math.min(columnWidth, height * 0.6);

  const controls = (
    <>
      {access === 'denied' ? (
        <CameraPermissionCard onAllow={request} onGallery={pickFromGallery} />
      ) : null}
      {access === 'no-camera' ? (
        <AppText variant="body" muted style={{ textAlign: 'center' }}>
          No camera found on this device. Choose a photo from your gallery instead.
        </AppText>
      ) : null}
      {access !== 'no-camera' ? (
        <AppText variant="caption" muted style={{ textAlign: 'center' }}>
          Center the item. Dim light is OK — you can fix tags next.
        </AppText>
      ) : null}
      {access !== 'denied' ? (
        <ShutterRow
          cameraReady={ready}
          noCamera={access === 'no-camera'}
          onShutter={takePhoto}
          onGallery={pickFromGallery}
          flashOn={flashOn}
          onToggleFlash={() => setFlashOn((f) => !f)}
        />
      ) : null}
      <View style={{ alignItems: 'center' }}>
        <Pressable
          onPress={skip}
          accessibilityRole="button"
          accessibilityLabel="Skip photo"
          style={{ minHeight: 48, justifyContent: 'center', paddingHorizontal: spacing.lg }}
        >
          <AppText variant="body" muted style={{ textDecorationLine: 'underline' }}>
            Skip photo
          </AppText>
        </Pressable>
      </View>
    </>
  );

  const preview = ready ? (
    <CameraViewfinder
      cameraRef={cameraRef}
      flashOn={flashOn}
      size={previewSize}
      onMountError={reportMountError}
    />
  ) : null;

  return (
    <ScreenContainer
      topInset
      scroll
      header={
        <View style={{ gap: spacing.block }}>
          <TopBar
            title={reportCopy[status].title}
            subtitle="1 of 3"
            leftIcon="arrow-left"
            onLeftPress={() => router.back()}
            right={<HomeButton guardReportDraft />}
          />
          <StepBar done={1} />
        </View>
      }
    >
      {access === 'checking' ? (
        <ActivityIndicator color={colors.brand.crimson} style={{ padding: spacing.xl }} />
      ) : null}
      {landscape && preview ? (
        // Landscape: preview beside the controls, so the shutter is never pushed below the fold.
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.lg }}>
          {preview}
          <View style={{ flex: 1, gap: spacing.block }}>{controls}</View>
        </View>
      ) : (
        <>
          {preview}
          {controls}
        </>
      )}
      <ConfirmSheet
        visible={guard.visible}
        title="Discard this report?"
        message="What you entered will be lost."
        keepLabel="Keep editing"
        confirmLabel="Discard"
        onKeep={guard.keep}
        onConfirm={guard.discard}
      />
    </ScreenContainer>
  );
}
