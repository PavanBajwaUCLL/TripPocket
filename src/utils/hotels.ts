import type { Hotel } from '../types/Hotel';
import type { TripInput } from '../types/Trip';
import { formatDateRange, getTripDateError, toDateString } from './date';

/** The first check-in comes first, and stays on the same dates go by name. */
export function compareHotels(a: Hotel, b: Hotel): number {
  const toKey = (hotel: Hotel) =>
    `${hotel.checkInDate}${hotel.checkInTime ?? ''}${hotel.checkOutDate}${hotel.name}`;
  return toKey(a).localeCompare(toKey(b));
}

/** "15 – 20 April · 123456" */
export function getHotelSummary(hotel: Hotel): string {
  return [
    formatDateRange(hotel.checkInDate, hotel.checkOutDate),
    hotel.reservationNumber,
  ]
    .filter((part) => part !== '')
    .join(' · ');
}

/**
 * The hotel that matters most today: the current stay, otherwise the next one,
 * otherwise the last one. Expects the hotels in order of check-in.
 */
export function getCurrentHotel(
  hotels: Hotel[],
  today = toDateString(new Date()),
): Hotel | undefined {
  const started = hotels.filter((hotel) => hotel.checkInDate <= today);
  const current = started.filter((hotel) => hotel.checkOutDate >= today);
  // On a day that you change hotels, the new one is more useful.
  const lastCheckIn = current[current.length - 1]?.checkInDate;
  return (
    current.find((hotel) => hotel.checkInDate === lastCheckIn) ??
    hotels[started.length] ??
    hotels[hotels.length - 1]
  );
}

/**
 * Hotels with at least one night in common with the chosen dates. Checking out
 * and checking in somewhere else on the same day is not an overlap. Without a
 * check-out, only the first night counts.
 */
export function getOverlappingHotels(
  hotels: Hotel[],
  checkInDate: string | undefined,
  checkOutDate: string | undefined,
): Hotel[] {
  if (checkInDate === undefined) return [];
  return hotels.filter(
    (hotel) =>
      checkInDate < hotel.checkOutDate &&
      (checkOutDate === undefined
        ? hotel.checkInDate <= checkInDate
        : hotel.checkInDate < checkOutDate),
  );
}

interface StayErrors {
  checkIn?: string;
  checkOut?: string;
}

/** What is wrong with the chosen dates. Dates that are not chosen yet are fine. */
export function getStayErrors(
  checkInDate: string | undefined,
  checkOutDate: string | undefined,
  trip: Pick<TripInput, 'startDate' | 'endDate'>,
): StayErrors {
  const isTooEarly =
    checkInDate !== undefined && checkOutDate !== undefined && checkOutDate <= checkInDate;

  return {
    checkIn: getTripDateError(checkInDate, trip),
    checkOut: isTooEarly
      ? 'Pick a date after check-in.'
      : getTripDateError(checkOutDate, trip),
  };
}

/** Only the digits and the plus sign of a country code. */
export function getPhoneUrl(phone: string): string {
  return `tel:${phone.replace(/[^+\d]/g, '')}`;
}

/** Opens the route in Apple Maps on iOS, and in Google Maps everywhere else. */
export function getRouteUrl(address: string, platform: string): string {
  const destination = encodeURIComponent(address);
  return platform === 'ios'
    ? `https://maps.apple.com/?daddr=${destination}`
    : `https://www.google.com/maps/dir/?api=1&destination=${destination}`;
}
