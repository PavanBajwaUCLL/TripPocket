import type { Flight, FlightInput, JourneyLeg } from '../types/Flight';
import { formatDate } from './date';

export function getFlightTitle({ from, to }: Pick<FlightInput, 'from' | 'to'>): string {
  return `${from} → ${to}`;
}

/** "14 April · 10:40 · Brussels Airlines" */
export function getFlightSummary(flight: Flight): string {
  return [formatDate(flight.date), flight.departure, flight.airline]
    .filter((part) => part !== '')
    .join(' · ');
}

/** "1 stop · Doha", or undefined for a direct flight. */
export function getStopsSummary({ stops }: FlightInput): string | undefined {
  if (stops.length === 0) return undefined;
  const count = stops.length === 1 ? '1 stop' : `${stops.length} stops`;
  return `${count} · ${stops.map((stop) => stop.city).join(', ')}`;
}

/** "Brussels ⇄ Tokyo" when the last flight goes back to where the first began. */
export function getRoute(flights: Flight[]): string | undefined {
  if (flights.length === 0) return undefined;
  const first = flights[0];
  const last = flights[flights.length - 1];
  return last.to === first.from
    ? `${first.from} ⇄ ${first.to}`
    : `${first.from} → ${last.to}`;
}

/** Every flight of a journey, because you get a boarding pass for each one. */
export function getJourneyLegs(flight: Flight): JourneyLeg[] {
  const cities = [flight.from, ...flight.stops.map((stop) => stop.city), flight.to];
  return [flight, ...flight.stops].map((leg, index) => ({
    flightId: flight.id,
    leg: index,
    from: cities[index],
    to: cities[index + 1],
    date: leg.date,
    departure: leg.departure,
    airline: leg.airline,
    flightNumber: leg.flightNumber,
    terminal: leg.terminal,
    bookingReference: flight.bookingReference,
  }));
}

/** "14 April · 10:40 · SN123" */
export function getLegSummary(leg: JourneyLeg): string {
  return [formatDate(leg.date), leg.departure, leg.flightNumber]
    .filter((part) => part !== '')
    .join(' · ');
}

/** In the order they were added. */
export function getTravelerNames(flight: Flight): string[] {
  return [...new Set(flight.passes.map((pass) => pass.travelerName))];
}

/** The saved seat and file, or empty ones for a flight that has none yet. */
export function getPass(
  flight: Flight,
  travelerName: string | undefined,
  leg: number,
): { seat: string; file: string | null } {
  const pass = flight.passes.find(
    (item) => item.travelerName === travelerName && item.leg === leg,
  );
  return { seat: pass?.seat ?? '', file: pass?.file ?? null };
}

/** "Pass", or "Pass 1/2" when some boarding passes have not been uploaded yet. */
export function getPassLabel(flight: Flight): string | undefined {
  const count = flight.passes.filter((pass) => pass.file !== null).length;
  const total = getTravelerNames(flight).length * (flight.stops.length + 1);
  if (count === 0) return undefined;
  return count === total ? 'Pass' : `Pass ${count}/${total}`;
}
