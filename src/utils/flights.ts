import type { Flight, FlightInput } from '../types/Flight';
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
