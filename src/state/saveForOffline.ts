import { saveFilesOnDevice } from '../services/fileService';
import { getFilePaths } from '../services/flightService';
import { getHotelFilePaths } from '../services/hotelService';
import { getTicketFilePaths } from '../services/ticketService';
import { getTripPhase } from '../utils/trips';
import { useChecklistStore } from './useChecklistStore';
import { useDocumentStore } from './useDocumentStore';
import { useFlightStore } from './useFlightStore';
import { useHotelStore } from './useHotelStore';
import { useNoteStore } from './useNoteStore';
import { usePlanStore } from './usePlanStore';
import { useTicketStore } from './useTicketStore';
import { useTripStore } from './useTripStore';

let isSaving = false;

/**
 * Saves every section of all trips, and the files of trips that are not over yet, so
 * they also open without internet when you never looked at them before.
 */
export async function saveForOffline(): Promise<void> {
  if (isSaving) return;
  isSaving = true;
  try {
    await Promise.all([
      useFlightStore.getState().loadAllFlights(),
      useHotelStore.getState().loadAllHotels(),
      useTicketStore.getState().loadAllTickets(),
      useChecklistStore.getState().loadAllChecklists(),
      useNoteStore.getState().loadAllNotes(),
      useDocumentStore.getState().loadAllDocuments(),
      usePlanStore.getState().loadAllPlans(),
    ]);
    const { flightsByTrip } = useFlightStore.getState();
    const { hotelsByTrip } = useHotelStore.getState();
    const { ticketsByTrip } = useTicketStore.getState();
    const { documentsByTrip } = useDocumentStore.getState();
    const paths = (useTripStore.getState().trips ?? [])
      .filter((trip) => getTripPhase(trip) !== 'past')
      .flatMap(({ id }) => [
        ...(flightsByTrip[id] ?? []).flatMap(getFilePaths),
        ...getHotelFilePaths(hotelsByTrip[id] ?? []),
        ...(ticketsByTrip[id] ?? []).flatMap(getTicketFilePaths),
        ...(documentsByTrip[id] ?? []).map((document) => document.file),
      ]);
    await saveFilesOnDevice(paths);
  } catch (error) {
    // Runs in the background. It tries again the next time Home opens.
    if (__DEV__) console.warn('Not saved for offline use:', error);
  } finally {
    isSaving = false;
  }
}
