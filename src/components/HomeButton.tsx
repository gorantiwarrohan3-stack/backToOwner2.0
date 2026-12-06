import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable } from 'react-native';
import { useReportDraft } from '@/store/useReportDraft';
import { sizes, useTheme } from '@/theme';
import { isDraftDirty } from '@/utils/draft';
import { ConfirmSheet } from './ConfirmSheet';
import { Icon } from './Icon';

/** Leaves the flow: pops to the first screen of the stack, then lands on Home. */
export function goHome(): void {
  if (router.canDismiss()) router.dismissAll();
  router.replace('/');
}

export interface HomeButtonProps {
  /**
   * Report steps: when the draft holds data, ask "Discard this report?" before leaving.
   * Discarding clears the draft, then goes Home.
   */
  guardReportDraft?: boolean;
}

/** House icon for a TopBar right slot. 48 dp target. */
export function HomeButton({ guardReportDraft }: HomeButtonProps) {
  const { colors } = useTheme();
  const [asking, setAsking] = useState(false);

  const onPress = () => {
    if (guardReportDraft && isDraftDirty(useReportDraft.getState().draft)) {
      setAsking(true);
      return;
    }
    goHome();
  };

  return (
    <>
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel="Go to Home"
        hitSlop={8}
        style={{
          width: sizes.touch,
          height: sizes.touch,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Icon name="home" size={22} color={colors.text} />
      </Pressable>
      {guardReportDraft ? (
        <ConfirmSheet
          visible={asking}
          title="Discard this report?"
          message="What you entered will be lost."
          keepLabel="Keep editing"
          confirmLabel="Discard"
          onKeep={() => setAsking(false)}
          onConfirm={() => {
            setAsking(false);
            useReportDraft.getState().reset();
            goHome();
          }}
        />
      ) : null}
    </>
  );
}
