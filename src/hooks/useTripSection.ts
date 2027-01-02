import { useCallback } from 'react';
import { useFocusEffect } from 'expo-router';
import { getDataErrorMessage } from '../services';
import { useTripStore } from '../state/useTripStore';
import { useAction } from './useAction';
import { useIsOffline } from './useIsOffline';

/** Loads one section of a trip, such as its flights, every time the screen opens. */
export function useTripSection(
  tripId: string,
  loadSection: (tripId: string) => Promise<void>,
) {
  const trip = useTripStore((state) =>
    state.trips?.find((item) => item.id === tripId),
  );
  const loadTrips = useTripStore((state) => state.loadTrips);
  const { error, run } = useAction(getDataErrorMessage);

  const isOffline = useIsOffline();

  const reload = useCallback(
    () =>
      run(async () => {
        const needsTrips = useTripStore.getState().trips === null;
        await Promise.all([loadSection(tripId), needsTrips && loadTrips()]);
      }),
    [loadSection, loadTrips, run, tripId],
  );

  useFocusEffect(
    useCallback(() => {
      reload();
      // Also loads the latest version when the internet is back.
    }, [isOffline, reload]),
  );

  return { trip, error, reload };
}
