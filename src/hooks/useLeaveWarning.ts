import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigation } from 'expo-router';

/**
 * Keeps the user on the screen while there are changes that are not saved. When
 * `isAsking` is true, ask what to do and call `leave` or `stay`.
 */
export function useLeaveWarning(hasChanges: boolean) {
  const navigation = useNavigation();
  const isAllowed = useRef(false);
  const blockedStep = useRef<() => void>();
  const [isAsking, setIsAsking] = useState(false);

  useEffect(() => {
    // The swipe of iOS cannot be stopped halfway, so it is turned off.
    navigation.setOptions({ gestureEnabled: !hasChanges });
  }, [hasChanges, navigation]);

  useEffect(
    () =>
      // Also called for the back button of Android.
      navigation.addListener('beforeRemove', (event) => {
        if (!hasChanges || isAllowed.current) return;
        event.preventDefault();
        blockedStep.current = () => navigation.dispatch(event.data.action);
        setIsAsking(true);
      }),
    [hasChanges, navigation],
  );

  /** Call this after saving or deleting, before leaving the screen. */
  const allowLeaving = useCallback(() => {
    isAllowed.current = true;
  }, []);

  const leave = useCallback(() => {
    isAllowed.current = true;
    blockedStep.current?.();
  }, []);

  const stay = useCallback(() => setIsAsking(false), []);

  return { isAsking, allowLeaving, leave, stay };
}
