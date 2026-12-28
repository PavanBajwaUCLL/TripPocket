import { describe, expect, it } from 'vitest';
import type { Flight, Hotel, Plan, Ticket } from '../types';
import {
  getOverviewTexts,
  getStartDay,
  getTimelineDays,
  getTimelineItems,
} from './timeline';

const leg = { airline: '', flightNumber: '', terminal: '' };
const flight: Flight = {
  ...leg,
  id: 'flight',
  from: 'Brussels',
  to: 'Tokyo',
  date: '2027-04-14',
  departure: '21:40',
  airline: 'Qatar Airways',
  bookingReference: '',
  stops: [{ ...leg, id: 'stop', city: 'Doha', date: '2027-04-15', departure: '08:20' }],
  passes: [],
};
const hotel: Hotel = {
  id: 'hotel',
  name: 'Tokyo Hotel',
  address: '',
  checkInDate: '2027-04-15',
  checkInTime: '15:00',
  checkOutDate: '2027-04-18',
  checkOutTime: null,
  phone: '',
  reservationNumber: '',
  note: '',
  confirmation: null,
};
const train: Ticket = {
  id: 'train',
  type: 'transport',
  name: 'Shinkansen',
  date: '2027-04-18',
  time: '09:12',
  from: 'Tokyo',
  to: 'Kyoto',
  reservationNumber: '',
  files: [],
};
const museum: Ticket = { ...train, id: 'museum', type: 'museum', name: 'Museum', from: '', to: '' };
const dinner: Plan = {
  id: 'dinner',
  title: 'Dinner',
  date: '2027-04-15',
  time: '18:30',
  notes: 'At the station',
};
const items = getTimelineItems([flight], [hotel], [train, museum], [dinner]);
const trip = { startDate: '2027-04-14', endDate: '2027-04-19' };

describe('getTimelineItems', () => {
  it('puts everything in order, and items without a time first', () => {
    expect(items.map(({ date, time, title }) => [date.slice(8), time, title])).toEqual([
      ['14', '21:40', 'Brussels → Doha'],
      ['15', '08:20', 'Doha → Tokyo'],
      ['15', '15:00', 'Check-in'],
      ['15', '18:30', 'Dinner'],
      ['18', null, 'Check-out'],
      ['18', '09:12', 'Tokyo → Kyoto'],
      ['18', '09:12', 'Museum'],
    ]);
  });

  it('knows which booking to open', () => {
    expect(items[1]).toMatchObject({ kind: 'flight', id: 'flight', leg: 1 });
    expect(items[5]).toMatchObject({ kind: 'transport', id: 'train' });
    expect(new Set(items.map(({ key }) => key)).size).toBe(items.length);
  });
});

describe('getTimelineDays', () => {
  it('has every day of the trip, also the free ones', () => {
    const days = getTimelineDays(trip, items);
    expect(days.map((day) => day.slice(8))).toEqual(['14', '15', '16', '17', '18', '19']);
  });

  it('adds the day of a flight outside the trip', () => {
    const early = getTimelineItems([{ ...flight, date: '2027-04-12' }], [], [], []);
    expect(getTimelineDays(trip, early)[0]).toBe('2027-04-12');
  });

  it('works when the clock changes', () => {
    const spring = { startDate: '2027-03-27', endDate: '2027-03-30' };
    expect(getTimelineDays(spring, [])).toHaveLength(4);
  });
});

describe('getStartDay', () => {
  it.each([
    ['2027-04-13', undefined],
    ['2027-04-14', '2027-04-14'],
    ['2027-04-19', '2027-04-19'],
    ['2027-04-20', undefined],
  ])('on %s it is %s', (today, expected) => {
    expect(getStartDay(trip, today)).toBe(expected);
  });
});

describe('getOverviewTexts', () => {
  it('adds what you cannot see without the time next to it', () => {
    expect(getOverviewTexts(items[2])).toEqual({
      title: 'Check-in Tokyo Hotel',
      subtitle: '15:00',
    });
    expect(getOverviewTexts(items[4]).subtitle).toBe('');
    expect(getOverviewTexts(items[5]).subtitle).toBe('09:12 · Shinkansen');
    expect(getOverviewTexts(items[3])).toEqual({ title: 'Dinner', subtitle: '18:30' });
  });
});
