import { create } from 'zustand';
import {
  createTrip as createTripService,
  deleteTrip as deleteTripService,
  getTrips as getTripsService,
  updateTrip as updateTripService,
} from '../services/tripService';
import { isOffline } from '../services/networkService';
import { readSaved, save } from '../services/savedDataService';
import type { Trip, TripInput } from '../types/Trip';
import { isSame } from '../utils/isSame';
import { useAuthStore } from './useAuthStore';

interface TripState {
  /** Null until the trips have been loaded for the first time. */
  trips: Trip[] | null;
  loadTrips: () => Promise<void>;
  createTrip: (trip: TripInput) => Promise<void>;
  updateTrip: (id: string, trip: TripInput) => Promise<void>;
  deleteTrip: (id: string) => Promise<void>;
}

const savedKey = (userId: string) => `${userId}.trips`;

const byStartDate = (a: Trip, b: Trip) => a.startDate.localeCompare(b.startDate);

export const useTripStore = create<TripState>((set, get) => ({
  trips: null,
  loadTrips: async () => {
    const userId = useAuthStore.getState().user?.id;
    // Ignore an answer that arrives after switching accounts.
    const isSameUser = () => userId === useAuthStore.getState().user?.id;

    if (get().trips === null && userId !== undefined) {
      const saved = await readSaved<Trip[]>(savedKey(userId));
      if (saved !== null && get().trips === null && isSameUser()) {
        set({ trips: saved });
      }
    }
    // The saved trips are enough without internet.
    if (get().trips !== null && (await isOffline())) return;

    const trips = await getTripsService();
    // Nothing is drawn again when nothing has changed.
    if (isSameUser() && !isSame(get().trips, trips)) set({ trips });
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

// Keep a copy on the device for use without internet.
useTripStore.subscribe(({ trips }, previous) => {
  const userId = useAuthStore.getState().user?.id;
  if (userId !== undefined && trips !== null && trips !== previous.trips) {
    save(savedKey(userId), trips);
  }
});
