import { useCallback, useEffect, useState } from 'react';

const VISIBLE_MS = 3000;

/** Message that disappears by itself. */
export function useToast() {
  // An object, so the same message twice starts the time again.
  const [toast, setToast] = useState<{ message: string }>();

  useEffect(() => {
    if (toast === undefined) return undefined;
    const timer = setTimeout(() => setToast(undefined), VISIBLE_MS);
    return () => clearTimeout(timer);
  }, [toast]);

  const showToast = useCallback((message: string) => setToast({ message }), []);
  return { toast: toast?.message, showToast };
}
