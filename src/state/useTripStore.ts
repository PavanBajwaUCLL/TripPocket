import { create } from 'zustand';
import {
  createTrip as createTripService,
  getTrips as getTripsService,
} from '../services/tripService';
import type { NewTrip, Trip } from '../types/Trip';
import { useAuthStore } from './useAuthStore';

interface TripState {
  /** Null until the trips have been loaded for the first time. */
  trips: Trip[] | null;
  loadTrips: () => Promise<void>;
  createTrip: (trip: NewTrip) => Promise<void>;
}

export const useTripStore = create<TripState>((set) => ({
  trips: null,
  loadTrips: async () => {
    const userId = useAuthStore.getState().user?.id;
    const trips = await getTripsService();
    // Ignore an answer that arrives after switching accounts.
    if (userId === useAuthStore.getState().user?.id) set({ trips });
  },
  createTrip: async (newTrip) => {
    const trip = await createTripService(newTrip);
    set(({ trips }) => ({
      trips: [...(trips ?? []), trip].sort((a, b) =>
        a.startDate.localeCompare(b.startDate),
      ),
    }));
  },
}));

// Never show the trips of the previous account.
useAuthStore.subscribe((state, previous) => {
  if (state.user?.id !== previous.user?.id) useTripStore.setState({ trips: null });
});
