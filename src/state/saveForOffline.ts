import { saveFilesOnDevice } from '../services/fileService';
import { getFilePaths } from '../services/flightService';
import { getHotelFilePaths } from '../services/hotelService';
import { getTripPhase } from '../utils/trips';
import { useFlightStore } from './useFlightStore';
import { useHotelStore } from './useHotelStore';
import { useTripStore } from './useTripStore';

let isSaving = false;

/**
 * Saves all flights and hotels, and the files of trips that are not over yet, so
 * they also open without internet when you never looked at them before.
 */
export async function saveForOffline(): Promise<void> {
  if (isSaving) return;
  isSaving = true;
  try {
    await Promise.all([
      useFlightStore.getState().loadAllFlights(),
      useHotelStore.getState().loadAllHotels(),
    ]);
    const { flightsByTrip } = useFlightStore.getState();
    const { hotelsByTrip } = useHotelStore.getState();
    const paths = (useTripStore.getState().trips ?? [])
      .filter((trip) => getTripPhase(trip) !== 'past')
      .flatMap(({ id }) => [
        ...(flightsByTrip[id] ?? []).flatMap(getFilePaths),
        ...getHotelFilePaths(hotelsByTrip[id] ?? []),
      ]);
    await saveFilesOnDevice(paths);
  } catch (error) {
    // Runs in the background. It tries again the next time Home opens.
    if (__DEV__) console.warn('Not saved for offline use:', error);
  } finally {
    isSaving = false;
  }
}
