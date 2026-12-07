import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
  Inter_800ExtraBold,
  useFonts,
} from '@expo-google-fonts/inter';
import { Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ToastProvider } from '@/components';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useDemoHydrated } from '@/store/useDemoHydrated';
import { useSettings } from '@/store/useSettings';
import { useTheme } from '@/theme';
import { buildNavigationTheme } from '@/theme/navigationTheme';

SplashScreen.preventAutoHideAsync().catch(() => undefined);

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
    Inter_800ExtraBold,
  });
  const hydrated = useSettings((s) => s.hydrated);
  const hydrate = useSettings((s) => s.hydrate);
  const { colors, isDark } = useTheme();
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  const demoReady = useDemoHydrated();
  const ready = fontsLoaded && hydrated && demoReady;
  useEffect(() => {
    if (ready) SplashScreen.hideAsync().catch(() => undefined);
  }, [ready]);

  if (!ready) return null;

  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: colors.bg }}>
      <SafeAreaProvider>
        <ThemeProvider value={buildNavigationTheme(colors, isDark)}>
          <ToastProvider>
            <StatusBar style={isDark ? 'light' : 'dark'} />
            <Stack
              screenOptions={{
                headerShown: false,
                animation: reduceMotion ? 'none' : 'default',
                contentStyle: { backgroundColor: colors.bg },
              }}
            >
              <Stack.Screen name="(tabs)" />
              <Stack.Screen name="report-choice" options={{ presentation: 'modal' }} />
              <Stack.Screen name="report" options={{ presentation: 'card' }} />
              <Stack.Screen name="match" options={{ presentation: 'card' }} />
              <Stack.Screen name="item" options={{ presentation: 'card' }} />
              <Stack.Screen name="menu" />
              <Stack.Screen name="demo" />
              {__DEV__ ? <Stack.Screen name="dev-components" /> : null}
            </Stack>
          </ToastProvider>
        </ThemeProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
