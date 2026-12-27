import { create } from 'zustand';
import {
  createTrip as createTripService,
  deleteTrip as deleteTripService,
  getTrips as getTripsService,
  updateTrip as updateTripService,
} from '../services/tripService';
import type { Trip, TripInput } from '../types/Trip';
import { useAuthStore } from './useAuthStore';

interface TripState {
  /** Null until the trips have been loaded for the first time. */
  trips: Trip[] | null;
  loadTrips: () => Promise<void>;
  createTrip: (trip: TripInput) => Promise<void>;
  updateTrip: (id: string, trip: TripInput) => Promise<void>;
  deleteTrip: (id: string) => Promise<void>;
}

const byStartDate = (a: Trip, b: Trip) => a.startDate.localeCompare(b.startDate);

export const useTripStore = create<TripState>((set) => ({
  trips: null,
  loadTrips: async () => {
    const userId = useAuthStore.getState().user?.id;
    const trips = await getTripsService();
    // Ignore an answer that arrives after switching accounts.
    if (userId === useAuthStore.getState().user?.id) set({ trips });
  },
  createTrip: async (input) => {
    const trip = await createTripService(input);
    set(({ trips }) => ({ trips: [...(trips ?? []), trip].sort(byStartDate) }));
  },
  updateTrip: async (id, input) => {
    const trip = await updateTripService(id, input);
    set(({ trips }) => ({
      trips: (trips ?? [])
        .map((current) => (current.id === id ? trip : current))
        .sort(byStartDate),
    }));
  },
  deleteTrip: async (id) => {
    await deleteTripService(id);
    set(({ trips }) => ({
      trips: (trips ?? []).filter((trip) => trip.id !== id),
    }));
  },
}));

// Never show the trips of the previous account.
useAuthStore.subscribe((state, previous) => {
  if (state.user?.id !== previous.user?.id) useTripStore.setState({ trips: null });
});
