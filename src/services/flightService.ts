import { supabase } from '../../lib/supabase';
import type {
  Flight,
  FlightInput,
  FlightLeg,
  FlightStop,
  PassInput,
  TravelerInput,
} from '../types/Flight';
import { fromTimestamp, toTimestamp } from '../utils/date';
import { removeFiles, uploadFile } from './fileService';
import { requireInternet } from './networkService';

const LEG_COLUMNS = 'departs_at, airline, flight_number, terminal';
const FLIGHT_COLUMNS = `
  id, from_city, to_city, booking_reference, ${LEG_COLUMNS},
  flight_stops!flight_stops_flight_id_fkey(id, position, city, ${LEG_COLUMNS}),
  boarding_passes!boarding_passes_flight_id_fkey(
    id, stop_id, traveler_name, seat, file_path, created_at
  )
`;

interface LegRow {
  departs_at: string;
  airline: string;
  flight_number: string;
  terminal: string;
}

interface StopRow extends LegRow {
  id: string;
  position: number;
  city: string;
}

interface PassRow {
  id: string;
  stop_id: string | null;
  traveler_name: string;
  seat: string;
  file_path: string | null;
  created_at: string;
}

interface FlightRow extends LegRow {
  id: string;
  from_city: string;
  to_city: string;
  booking_reference: string;
  flight_stops: StopRow[];
  boarding_passes: PassRow[];
}

function toLeg(row: LegRow): FlightLeg {
  const { date, time } = fromTimestamp(row.departs_at);
  return {
    date,
    departure: time,
    airline: row.airline,
    flightNumber: row.flight_number,
    terminal: row.terminal,
  };
}

function toFlight(row: FlightRow): Flight {
  const stops = [...row.flight_stops].sort((a, b) => a.position - b.position);
  const getLeg = (stopId: string | null) =>
    stops.findIndex((stop) => stop.id === stopId) + 1;

  return {
    id: row.id,
    from: row.from_city,
    to: row.to_city,
    bookingReference: row.booking_reference,
    ...toLeg(row),
    stops: stops.map((stop) => ({ id: stop.id, city: stop.city, ...toLeg(stop) })),
    // The traveler who was added first comes first.
    passes: [...row.boarding_passes]
      .sort((a, b) => a.created_at.localeCompare(b.created_at))
      .map((pass) => ({
        id: pass.id,
        leg: getLeg(pass.stop_id),
        travelerName: pass.traveler_name,
        seat: pass.seat,
        file: pass.file_path,
      })),
  };
}

function toLegColumns(leg: FlightLeg): LegRow {
  return {
    departs_at: toTimestamp(leg.date, leg.departure),
    airline: leg.airline,
    flight_number: leg.flightNumber,
    terminal: leg.terminal,
  };
}

function toFlightColumns(flight: FlightInput) {
  return {
    from_city: flight.from,
    to_city: flight.to,
    booking_reference: flight.bookingReference,
    ...toLegColumns(flight),
  };
}

/** Paths of all boarding passes of a flight. */
export function getFilePaths(flight: Flight): string[] {
  return flight.passes.map((pass) => pass.file).filter((path) => path !== null);
}

async function getFlight(id: string): Promise<Flight> {
  const { data, error } = await supabase
    .from('flights')
    .select(FLIGHT_COLUMNS)
    .eq('id', id)
    .single<FlightRow>();
  if (error) throw error;
  return toFlight(data);
}

/** The saved version after a change. Files that are no longer used are removed. */
async function finishChange(previous: Flight): Promise<Flight> {
  const flight = await getFlight(previous.id);
  const paths = getFilePaths(flight);
  await removeFiles(getFilePaths(previous).filter((path) => !paths.includes(path)));
  return flight;
}

/** The flights of every trip of the user, per trip. */
export async function getAllFlights(): Promise<Record<string, Flight[]>> {
  await requireInternet();
  const { data, error } = await supabase
    .from('flights')
    .select(`trip_id, ${FLIGHT_COLUMNS}`)
    .returns<(FlightRow & { trip_id: string })[]>();
  if (error) throw error;
  const flightsByTrip: Record<string, Flight[]> = {};
  data.forEach((row) => {
    (flightsByTrip[row.trip_id] ??= []).push(toFlight(row));
  });
  return flightsByTrip;
}

export async function getFlights(tripId: string): Promise<Flight[]> {
  await requireInternet();
  const { data, error } = await supabase
    .from('flights')
    .select(FLIGHT_COLUMNS)
    .eq('trip_id', tripId)
    .returns<FlightRow[]>();
  if (error) throw error;
  return data.map(toFlight);
}

