import { TextInput, View } from 'react-native';
import { AppText } from '@/components';
import { useReportDraft } from '@/store/useReportDraft';
import { radius, spacing, typography, useTheme } from '@/theme';

/** "Describe the place (optional)" free-text field. */
export function PlaceNoteInput() {
  const { colors } = useTheme();
  const placeNote = useReportDraft((s) => s.draft.placeNote);
  const patch = useReportDraft((s) => s.patch);
  return (
    <View style={{ gap: spacing.sm }}>
      <AppText variant="label" muted>
        Describe the place (optional)
      </AppText>
      <TextInput
        value={placeNote}
        onChangeText={(v) => patch({ placeNote: v })}
        placeholder="e.g., near the big windows on the 2nd floor"
        placeholderTextColor={colors.textMuted}
        accessibilityLabel="Describe the place, optional"
        style={[
          typography.body,
          {
            color: colors.text,
            minHeight: 48,
            paddingHorizontal: spacing.md,
            borderRadius: radius.button,
            borderWidth: 1,
            borderColor: colors.border,
            backgroundColor: colors.surface,
          },
        ]}
      />
    </View>
  );
}
