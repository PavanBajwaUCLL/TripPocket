import { useCallback, useRef } from 'react';
import { Platform } from 'react-native';

/**
 * iOS cannot open something else, such as the photos or a dialog, or leave the
 * screen while a Modal is closing. `runAfterDismiss` waits for that on iOS. Pass
 * `onDismiss` to the Modal, and close it yourself.
 */
export function useAfterDismiss() {
  const nextStep = useRef<() => void>();

  const runNextStep = useCallback(() => {
    const step = nextStep.current;
    nextStep.current = undefined;
    step?.();
  }, []);

  const runAfterDismiss = useCallback(
    (step: () => void) => {
      nextStep.current = step;
      if (Platform.OS !== 'ios') runNextStep();
    },
    [runNextStep],
  );

  return {
    runAfterDismiss,
    onDismiss: Platform.OS === 'ios' ? runNextStep : undefined,
  };
}
