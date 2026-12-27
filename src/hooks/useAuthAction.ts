import { useState } from 'react';
import { getAuthErrorMessage } from '../services/authService';

/** Runs an auth request and keeps its loading and error state for the screen. */
export function useAuthAction() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string>();

  const run = async (action: () => Promise<void>) => {
    setError(undefined);
    setIsLoading(true);
    try {
      await action();
    } catch (cause) {
      // Shows the original Supabase error in the console during development.
      if (__DEV__) console.warn('Auth request failed:', cause);
      setError(getAuthErrorMessage(cause));
    } finally {
      setIsLoading(false);
    }
  };

  return { isLoading, error, run };
}
