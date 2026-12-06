import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Tabs } from 'expo-router/js-tabs';
import type { ComponentProps } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { fonts, spacing, useTheme } from '@/theme';

type FeatherName = ComponentProps<typeof Feather>['name'];

const TABS: { name: string; title: string; icon: FeatherName }[] = [
  { name: 'index', title: 'Home', icon: 'home' },
  { name: 'map', title: 'Map', icon: 'map' },
  { name: 'report', title: 'Report', icon: 'plus-circle' },
  { name: 'chats', title: 'Chats', icon: 'message-circle' },
  { name: 'profile', title: 'Profile', icon: 'user' },
];

export default function TabLayout() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.linkText,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarLabelStyle: { fontFamily: fonts.semibold, fontSize: 11 },
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
          // No fixed height: the bar grows with the system font scale.
          minHeight: 56 + insets.bottom,
          paddingTop: spacing.xs,
          paddingBottom: insets.bottom + spacing.xs,
        },
        sceneStyle: { backgroundColor: colors.bg },
      }}
    >
      {TABS.map((t) => (
        <Tabs.Screen
          key={t.name}
          name={t.name}
          options={{
            title: t.title,
            tabBarAccessibilityLabel: t.title,
            tabBarIcon: ({ color, size }) => (
              <Feather name={t.icon} size={size} color={color as string} />
            ),
          }}
          listeners={
            t.name === 'report'
              ? {
                  // Report opens the Found / Lost choice, not a plain tab screen.
                  tabPress: (e) => {
                    e.preventDefault();
                    router.push('/report-choice');
                  },
                }
              : undefined
          }
        />
      ))}
    </Tabs>
  );
}
