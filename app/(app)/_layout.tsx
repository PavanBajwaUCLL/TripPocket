import { useRef } from 'react';
import { Redirect, Stack, usePathname } from 'expo-router';
import { LoadingScreen } from '@/components/LoadingScreen';
import { useAuthStore } from '@/state/useAuthStore';

const TAB_ROUTES = ['index', 'home', 'profile'];

export default function AppLayout() {
  const { isAuthenticated, isReady, isRecovering } = useAuthStore();
  // The start route only opens the splash screen, which decides where to go next.
  const isStartRoute = usePathname() === '/';
  // While signing out the path is briefly '/' too. That must go straight to login.
  const hadSession = useRef(false);
  if (isAuthenticated) hadSession.current = true;

  if (!isReady) return <LoadingScreen />;
  const isSignedOut = !isAuthenticated || isRecovering;
  if (isSignedOut && (!isStartRoute || hadSession.current)) {
    return <Redirect href="/login" />;
  }

  return (
    <Stack
      screenOptions={({ route }) => ({
        // Tabs switch instantly, screens on top of them slide in.
        animation: TAB_ROUTES.includes(route.name) ? 'none' : 'default',
        gestureEnabled: !TAB_ROUTES.includes(route.name),
        headerShown: false,
      })}
    />
  );
}
