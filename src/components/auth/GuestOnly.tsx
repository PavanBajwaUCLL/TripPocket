import { Redirect } from 'expo-router';
import { LoadingScreen } from '../LoadingScreen';
import { useAuthStore } from '../../state/useAuthStore';

interface GuestOnlyProps {
  children: React.ReactNode;
}

/** Sends a user who is already signed in to Home. */
export function GuestOnly({ children }: GuestOnlyProps) {
  const { isAuthenticated, isReady, isRecovering } = useAuthStore();

  if (!isReady) return <LoadingScreen />;
  // During recovery the user has a session, but still has to choose a new password.
  if (isAuthenticated && !isRecovering) return <Redirect href="/home" />;

  return <>{children}</>;
}
