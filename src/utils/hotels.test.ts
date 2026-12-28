import { describe, expect, it } from 'vitest';
import type { Hotel } from '../types';
import { formatMoment } from './date';
import {
  compareHotels,
  getCurrentHotel,
  getHotelSummary,
  getOverlappingHotels,
  getPhoneUrl,
  getRouteUrl,
  getStayErrors,
} from './hotels';

const createHotel = (id: string, checkInDate: string, checkOutDate: string): Hotel => ({
  id,
  name: id,
  address: '',
  checkInDate,
  checkInTime: null,
  checkOutDate,
  checkOutTime: null,
  phone: '',
  reservationNumber: '',
  note: '',
  confirmation: null,
});

const tokyo = createHotel('Tokyo', '2030-04-15', '2030-04-20');
const kyoto = createHotel('Kyoto', '2030-04-20', '2030-04-24');
const osaka = createHotel('Osaka', '2030-04-25', '2030-04-28');

describe('compareHotels', () => {
  it('puts the first check-in first, also on the same day', () => {
    const early = { ...tokyo, id: 'early', checkInTime: '09:00' };
    const late = { ...tokyo, id: 'late', checkInTime: '15:00' };
    const sorted = [osaka, late, kyoto, early].sort(compareHotels);
    expect(sorted.map((hotel) => hotel.id)).toEqual(['early', 'late', 'Kyoto', 'Osaka']);
  });
});

describe('getCurrentHotel', () => {
  const hotels = [tokyo, kyoto, osaka];

  it.each([
    ['before the trip', '2030-04-01', 'Tokyo'],
    ['during a stay', '2030-04-17', 'Tokyo'],
    ['on the day you change hotels', '2030-04-20', 'Kyoto'],
    ['on the last day of a stay', '2030-04-24', 'Kyoto'],
    ['on the last day of the trip', '2030-04-28', 'Osaka'],
    ['after the trip', '2030-05-10', 'Osaka'],
  ])('%s', (_when, today, expected) => {
    expect(getCurrentHotel(hotels, today)?.name).toBe(expected);
  });

  it('chooses the next hotel on a night without one', () => {
    expect(getCurrentHotel([tokyo, osaka], '2030-04-22')?.name).toBe('Osaka');
  });

  it('has nothing to choose without hotels', () => {
    expect(getCurrentHotel([], '2030-04-17')).toBeUndefined();
  });
});

describe('two hotels on the same dates', () => {
  const second = { ...tokyo, id: 'second', name: 'Airport Hotel' };

  it('keeps a fixed order, by name', () => {
    expect([tokyo, second].sort(compareHotels)[0].name).toBe('Airport Hotel');
    expect([second, tokyo].sort(compareHotels)[0].name).toBe('Airport Hotel');
  });

  it('opens the first one', () => {
    expect(getCurrentHotel([second, tokyo, kyoto], '2030-04-17')?.name).toBe('Airport Hotel');
  });
});

describe('getOverlappingHotels', () => {
  const names = (checkIn?: string, checkOut?: string) =>
    getOverlappingHotels([tokyo, kyoto, osaka], checkIn, checkOut).map(({ name }) => name);

  it.each([
    ['the same dates', '2030-04-15', '2030-04-20', ['Tokyo']],
    ['one night in common', '2030-04-19', '2030-04-20', ['Tokyo']],
    ['a stay around another one', '2030-04-14', '2030-04-22', ['Tokyo', 'Kyoto']],
    ['a free night between two hotels', '2030-04-24', '2030-04-25', []],
    ['checking out and in on the same day', '2030-04-28', '2030-04-30', []],
  ])('%s', (_name, checkIn, checkOut, expected) => {
    expect(names(checkIn, checkOut)).toEqual(expected);
  });

  it('already checks the first night when only the check-in is chosen', () => {
    expect(names('2030-04-15', undefined)).toEqual(['Tokyo']);
    expect(names('2030-04-14', undefined)).toEqual([]);
    expect(names('2030-04-20', undefined)).toEqual(['Kyoto']);
    expect(names(undefined, '2030-04-20')).toEqual([]);
  });
});

describe('texts of a hotel', () => {
  it('leaves out a time that is not known', () => {
    expect(formatMoment('2030-04-15', '15:00')).toBe('15 April 2030 · 15:00');
    expect(formatMoment('2030-04-15', null)).toBe('15 April 2030');
  });

  it('leaves out an empty reservation number', () => {
    expect(getHotelSummary(tokyo)).toBe('15 – 20 April 2030');
    expect(getHotelSummary({ ...tokyo, reservationNumber: 'AB1' })).toBe(
      '15 – 20 April 2030 · AB1',
    );
  });
});

describe('getStayErrors', () => {
  const trip = { startDate: '2030-04-14', endDate: '2030-04-28' };
  const outside = 'Pick a date in your trip: 14 – 28 April 2030.';

  it('accepts a stay within the trip, including the first and last day', () => {
    expect(getStayErrors('2030-04-14', '2030-04-28', trip)).toEqual({});
  });

  it('accepts dates that are not chosen yet', () => {
    expect(getStayErrors(undefined, undefined, trip)).toEqual({});
  });

  it('refuses dates outside the trip', () => {
    expect(getStayErrors('2030-04-13', '2030-04-29', trip)).toEqual({
      checkIn: outside,
      checkOut: outside,
    });
  });

  it.each(['2030-04-15', '2030-04-14'])('refuses check-out on %s', (checkOut) => {
    expect(getStayErrors('2030-04-15', checkOut, trip).checkOut).toBe(
      'Pick a date after check-in.',
    );
  });
});

describe('links', () => {
  it('cleans up a phone number', () => {
    expect(getPhoneUrl('+81 (0)3-1234 5678')).toBe('tel:+810312345678');
  });

  it('opens the route in the maps app of the phone', () => {
    const address = '1-2 Ginza & Main, Tokyo';
    const encoded = '1-2%20Ginza%20%26%20Main%2C%20Tokyo';
    expect(getRouteUrl(address, 'ios')).toBe(`https://maps.apple.com/?daddr=${encoded}`);
    expect(getRouteUrl(address, 'android')).toBe(
      `https://www.google.com/maps/dir/?api=1&destination=${encoded}`,
    );
  });
});
