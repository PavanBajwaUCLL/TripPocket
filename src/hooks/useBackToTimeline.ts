import { useState } from 'react';
import { router, useNavigation } from 'expo-router';

/**
 * A booking can be opened from its own list and from the timeline. Going back
 * leads to where the user came from.
 */
export function useBackToTimeline(label: string, goBack: () => void) {
  const navigation = useNavigation();
  // This screen is the top one when it opens, so the one below it is the origin.
  const [isFromTimeline] = useState(() => {
    const state = navigation.getState();
    return state?.routes[state.index - 1]?.name === 'trips/[id]/timeline/index';
  });

  return isFromTimeline
    ? { backLabel: 'Timeline', onBack: () => router.back() }
    : { backLabel: label, onBack: goBack };
}
