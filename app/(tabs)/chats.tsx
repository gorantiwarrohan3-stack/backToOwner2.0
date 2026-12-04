import { PlaceholderScreen } from '@/components';
import { useThreads } from '@/data/hooks';

export default function ChatsScreen() {
  const { data } = useThreads();
  return (
    <PlaceholderScreen
      topBar={{ title: 'Chats' }}
      icon="message-circle"
      title="Chats"
      message={`Chat list arrives in Phase 5. Mock repository has ${data?.length ?? '…'} thread(s).`}
    />
  );
}
