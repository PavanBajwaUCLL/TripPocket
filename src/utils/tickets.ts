import type { Ticket, TicketFile, TicketInput, TicketType } from '../types/Ticket';
import { formatMoment } from './date';

export const TICKET_TYPES: { value: TicketType; label: string }[] = [
  { value: 'transport', label: 'Transport' },
  { value: 'museum', label: 'Museum' },
  { value: 'event', label: 'Event' },
  { value: 'other', label: 'Other' },
];

export function getTypeLabel(type: TicketType): string {
  return TICKET_TYPES.find(({ value }) => value === type)?.label ?? '';
}

/** On the same day, a ticket without a time comes first. */
export function compareTickets(a: Ticket, b: Ticket): number {
  const toKey = ({ date, time, name }: Ticket) => `${date} ${time ?? ''} ${name}`;
  return toKey(a).localeCompare(toKey(b));
}

/** The two parts of the list, without the empty ones. */
export function getTicketGroups(tickets: Ticket[]): { title: string; tickets: Ticket[] }[] {
  const isTransport = ({ type }: Ticket) => type === 'transport';
  return [
    { title: 'Transport', tickets: tickets.filter(isTransport) },
    {
      title: 'Tickets & reservations',
      tickets: tickets.filter((ticket) => !isTransport(ticket)),
    },
  ].filter((group) => group.tickets.length > 0);
}

/** "18 April · 09:12", or "18 April · 1 file" when there is no time. */
export function getTicketSummary({ date, time, files }: Ticket): string {
  if (time !== null || files.length === 0) return formatMoment(date, time);
  const label = files.length === 1 ? '1 file' : `${files.length} files`;
  return `${formatMoment(date, null)} · ${label}`;
}

/** "Tokyo → Kyoto". Undefined when the ticket has no route. */
export function getTicketRoute({ from, to }: TicketInput): string | undefined {
  return from === '' || to === '' ? undefined : `${from} → ${to}`;
}

/** The name of a file, or "Ticket 2" when it has none. */
export function getFileLabel(files: TicketFile[], ticketFile: TicketFile): string {
  if (ticketFile.name !== '') return ticketFile.name;
  return `Ticket ${files.indexOf(ticketFile) + 1}`;
}

/** A route needs both places. Leaving both empty is fine. */
export function getRouteErrors(from: string, to: string): { from?: string; to?: string } {
  const isFromEmpty = from.trim() === '';
  const isToEmpty = to.trim() === '';
  if (isFromEmpty === isToEmpty) return {};
  return isFromEmpty
    ? { from: 'Where do you leave from?' }
    : { to: 'Where are you going?' };
}
