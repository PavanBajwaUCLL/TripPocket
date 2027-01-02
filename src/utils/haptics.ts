import { Platform } from 'react-native';
import * as Haptics from 'expo-haptics';

/** Short vibrations of a phone. They are extra, so a failure is never a problem. */
const run = (vibrate: () => Promise<void>) => {
  if (Platform.OS !== 'web') vibrate().catch(() => undefined);
};

/** For every step while choosing, such as a turning wheel. */
export const tick = () => run(Haptics.selectionAsync);

/** For a small action that is done right away, such as ticking off an item. */
export const tap = () =>
  run(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light));
