import { supabase } from '../../lib/supabase';
import type { TicketType } from '../types/Ticket';
import type { Trip, TripInput } from '../types/Trip';
import { getDocuments } from './documentService';
import { FileError, removeFiles } from './fileService';
import { getFilePaths, getFlights } from './flightService';
import { getHotelFilePaths, getHotels } from './hotelService';
import { requireInternet } from './networkService';
import { getTicketFilePaths, getTickets } from './ticketService';

const TRIP_COLUMNS = `
  id, name, destination, start_date, end_date,
  flights(boarding_passes!boarding_passes_flight_id_fkey(file_path)),
  hotels(confirmation_path), tickets(type, ticket_files(id)),
  checklist_items(id), notes(id), documents(id)
`;

interface TripRow {
  id: string;
  name: string;
  destination: string;
  start_date: string;
  end_date: string;
  flights: { boarding_passes: { file_path: string | null }[] }[];
  hotels: { confirmation_path: string | null }[];
  tickets: { type: TicketType; ticket_files: { id: string }[] }[];
  checklist_items: { id: string }[];
  notes: { id: string }[];
  documents: { id: string }[];
}

/** Files of the bookings, and documents that the traveler added. */
function countDocuments({ flights, hotels, tickets, documents }: TripRow): number {
  const passes = flights.flatMap((flight) => flight.boarding_passes);
  return (
    passes.filter((pass) => pass.file_path !== null).length +
    hotels.filter((hotel) => hotel.confirmation_path !== null).length +
    tickets.flatMap((ticket) => ticket.ticket_files).length +
    documents.length
  );
}

function toTrip(row: TripRow): Trip {
  const rides = row.tickets.filter(({ type }) => type === 'transport').length;
  return {
    id: row.id,
    name: row.name,
    destination: row.destination,
    startDate: row.start_date,
    endDate: row.end_date,
    itemCounts: {
      flight: row.flights.length,
      hotel: row.hotels.length,
      transport: rides,
      ticket: row.tickets.length - rides,
      checklist: row.checklist_items.length,
      note: row.notes.length,
      document: countDocuments(row),
    },
  };
}

export async function getTrips(): Promise<Trip[]> {
  await requireInternet();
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
  await requireInternet();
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
  await requireInternet();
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
  const [flights, hotels, tickets, documents] = await Promise.all([
    getFlights(id),
    getHotels(id),
    getTickets(id),
    getDocuments(id),
  ]);
  const { error } = await supabase.from('trips').delete().eq('id', id);
  if (error) throw error;
  await removeFiles([
    ...flights.flatMap(getFilePaths),
    ...getHotelFilePaths(hotels),
    ...tickets.flatMap(getTicketFilePaths),
    ...documents.map((document) => document.file),
  ]);
}

export function getDataErrorMessage(error: unknown): string {
  if (error instanceof FileError) return error.message;
  const message = (error as { message?: unknown } | null)?.message;
  if (typeof message === 'string' && /fetch|network/i.test(message)) {
    return 'No connection. Check your internet and try again.';
  }
  return 'Something went wrong. Please try again.';
}
