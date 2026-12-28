import type { Flight } from '../types/Flight';
import type { Hotel } from '../types/Hotel';
import type { Plan, TimelineItem } from '../types/Plan';
import type { Ticket } from '../types/Ticket';
import { parseDate, toDateString } from './date';
import { getFlightTitle, getJourneyLegs } from './flights';
import { getTicketRoute } from './tickets';

function getFlightItems(flight: Flight): TimelineItem[] {
  return getJourneyLegs(flight).map((leg) => ({
    key: `flight-${flight.id}-${leg.leg}`,
    kind: 'flight',
    id: flight.id,
    leg: leg.leg,
    date: leg.date,
    time: leg.departure,
    title: getFlightTitle(leg),
    detail: leg.airline,
  }));
}

function getHotelItems(hotel: Hotel): TimelineItem[] {
  const item = { kind: 'hotel' as const, id: hotel.id, detail: hotel.name };
  return [
    {
      ...item,
      key: `check-in-${hotel.id}`,
      date: hotel.checkInDate,
      time: hotel.checkInTime,
      title: 'Check-in',
    },
    {
      ...item,
      key: `check-out-${hotel.id}`,
      date: hotel.checkOutDate,
      time: hotel.checkOutTime,
      title: 'Check-out',
    },
  ];
}

function getTicketItem(ticket: Ticket): TimelineItem {
  const route = getTicketRoute(ticket);
  return {
    key: `ticket-${ticket.id}`,
    kind: ticket.type === 'transport' ? 'transport' : 'ticket',
    id: ticket.id,
    date: ticket.date,
    time: ticket.time,
    title: route ?? ticket.name,
    detail: route === undefined ? '' : ticket.name,
  };
}

function getPlanItem(plan: Plan): TimelineItem {
  return {
    key: `plan-${plan.id}`,
    kind: 'plan',
    id: plan.id,
    date: plan.date,
    time: plan.time,
    title: plan.title,
    detail: plan.notes,
  };
}

/** Everything of a trip in order. On a day, items without a time come first. */
export function getTimelineItems(
  flights: Flight[],
  hotels: Hotel[],
  tickets: Ticket[],
  plans: Plan[],
): TimelineItem[] {
  const toMoment = ({ date, time }: TimelineItem) => `${date} ${time ?? ''}`;
  return [
    ...flights.flatMap(getFlightItems),
    ...hotels.flatMap(getHotelItems),
    ...tickets.map(getTicketItem),
    ...plans.map(getPlanItem),
  ].sort((a, b) => toMoment(a).localeCompare(toMoment(b)));
}

/** Every day of the trip, and the days of bookings before or after it. */
export function getTimelineDays(
  trip: { startDate: string; endDate: string },
  items: TimelineItem[],
): string[] {
  const days = new Set(items.map(({ date }) => date));
  const day = parseDate(trip.startDate);
  while (toDateString(day) <= trip.endDate) {
    days.add(toDateString(day));
    day.setDate(day.getDate() + 1);
  }
  return [...days].sort();
}

/** Today during the trip. Before and after it, undefined stands for all days. */
export function getStartDay(
  trip: { startDate: string; endDate: string },
  today = toDateString(new Date()),
): string | undefined {
  return today >= trip.startDate && today <= trip.endDate ? today : undefined;
}

/** The texts of an item between all days, where the time is not next to it. */
export function getOverviewTexts({ kind, title, detail, time }: TimelineItem): {
  title: string;
  subtitle: string;
} {
  const parts = [time ?? '', kind === 'transport' ? detail : ''];
  return {
    title: kind === 'hotel' ? `${title} ${detail}` : title,
    subtitle: parts.filter((part) => part !== '').join(' · '),
  };
}
