import { router, useLocalSearchParams } from 'expo-router';
import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, View } from 'react-native';
import { HomeButton, ScreenContainer, TopBar } from '@/components';

/** Match id from `/match/[id]` or `?id=`. */
export function useMatchId(): string | undefined {
  const { id } = useLocalSearchParams<{ id?: string | string[] }>();
  return Array.isArray(id) ? id[0] : id;
}

export interface MatchScaffoldProps {
  title: string;
  children: ReactNode;
  footer?: ReactNode;
  right?: ReactNode;
  /** Defaults to stepping back one screen. */
  onBack?: () => void;
}

/** Top bar, scrolling body, sticky footer and keyboard avoidance shared by the match screens. */
export function MatchScaffold({ title, children, footer, right, onBack }: MatchScaffoldProps) {
  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScreenContainer scroll footer={footer}>
        <TopBar
          title={title}
          leftIcon="arrow-left"
          onLeftPress={onBack ?? (() => router.back())}
          right={
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              {right}
              <HomeButton />
            </View>
          }
        />
        {children}
      </ScreenContainer>
    </KeyboardAvoidingView>
  );
}
