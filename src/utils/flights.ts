import type { BoardingPass, Flight, FlightInput } from '../types/Flight';
import type { PickedFile } from '../types/PickedFile';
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
export function getBoardingPasses(flight: Flight): BoardingPass[] {
  const { stops, ...first } = flight;
  const cities = [flight.from, ...stops.map((stop) => stop.city), flight.to];
  return [first, ...stops].map((leg, index) => ({
    flightId: flight.id,
    leg: index,
    from: cities[index],
    to: cities[index + 1],
    date: leg.date,
    departure: leg.departure,
    airline: leg.airline,
    flightNumber: leg.flightNumber,
    terminal: leg.terminal,
    seat: leg.seat,
    bookingReference: flight.bookingReference,
    boardingPass: leg.boardingPass,
  }));
}

/** The flight with a new file for one of its boarding passes. */
export function setBoardingPass(
  flight: Flight,
  leg: number,
  boardingPass: PickedFile,
): FlightInput {
  if (leg === 0) return { ...flight, boardingPass };
  return {
    ...flight,
    stops: flight.stops.map((stop, index) =>
      index === leg - 1 ? { ...stop, boardingPass } : stop,
    ),
  };
}

/** "Pass", or "Pass 1/2" when some flights of the journey have none yet. */
export function getPassLabel(flight: Flight): string | undefined {
  const passes = getBoardingPasses(flight);
  const count = passes.filter((pass) => pass.boardingPass !== null).length;
  if (count === 0) return undefined;
  return count === passes.length ? 'Pass' : `Pass ${count}/${passes.length}`;
}
