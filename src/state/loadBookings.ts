import { useFlightStore } from './useFlightStore';
import { useHotelStore } from './useHotelStore';
import { usePlanStore } from './usePlanStore';
import { useTicketStore } from './useTicketStore';

/** Loads all flights, hotels and tickets of a trip. */
export async function loadBookings(tripId: string): Promise<void> {
  await Promise.all([
    useFlightStore.getState().loadFlights(tripId),
    useHotelStore.getState().loadHotels(tripId),
    useTicketStore.getState().loadTickets(tripId),
  ]);
}

export async function loadTimeline(tripId: string): Promise<void> {
  await Promise.all([loadBookings(tripId), usePlanStore.getState().loadPlans(tripId)]);
}
