import { supabase } from '../../lib/supabase';
import type { Flight, FlightInput, FlightLeg, FlightStop } from '../types/Flight';
import { fromTimestamp, toTimestamp } from '../utils/date';

const LEG_COLUMNS = 'departs_at, airline, flight_number, terminal, seat';
const STOP_COLUMNS = `position, city, ${LEG_COLUMNS}`;
const FLIGHT_COLUMNS = `id, from_city, to_city, booking_reference, ${LEG_COLUMNS}, flight_stops(${STOP_COLUMNS})`;

interface LegRow {
  departs_at: string;
  airline: string;
  flight_number: string;
  terminal: string;
  seat: string;
}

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

function toLeg(row: LegRow): FlightLeg {
  const { date, time } = fromTimestamp(row.departs_at);
  return {
    date,
    departure: time,
    airline: row.airline,
    flightNumber: row.flight_number,
    terminal: row.terminal,
    seat: row.seat,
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

function toLegColumns(leg: FlightLeg): LegRow {
  return {
    departs_at: toTimestamp(leg.date, leg.departure),
    airline: leg.airline,
    flight_number: leg.flightNumber,
    terminal: leg.terminal,
    seat: leg.seat,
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
async function saveStops(flightId: string, stops: FlightStop[]): Promise<void> {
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

export async function createFlight(
  tripId: string,
  flight: FlightInput,
): Promise<Flight> {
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
      await deleteFlight(data.id);
      throw stopError;
    }
  }
  return { ...flight, id: data.id };
}

export async function updateFlight(id: string, flight: FlightInput): Promise<Flight> {
  const { error } = await supabase
    .from('flights')
    .update(toFlightColumns(flight))
    .eq('id', id);
  if (error) throw error;
  await saveStops(id, flight.stops);
  return getFlight(id);
}

/** The database also deletes the stops. */
export async function deleteFlight(id: string): Promise<void> {
  const { error } = await supabase.from('flights').delete().eq('id', id);
  if (error) throw error;
}
