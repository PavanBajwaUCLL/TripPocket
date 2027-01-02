import type { Flight } from '../types/Flight';
import type { Hotel } from '../types/Hotel';
import type { Ticket } from '../types/Ticket';
import type { BookingDocument, TripDocument } from '../types/TripDocument';
import { getFlightTitle, getJourneyLegs } from './flights';
import { getFileLabel } from './tickets';

/** In the order they were added. */
export function compareDocuments(a: TripDocument, b: TripDocument): number {
  return a.createdAt.localeCompare(b.createdAt);
}

export function getFileKind(path: string): 'PDF' | 'Image' {
  return path.endsWith('.pdf') ? 'PDF' : 'Image';
}

function getFlightDocuments(flight: Flight): BookingDocument[] {
  return getJourneyLegs(flight).flatMap((leg) =>
    flight.passes.flatMap((pass) =>
      pass.leg !== leg.leg || pass.file === null
        ? []
        : [
            {
              id: pass.id,
              name: `Boarding pass ${getFlightTitle(leg)}`,
              section: 'Flights' as const,
              detail: pass.travelerName,
              file: pass.file,
            },
          ],
    ),
  );
}

function getHotelDocuments({ id, name, confirmation }: Hotel): BookingDocument[] {
  return confirmation === null
    ? []
    : [{ id, name: `Reservation ${name}`, section: 'Hotels', file: confirmation }];
}

function getTicketDocuments(ticket: Ticket): BookingDocument[] {
  return ticket.files.map((ticketFile) => ({
    id: ticketFile.id,
    name: ticket.name,
    section: ticket.type === 'transport' ? 'Transport' : 'Tickets',
    // One file without a name needs no extra line.
    detail:
      ticket.files.length === 1 && ticketFile.name === ''
        ? undefined
        : getFileLabel(ticket.files, ticketFile),
    file: ticketFile.file,
  }));
}

/** Every file of the flights, hotels and tickets of a trip. */
export function getBookingDocuments(
  flights: Flight[],
  hotels: Hotel[],
  tickets: Ticket[],
): BookingDocument[] {
  const ticketDocuments = tickets.flatMap(getTicketDocuments);
  return [
    ...flights.flatMap(getFlightDocuments),
    ...hotels.flatMap(getHotelDocuments),
    ...ticketDocuments.filter(({ section }) => section === 'Transport'),
    ...ticketDocuments.filter(({ section }) => section === 'Tickets'),
  ];
}
