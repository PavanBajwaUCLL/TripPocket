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
import type { Flight, FlightInput, TravelerInput } from '../types/Flight';
import { createTripItems, keepTripItems } from './tripItems';
import type { ItemsByTrip } from './tripItems';

interface FlightState {
  /** Flights per trip. A trip is missing until its flights have been loaded. */
  flightsByTrip: ItemsByTrip<Flight>;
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

const byDeparture = (a: Flight, b: Flight) =>
  `${a.date}${a.departure}`.localeCompare(`${b.date}${b.departure}`);

export const useFlightStore = create<FlightState>((set, get) => {
  const items = createTripItems<Flight>({
    name: 'flights',
    getItems: () => get().flightsByTrip,
    setItems: (flightsByTrip) => set({ flightsByTrip }),
    compare: byDeparture,
    fetchItems: getFlightsService,
    fetchAllItems: getAllFlights,
  });

  return {
    flightsByTrip: {},
    loadFlights: items.load,
    loadAllFlights: items.loadAll,
    createFlight: async (tripId, input, traveler) => {
      items.add(tripId, await createFlightService(tripId, input, traveler));
    },
    updateFlight: async (tripId, id, input) => {
      items.replace(tripId, await updateFlightService(id, input));
    },
    deleteFlight: async (tripId, id) => {
      await deleteFlightService(id);
      items.remove(tripId, id);
    },
    addTraveler: async (tripId, flightId, traveler) => {
      items.replace(tripId, await addTravelerService(flightId, traveler));
    },
    updateTraveler: async (tripId, flightId, currentName, traveler) => {
      items.replace(
        tripId,
        await updateTravelerService(flightId, currentName, traveler),
      );
    },
    deleteTraveler: async (tripId, flightId, name) => {
      items.replace(tripId, await deleteTravelerService(flightId, name));
    },
  };
});

keepTripItems(useFlightStore, 'flights', (state) => state.flightsByTrip, {
  flightsByTrip: {},
});
