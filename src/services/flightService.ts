import { supabase } from '../../lib/supabase';
import type { Flight, FlightInput, FlightLeg, SavedLeg } from '../types/Flight';
import { fromTimestamp, toTimestamp } from '../utils/date';
import { removeFiles, uploadFile } from './fileService';

const LEG_COLUMNS =
  'departs_at, airline, flight_number, terminal, seat, boarding_pass_path';
const STOP_COLUMNS = `position, city, ${LEG_COLUMNS}`;
const FLIGHT_COLUMNS = `id, from_city, to_city, booking_reference, ${LEG_COLUMNS}, flight_stops(${STOP_COLUMNS})`;

interface LegRow {
  departs_at: string;
  airline: string;
  flight_number: string;
  terminal: string;
  seat: string;
  boarding_pass_path: string | null;
}

/** A flight whose files have been uploaded. */
type UploadedFlight = Omit<Flight, 'id'>;

interface StopRow extends LegRow {
  position: number;
  city: string;
}

interface FlightRow extends LegRow {
  id: string;
  from_city: string;
  to_city: string;
  booking_reference: string;
  flight_stops: StopRow[];
}

function toLeg(row: LegRow): SavedLeg {
  const { date, time } = fromTimestamp(row.departs_at);
  return {
    date,
    departure: time,
    airline: row.airline,
    flightNumber: row.flight_number,
    terminal: row.terminal,
    seat: row.seat,
    boardingPass: row.boarding_pass_path,
  };
}

function toFlight(row: FlightRow): Flight {
  return {
    id: row.id,
    from: row.from_city,
    to: row.to_city,
    bookingReference: row.booking_reference,
    ...toLeg(row),
    stops: [...row.flight_stops]
      .sort((a, b) => a.position - b.position)
      .map((stop) => ({ city: stop.city, ...toLeg(stop) })),
  };
}

function toLegColumns(leg: SavedLeg): LegRow {
  return {
    departs_at: toTimestamp(leg.date, leg.departure),
    airline: leg.airline,
    flight_number: leg.flightNumber,
    terminal: leg.terminal,
    seat: leg.seat,
    boarding_pass_path: leg.boardingPass,
  };
}

function toFlightColumns(flight: UploadedFlight) {
  return {
    from_city: flight.from,
    to_city: flight.to,
    booking_reference: flight.bookingReference,
    ...toLegColumns(flight),
  };
}

/** Paths of all boarding passes of a flight. */
export function getFilePaths(flight: UploadedFlight): string[] {
  return [flight, ...flight.stops]
    .map((leg) => leg.boardingPass)
    .filter((path) => path !== null);
}

/** Uploads the new boarding passes. All of them, or none when one fails. */
async function uploadFiles(flight: FlightInput) {
  const uploadedPaths: string[] = [];
  const upload = async <Leg extends FlightLeg>(leg: Leg): Promise<Leg & SavedLeg> => {
    let { boardingPass } = leg;
    if (boardingPass !== null && typeof boardingPass !== 'string') {
      boardingPass = await uploadFile(boardingPass);
      uploadedPaths.push(boardingPass);
    }
    return { ...leg, boardingPass };
  };

  try {
    const { stops, ...first } = flight;
    const savedFirst = await upload(first);
    const savedStops: UploadedFlight['stops'] = [];
    for (const stop of stops) savedStops.push(await upload(stop));
    const uploaded: UploadedFlight = { ...savedFirst, stops: savedStops };
    return { flight: uploaded, uploadedPaths };
  } catch (error) {
    await removeFiles(uploadedPaths);
    throw error;
  }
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

/** Saves the stops by position, then removes the ones that no longer exist. */
async function saveStops(
  flightId: string,
  stops: UploadedFlight['stops'],
): Promise<void> {
  if (stops.length > 0) {
    const { error } = await supabase.from('flight_stops').upsert(
      stops.map((stop, index) => ({
        flight_id: flightId,
        position: index + 1,
        city: stop.city,
        ...toLegColumns(stop),
      })),
      { onConflict: 'flight_id,position' },
    );
    if (error) throw error;
  }
  const { error } = await supabase
    .from('flight_stops')
    .delete()
    .eq('flight_id', flightId)
    .gt('position', stops.length);
  if (error) throw error;
}

export async function getFlights(tripId: string): Promise<Flight[]> {
  const { data, error } = await supabase
    .from('flights')
    .select(FLIGHT_COLUMNS)
    .eq('trip_id', tripId)
    .returns<FlightRow[]>();
  if (error) throw error;
  return data.map(toFlight);
}

async function insertFlight(tripId: string, flight: UploadedFlight): Promise<Flight> {
  const { data, error } = await supabase
    .from('flights')
    .insert({ trip_id: tripId, ...toFlightColumns(flight) })
    .select('id')
    .single<{ id: string }>();
  if (error) throw error;

  if (flight.stops.length > 0) {
    try {
      await saveStops(data.id, flight.stops);
    } catch (stopError) {
      // Otherwise trying again would save the flight twice.
      await supabase.from('flights').delete().eq('id', data.id);
      throw stopError;
    }
  }
  return { ...flight, id: data.id };
}

export async function createFlight(
  tripId: string,
  input: FlightInput,
): Promise<Flight> {
  const { flight, uploadedPaths } = await uploadFiles(input);
  try {
    return await insertFlight(tripId, flight);
  } catch (error) {
    await removeFiles(uploadedPaths);
    throw error;
  }
}

export async function updateFlight(id: string, input: FlightInput): Promise<Flight> {
  const previous = await getFlight(id);
  // The files stay when saving fails halfway, because a row can already use them.
  const { flight } = await uploadFiles(input);
  const { error } = await supabase
    .from('flights')
    .update(toFlightColumns(flight))
    .eq('id', id);
  if (error) throw error;
  await saveStops(id, flight.stops);

  const paths = getFilePaths(flight);
  await removeFiles(getFilePaths(previous).filter((path) => !paths.includes(path)));
  return { ...flight, id };
}

/** The database also deletes the stops. */
export async function deleteFlight(id: string): Promise<void> {
  const flight = await getFlight(id);
  const { error } = await supabase.from('flights').delete().eq('id', id);
  if (error) throw error;
  await removeFiles(getFilePaths(flight));
}
