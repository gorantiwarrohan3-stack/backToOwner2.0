import { router } from 'expo-router';
import { Card, HomeButton, ListRow, ScreenContainer, TopBar, useToast } from '@/components';

const ROWS = ['Settings', 'Help', 'About BackToOwner', 'Sign out'] as const;

/** Hamburger menu. Every row is a stub in this prototype. */
export function MenuScreen() {
  const toast = useToast();
  const leave = () => (router.canGoBack() ? router.back() : router.replace('/'));
  return (
    <ScreenContainer
      scroll
      header={
        <TopBar title="Menu" leftIcon="arrow-left" onLeftPress={leave} right={<HomeButton />} />
      }
    >
      <Card>
        {ROWS.map((label) => (
          <ListRow
            key={label}
            label={label}
            onPress={() => toast.show('Not available in this prototype')}
          />
        ))}
      </Card>
    </ScreenContainer>
  );
}
