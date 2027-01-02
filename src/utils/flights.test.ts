import { describe, expect, it } from 'vitest';
import type { BoardingPass, Flight } from '../types';
import {
  getFlightSummary,
  getFlightTitle,
  getJourneyLegs,
  getLegSummary,
  getPass,
  getPassLabel,
  getRoute,
  getStopsSummary,
  getTravelerNames,
} from './flights';

const flight: Flight = {
  id: 'flight',
  from: 'Brussels',
  to: 'New Delhi',
  date: '2030-01-16',
  departure: '11:00',
  airline: 'Emirates',
  flightNumber: 'EK184',
  terminal: '1',
  bookingReference: 'ABC123',
  stops: [],
  passes: [],
};

const withStop: Flight = {
  ...flight,
  stops: [
    {
      id: 'stop',
      city: 'Doha',
      date: '2030-01-17',
      departure: '02:15',
      airline: '',
      flightNumber: '',
      terminal: '',
    },
  ],
};

const pass = (
  travelerName: string,
  leg: number,
  file: string | null = null,
): BoardingPass => ({
  id: `${travelerName}-${leg}`,
  travelerName,
  leg,
  seat: '12A',
  file,
});

describe('texts of a flight', () => {
  it('shows the cities', () => {
    expect(getFlightTitle(flight)).toBe('Brussels → New Delhi');
  });

  it('leaves out an empty airline', () => {
    expect(getFlightSummary(flight)).toBe('16 January 2030 · 11:00 · Emirates');
    expect(getFlightSummary({ ...flight, airline: '' })).toBe('16 January 2030 · 11:00');
  });

  it('counts the stops', () => {
    const [stop] = withStop.stops;
    const twoStops = { ...flight, stops: [stop, { ...stop, city: 'Dubai' }] };
    expect(getStopsSummary(flight)).toBeUndefined();
    expect(getStopsSummary(withStop)).toBe('1 stop · Doha');
    expect(getStopsSummary(twoStops)).toBe('2 stops · Doha, Dubai');
  });
});

describe('getRoute', () => {
  const back = { ...flight, from: 'New Delhi', to: 'Brussels' };

  it('has no route without flights', () => {
    expect(getRoute([])).toBeUndefined();
  });

  it('recognizes a one-way and a return trip', () => {
    expect(getRoute([flight])).toBe('Brussels → New Delhi');
    expect(getRoute([flight, back])).toBe('Brussels ⇄ New Delhi');
  });
});

describe('getJourneyLegs', () => {
  it('has one leg for a direct flight', () => {
    expect(getJourneyLegs(flight)).toHaveLength(1);
  });

  it('splits the journey at a stop', () => {
    const [first, second] = getJourneyLegs(withStop);
    expect(first).toMatchObject({ leg: 0, from: 'Brussels', to: 'Doha' });
    expect(second).toMatchObject({ leg: 1, from: 'Doha', to: 'New Delhi' });
    expect(second.bookingReference).toBe('ABC123');
    expect(getLegSummary(first)).toBe('16 January 2030 · 11:00 · EK184');
    expect(getLegSummary(second)).toBe('17 January 2030 · 02:15');
  });
});

describe('travelers', () => {
  const passes = [pass('Pavan', 0, 'a.pdf'), pass('Emma', 0), pass('Pavan', 1)];

  it('names every traveler once, in the order they were added', () => {
    expect(getTravelerNames({ ...withStop, passes })).toEqual(['Pavan', 'Emma']);
  });

  it('finds the pass of a traveler', () => {
    expect(getPass({ ...withStop, passes }, 'Pavan', 0)).toEqual({
      seat: '12A',
      file: 'a.pdf',
    });
  });

  it('gives an empty pass for a flight that has none yet', () => {
    expect(getPass({ ...withStop, passes }, 'Emma', 1)).toEqual({ seat: '', file: null });
  });
});

describe('getPassLabel', () => {
  it.each([
    ['nothing without files', [pass('Pavan', 0), pass('Pavan', 1)], undefined],
    ['the part that is there', [pass('Pavan', 0, 'a.pdf'), pass('Pavan', 1)], 'Pass 1/2'],
    [
      'the passes of every traveler',
      [pass('Pavan', 0, 'a.pdf'), pass('Pavan', 1, 'b.pdf'), pass('Emma', 0, 'c.pdf')],
      'Pass 3/4',
    ],
    ['a complete journey', [pass('Pavan', 0, 'a.pdf'), pass('Pavan', 1, 'b.pdf')], 'Pass'],
  ])('shows %s', (_name, passes, expected) => {
    expect(getPassLabel({ ...withStop, passes })).toBe(expected);
  });
});
