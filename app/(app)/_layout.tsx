import { Redirect, Stack, usePathname } from 'expo-router';
import { LoadingScreen } from '@/components/LoadingScreen';
import { useAuthStore } from '@/state/useAuthStore';

export default function AppLayout() {
  const { isAuthenticated, isReady, isRecovering } = useAuthStore();
  // The start route only opens the splash screen, which decides where to go next.
  const isStartRoute = usePathname() === '/';

  if (!isReady) return <LoadingScreen />;
  if (!isStartRoute && (!isAuthenticated || isRecovering)) {
    return <Redirect href="/login" />;
  }

  return <Stack screenOptions={{ animation: 'none', headerShown: false }} />;
}
