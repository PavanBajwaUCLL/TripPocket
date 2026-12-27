import { create } from 'zustand';
import {
  createHotel as createHotelService,
  deleteHotel as deleteHotelService,
  getAllHotels,
  getHotels,
  updateHotel as updateHotelService,
} from '../services/hotelService';
import type { Hotel, HotelInput } from '../types/Hotel';
import { compareHotels } from '../utils/hotels';
import { createTripItems, keepTripItems } from './tripItems';
import type { ItemsByTrip } from './tripItems';

interface HotelState {
  /** Hotels per trip. A trip is missing until its hotels have been loaded. */
  hotelsByTrip: ItemsByTrip<Hotel>;
  loadHotels: (tripId: string) => Promise<void>;
  /** Loads the hotels of every trip, to have them without internet. */
  loadAllHotels: () => Promise<void>;
  createHotel: (tripId: string, hotel: HotelInput) => Promise<void>;
  updateHotel: (tripId: string, previous: Hotel, hotel: HotelInput) => Promise<void>;
  deleteHotel: (tripId: string, hotel: Hotel) => Promise<void>;
}

export const useHotelStore = create<HotelState>((set, get) => {
  const items = createTripItems<Hotel>({
    name: 'hotels',
    getItems: () => get().hotelsByTrip,
    setItems: (hotelsByTrip) => set({ hotelsByTrip }),
    compare: compareHotels,
    fetchItems: getHotels,
    fetchAllItems: getAllHotels,
  });

  return {
    hotelsByTrip: {},
    loadHotels: items.load,
    loadAllHotels: items.loadAll,
    createHotel: async (tripId, input) => {
      items.add(tripId, await createHotelService(tripId, input));
    },
    updateHotel: async (tripId, previous, input) => {
      items.replace(tripId, await updateHotelService(previous, input));
    },
    deleteHotel: async (tripId, hotel) => {
      await deleteHotelService(hotel);
      items.remove(tripId, hotel.id);
    },
  };
});

keepTripItems(useHotelStore, 'hotels', (state) => state.hotelsByTrip, {
  hotelsByTrip: {},
});
