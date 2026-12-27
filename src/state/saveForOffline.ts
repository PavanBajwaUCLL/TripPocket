import { saveFilesOnDevice } from '../services/fileService';
import { getFilePaths } from '../services/flightService';
import { getTripPhase } from '../utils/trips';
import { useFlightStore } from './useFlightStore';
import { useTripStore } from './useTripStore';

let isSaving = false;

/**
 * Saves all flights, and the boarding passes of trips that are not over yet,
 * so they also open without internet when you never looked at them before.
 */
export async function saveForOffline(): Promise<void> {
  if (isSaving) return;
  isSaving = true;
  try {
    await useFlightStore.getState().loadAllFlights();
    const { flightsByTrip } = useFlightStore.getState();
    const paths = (useTripStore.getState().trips ?? [])
      .filter((trip) => getTripPhase(trip) !== 'past')
      .flatMap((trip) => flightsByTrip[trip.id] ?? [])
      .flatMap(getFilePaths);
    await saveFilesOnDevice(paths);
  } catch (error) {
    // Runs in the background. It tries again the next time Home opens.
    if (__DEV__) console.warn('Not saved for offline use:', error);
  } finally {
    isSaving = false;
  }
}
