import { PlaceholderScreen } from '@/components';
import { useItemList } from '@/data/hooks';

export default function HomeScreen() {
  const { data } = useItemList();
  return (
    <PlaceholderScreen
      topBar={{ title: 'BackToOwner' }}
      icon="home"
      title="Home"
      message={`Feed arrives in Phase 1. Mock repository has ${data?.length ?? '…'} open items.`}
    />
  );
}
