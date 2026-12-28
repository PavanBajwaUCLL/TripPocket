import { useState } from 'react';
import { router, useNavigation } from 'expo-router';

const ORIGIN_LABELS: Record<string, string> = {
  'trips/[id]/timeline/index': 'Timeline',
  'trips/[id]/flights/[flightId]/index': 'Previous flight',
};

/**
 * A booking can be opened from its own list, from the timeline and from the
 * flight before it. Going back leads to where the user came from.
 */
export function useBackToTimeline(label: string, goBack: () => void) {
  const navigation = useNavigation();
  // This screen is the top one when it opens, so the one below it is the origin.
  const [originLabel] = useState(() => {
    const state = navigation.getState();
    const origin = state?.routes[state.index - 1]?.name;
    return origin === undefined ? undefined : ORIGIN_LABELS[origin];
  });

  return originLabel !== undefined
    ? { backLabel: originLabel, onBack: () => router.back() }
    : { backLabel: label, onBack: goBack };
}
