import { create } from 'zustand';
import {
  addTraveler as addTravelerService,
  createFlight as createFlightService,
  deleteFlight as deleteFlightService,
  deleteTraveler as deleteTravelerService,
  getAllFlights,
  getFlights as getFlightsService,
  updateFlight as updateFlightService,
  updateTraveler as updateTravelerService,
} from '../services/flightService';
import { isOffline } from '../services/networkService';
import { readSaved, save } from '../services/savedDataService';
import type { Flight, FlightInput, TravelerInput } from '../types/Flight';
import { useAuthStore } from './useAuthStore';
import { useTripStore } from './useTripStore';

type FlightsByTrip = Record<string, Flight[] | undefined>;

interface FlightState {
  /** Flights per trip. A trip is missing until its flights have been loaded. */
  flightsByTrip: FlightsByTrip;
  loadFlights: (tripId: string) => Promise<void>;
  /** Loads the flights of every trip, to have them without internet. */
  loadAllFlights: () => Promise<void>;
  createFlight: (
    tripId: string,
    flight: FlightInput,
    traveler: TravelerInput,
  ) => Promise<void>;
  updateFlight: (tripId: string, id: string, flight: FlightInput) => Promise<void>;
  deleteFlight: (tripId: string, id: string) => Promise<void>;
  addTraveler: (
    tripId: string,
    flightId: string,
    traveler: TravelerInput,
  ) => Promise<void>;
  updateTraveler: (
    tripId: string,
    flightId: string,
    currentName: string,
    traveler: TravelerInput,
  ) => Promise<void>;
  deleteTraveler: (tripId: string, flightId: string, name: string) => Promise<void>;
}

const savedKey = (userId: string) => `${userId}.flights`;

const byDeparture = (a: Flight, b: Flight) =>
  `${a.date}${a.departure}`.localeCompare(`${b.date}${b.departure}`);

export const useFlightStore = create<FlightState>((set, get) => {
  const change = (tripId: string, update: (flights: Flight[]) => Flight[]) =>
    set(({ flightsByTrip }) => ({
      flightsByTrip: {
        ...flightsByTrip,
        [tripId]: update(flightsByTrip[tripId] ?? []).sort(byDeparture),
      },
    }));

  const replace = (tripId: string, flight: Flight) =>
    change(tripId, (flights) =>
      flights.map((current) => (current.id === flight.id ? flight : current)),
    );

  return {
    flightsByTrip: {},
    loadFlights: async (tripId) => {
      const userId = useAuthStore.getState().user?.id;
      // Ignore an answer that arrives after switching accounts.
      const isSameUser = () => userId === useAuthStore.getState().user?.id;
      const hasFlights = () => get().flightsByTrip[tripId] !== undefined;

      if (!hasFlights() && userId !== undefined) {
        const saved = await readSaved<FlightsByTrip>(savedKey(userId));
        if (saved !== null && isSameUser()) {
          set(({ flightsByTrip }) => ({ flightsByTrip: { ...saved, ...flightsByTrip } }));
        }
      }
      // The saved flights are enough without internet.
      if (hasFlights() && (await isOffline())) return;

      const flights = await getFlightsService(tripId);
      if (isSameUser()) change(tripId, () => flights);
    },
    loadAllFlights: async () => {
      const userId = useAuthStore.getState().user?.id;
      const all = await getAllFlights();
      if (userId !== useAuthStore.getState().user?.id) return;
      const flightsByTrip: FlightsByTrip = {};
      (useTripStore.getState().trips ?? []).forEach(({ id }) => {
        flightsByTrip[id] = (all[id] ?? []).sort(byDeparture);
      });
      set({ flightsByTrip });
    },
    createFlight: async (tripId, input, traveler) => {
      const flight = await createFlightService(tripId, input, traveler);
      change(tripId, (flights) => [...flights, flight]);
    },
    updateFlight: async (tripId, id, input) => {
      replace(tripId, await updateFlightService(id, input));
    },
    deleteFlight: async (tripId, id) => {
      await deleteFlightService(id);
      change(tripId, (flights) => flights.filter((flight) => flight.id !== id));
    },
    addTraveler: async (tripId, flightId, traveler) => {
      replace(tripId, await addTravelerService(flightId, traveler));
    },
    updateTraveler: async (tripId, flightId, currentName, traveler) => {
      replace(tripId, await updateTravelerService(flightId, currentName, traveler));
    },
    deleteTraveler: async (tripId, flightId, name) => {
      replace(tripId, await deleteTravelerService(flightId, name));
    },
  };
});

// Never show the flights of the previous account.
useAuthStore.subscribe((state, previous) => {
  if (state.user?.id !== previous.user?.id) {
    useFlightStore.setState({ flightsByTrip: {} });
  }
});

// Keep a copy on the device for use without internet.
useFlightStore.subscribe(({ flightsByTrip }, previous) => {
  const userId = useAuthStore.getState().user?.id;
  if (
    userId !== undefined &&
    flightsByTrip !== previous.flightsByTrip &&
    Object.keys(flightsByTrip).length > 0
  ) {
    save(savedKey(userId), flightsByTrip);
  }
});
