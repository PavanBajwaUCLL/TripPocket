import { supabase } from '../../lib/supabase';
import type { Trip, TripInput, TripItemType } from '../types/Trip';

const TRIP_COLUMNS =
  'id, name, destination, start_date, end_date, trip_items(type)';

interface TripRow {
  id: string;
  name: string;
  destination: string;
  start_date: string;
  end_date: string;
  trip_items: { type: TripItemType }[];
}

function toTrip(row: TripRow): Trip {
  const itemCounts: Trip['itemCounts'] = {};
  row.trip_items.forEach(({ type }) => {
    itemCounts[type] = (itemCounts[type] ?? 0) + 1;
  });
  return {
    id: row.id,
    name: row.name,
    destination: row.destination,
    startDate: row.start_date,
    endDate: row.end_date,
    itemCounts,
  };
}

export async function getTrips(): Promise<Trip[]> {
  const { data, error } = await supabase
    .from('trips')
    .select(TRIP_COLUMNS)
    .order('start_date')
    .returns<TripRow[]>();
  if (error) throw error;
  return data.map(toTrip);
}

function toColumns(trip: TripInput) {
  return {
    name: trip.destination,
    destination: trip.destination,
    start_date: trip.startDate,
    end_date: trip.endDate,
  };
}

/** The database links the trip to the signed-in user. */
export async function createTrip(trip: TripInput): Promise<Trip> {
  const { data, error } = await supabase
    .from('trips')
    // The table requires a status. The app derives the real one from the dates.
    .insert({ ...toColumns(trip), status: 'planned' })
    .select(TRIP_COLUMNS)
    .single<TripRow>();
  if (error) throw error;
  return toTrip(data);
}

export async function updateTrip(id: string, trip: TripInput): Promise<Trip> {
  const { data, error } = await supabase
    .from('trips')
    .update(toColumns(trip))
    .eq('id', id)
    .select(TRIP_COLUMNS)
    .single<TripRow>();
  if (error) throw error;
  return toTrip(data);
}

/** The database also deletes everything that belongs to the trip. */
export async function deleteTrip(id: string): Promise<void> {
  const { error } = await supabase.from('trips').delete().eq('id', id);
  if (error) throw error;
}

export function getDataErrorMessage(error: unknown): string {
  const message = (error as { message?: unknown } | null)?.message;
  if (typeof message === 'string' && /fetch|network/i.test(message)) {
    return 'No connection. Check your internet and try again.';
  }
  return 'Something went wrong. Please try again.';
}
