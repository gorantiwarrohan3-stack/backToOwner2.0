import { useState } from 'react';
import { View } from 'react-native';
import { AppText, Button, ConfirmSheet, useToast } from '@/components';
import { spacing } from '@/theme';
import { FINISH_PICKUP_HINT } from '@/utils/match';

export interface ItemActionsProps {
  /** Found item that is not the user's: offers "This might be mine". */
  canClaim: boolean;
  /** The user's own open post: offers Edit and Close post. */
  isMine: boolean;
  /** A pickup is set for this post, so it cannot be closed yet. */
  closeBlocked: boolean;
  onClaim: () => void;
  onClose: () => void;
}

/** Item detail actions. Closing asks for confirmation first. */
export function ItemActions({
  canClaim,
  isMine,
  closeBlocked,
  onClaim,
  onClose,
}: ItemActionsProps) {
  const toast = useToast();
  const [asking, setAsking] = useState(false);
  if (!canClaim && !isMine) return null;
  return (
    <View style={{ gap: spacing.sm }}>
      {canClaim ? <Button label="This might be mine" onPress={onClaim} /> : null}
      {isMine ? (
        <>
          <Button
            label="Edit"
            variant="outline"
            onPress={() => toast.show('Not available in this prototype')}
          />
          <Button
            label="Close post"
            variant="outline"
            disabled={closeBlocked}
            onPress={() => setAsking(true)}
          />
          {closeBlocked ? (
            <AppText variant="caption" muted>
              {FINISH_PICKUP_HINT}
            </AppText>
          ) : null}
          <ConfirmSheet
            visible={asking}
            title="Close this post?"
            message="It will be removed from Home and the Map."
            keepLabel="Keep post"
            confirmLabel="Close post"
            onKeep={() => setAsking(false)}
            onConfirm={() => {
              setAsking(false);
              onClose();
            }}
          />
        </>
      ) : null}
    </View>
  );
}