/** Removes, changes and adds stops, so the table is equal to the list. */
async function saveStops(
  flightId: string,
  stops: FlightStop[],
  previousStops: FlightStop[] = [],
): Promise<void> {
  const rows = stops.map((stop, index) => ({
    id: stop.id,
    flight_id: flightId,
    position: index + 1,
    city: stop.city,
    ...toLegColumns(stop),
  }));
  const isSaved = ({ id }: { id?: string }) => id !== undefined;
  const removedIds = previousStops
    .map((stop) => stop.id)
    .filter((id) => !stops.some((stop) => stop.id === id));

  // Removing goes first, because a position can only be used once.
  if (removedIds.length > 0) {
    const { error } = await supabase.from('flight_stops').delete().in('id', removedIds);
    if (error) throw error;
  }
  const savedRows = rows.filter(isSaved);
  if (savedRows.length > 0) {
    const { error } = await supabase.from('flight_stops').upsert(savedRows);
    if (error) throw error;
  }
  const newRows = rows.filter((row) => !isSaved(row)).map(({ id: _id, ...row }) => row);
  if (newRows.length > 0) {
    const { error } = await supabase.from('flight_stops').insert(newRows);
    if (error) throw error;
  }
}

/** Uploads the new files. All of them, or none when one fails. */
async function uploadPasses(passes: PassInput[]) {
  const uploadedPaths: string[] = [];
  const saved: { seat: string; file_path: string | null }[] = [];
  try {
    for (const { seat, file } of passes) {
      let path = file;
      if (path !== null && typeof path !== 'string') {
        path = await uploadFile(path);
        uploadedPaths.push(path);
      }
      saved.push({ seat, file_path: path });
    }
  } catch (error) {
    await removeFiles(uploadedPaths);
    throw error;
  }
  return { saved, uploadedPaths };
}

type SavedPass = Awaited<ReturnType<typeof uploadPasses>>['saved'][number];

/** One row for each flight of the journey. */
function toPassRows(flight: Flight, travelerName: string, passes: SavedPass[]) {
  return passes.map((pass, leg) => ({
    ...pass,
    flight_id: flight.id,
    stop_id: leg === 0 ? null : flight.stops[leg - 1].id,
    traveler_name: travelerName,
  }));
}

/** Saves a flight with the seats and boarding passes of the first traveler. */
export async function createFlight(
  tripId: string,
  input: FlightInput,
  traveler: TravelerInput,
): Promise<Flight> {
  await requireInternet();
  const { saved, uploadedPaths } = await uploadPasses(traveler.passes);
  let flightId: string | undefined;
  try {
    const { data, error } = await supabase
      .from('flights')
      .insert({ trip_id: tripId, ...toFlightColumns(input) })
      .select('id')
      .single<{ id: string }>();
    if (error) throw error;
    flightId = data.id;

    await saveStops(flightId, input.stops);
    const flight = await getFlight(flightId);
    const { error: passError } = await supabase
      .from('boarding_passes')
      .insert(toPassRows(flight, traveler.name, saved));
    if (passError) throw passError;
    return await getFlight(flightId);
  } catch (error) {
    // Otherwise trying again would save the flight twice.
    if (flightId !== undefined) {
      await supabase.from('flights').delete().eq('id', flightId);
    }
    await removeFiles(uploadedPaths);
    throw error;
  }
}

export async function updateFlight(id: string, input: FlightInput): Promise<Flight> {
  await requireInternet();
  const previous = await getFlight(id);
  const { error } = await supabase
    .from('flights')
    .update(toFlightColumns(input))
    .eq('id', id);
  if (error) throw error;
  // The database also deletes the boarding passes of a removed stop.
  await saveStops(id, input.stops, previous.stops);
  return finishChange(previous);
}

/** The database also deletes the stops and boarding passes. */
export async function deleteFlight(id: string): Promise<void> {
  await requireInternet();
  const flight = await getFlight(id);
  const { error } = await supabase.from('flights').delete().eq('id', id);
  if (error) throw error;
  await removeFiles(getFilePaths(flight));
}

export async function addTraveler(
  flightId: string,
  traveler: TravelerInput,
): Promise<Flight> {
  await requireInternet();
  const flight = await getFlight(flightId);
  const { saved, uploadedPaths } = await uploadPasses(traveler.passes);
  const { error } = await supabase
    .from('boarding_passes')
    .insert(toPassRows(flight, traveler.name, saved));
  if (error) {
    await removeFiles(uploadedPaths);
    throw error;
  }
  return finishChange(flight);
}

/** Changes the name, seats and files of a traveler. */
export async function updateTraveler(
  flightId: string,
  currentName: string,
  traveler: TravelerInput,
): Promise<Flight> {
  await requireInternet();
  const flight = await getFlight(flightId);
  // The files stay when saving fails halfway, because a row can already use them.
  const { saved } = await uploadPasses(traveler.passes);
  const rows = toPassRows(flight, traveler.name, saved);
  for (const [leg, row] of rows.entries()) {
    const current = flight.passes.find(
      (pass) => pass.travelerName === currentName && pass.leg === leg,
    );
    // There is no row yet for a stop that was added later.
    const { error } =
      current === undefined
        ? await supabase.from('boarding_passes').insert(row)
        : await supabase.from('boarding_passes').update(row).eq('id', current.id);
    if (error) throw error;
  }
  return finishChange(flight);
}

export async function deleteTraveler(flightId: string, name: string): Promise<Flight> {
  await requireInternet();
  const flight = await getFlight(flightId);
  const { error } = await supabase
    .from('boarding_passes')
    .delete()
    .eq('flight_id', flightId)
    .eq('traveler_name', name);
  if (error) throw error;
  return finishChange(flight);
}
