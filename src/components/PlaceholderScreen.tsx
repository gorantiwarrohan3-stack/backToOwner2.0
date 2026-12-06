import type { ReactNode } from 'react';
import { ScreenContainer } from './ScreenContainer';
import { TopBar, type TopBarProps } from './TopBar';
import { EmptyState, type EmptyStateProps } from './EmptyState';

export interface PlaceholderScreenProps extends EmptyStateProps {
  topBar: TopBarProps;
  children?: ReactNode;
}

/** Phase 0 stand-in for tab screens that get real content in later phases. */
export function PlaceholderScreen({ topBar, children, ...empty }: PlaceholderScreenProps) {
  return (
    <ScreenContainer scroll header={<TopBar {...topBar} />}>
      <EmptyState {...empty} />
      {children}
    </ScreenContainer>
  );
}
