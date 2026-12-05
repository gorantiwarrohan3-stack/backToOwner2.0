import { useLocalSearchParams } from 'expo-router';
import { PostedStep } from '@/screens/report/PostedStep';

export default function PostedScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  return <PostedStep status="found" id={id} />;
}
