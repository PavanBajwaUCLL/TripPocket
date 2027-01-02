import { useCallback, useState } from 'react';

/**
 * Runs a request and keeps its loading and error state for the screen.
 * Pass a function defined outside the component, so `run` stays the same.
 */
export function useAction(getErrorMessage: (error: unknown) => string) {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string>();

  const run = useCallback(
    async (action: () => Promise<void>) => {
      setError(undefined);
      setIsLoading(true);
      try {
        await action();
      } catch (cause) {
        // Shows the original Supabase error in the console during development.
        if (__DEV__) console.warn('Request failed:', cause);
        setError(getErrorMessage(cause));
      } finally {
        setIsLoading(false);
      }
    },
    [getErrorMessage],
  );

  return { isLoading, error, run };
}
