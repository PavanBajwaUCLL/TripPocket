import { create } from 'zustand';
import {
  createFlight as createFlightService,
  deleteFlight as deleteFlightService,
  getFlights as getFlightsService,
  updateFlight as updateFlightService,
} from '../services/flightService';
import type { Flight, FlightInput } from '../types/Flight';
import { useAuthStore } from './useAuthStore';

interface FlightState {
  /** Flights per trip. A trip is missing until its flights have been loaded. */
  flightsByTrip: Record<string, Flight[] | undefined>;
  loadFlights: (tripId: string) => Promise<void>;
  createFlight: (tripId: string, flight: FlightInput) => Promise<void>;
  updateFlight: (tripId: string, id: string, flight: FlightInput) => Promise<void>;
  deleteFlight: (tripId: string, id: string) => Promise<void>;
}

const byDeparture = (a: Flight, b: Flight) =>
  `${a.date}${a.departure}`.localeCompare(`${b.date}${b.departure}`);

export const useFlightStore = create<FlightState>((set) => {
  const change = (tripId: string, update: (flights: Flight[]) => Flight[]) =>
    set(({ flightsByTrip }) => ({
      flightsByTrip: {
        ...flightsByTrip,
        [tripId]: update(flightsByTrip[tripId] ?? []).sort(byDeparture),
      },
    }));

  return {
    flightsByTrip: {},
    loadFlights: async (tripId) => {
      const userId = useAuthStore.getState().user?.id;
      const flights = await getFlightsService(tripId);
      // Ignore an answer that arrives after switching accounts.
      if (userId === useAuthStore.getState().user?.id) change(tripId, () => flights);
    },
    createFlight: async (tripId, input) => {
      const flight = await createFlightService(tripId, input);
      change(tripId, (flights) => [...flights, flight]);
    },
    updateFlight: async (tripId, id, input) => {
      const flight = await updateFlightService(id, input);
      change(tripId, (flights) =>
        flights.map((current) => (current.id === id ? flight : current)),
      );
    },
    deleteFlight: async (tripId, id) => {
      await deleteFlightService(id);
      change(tripId, (flights) => flights.filter((flight) => flight.id !== id));
    },
  };
});

// Never show the flights of the previous account.
useAuthStore.subscribe((state, previous) => {
  if (state.user?.id !== previous.user?.id) {
    useFlightStore.setState({ flightsByTrip: {} });
  }
});
