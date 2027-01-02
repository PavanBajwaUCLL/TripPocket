import { describe, expect, it } from 'vitest';
import type { Trip } from '../types';
import { formatCount, getTripChips, getTripPhase } from './trips';

const trip: Trip = {
  id: 'trip',
  name: 'Japan',
  destination: 'Japan',
  startDate: '2027-04-14',
  endDate: '2027-04-28',
  itemCounts: {},
};

describe('getTripPhase', () => {
  it.each([
    ['2027-04-13', 'upcoming'],
    ['2027-04-14', 'active'],
    ['2027-04-28', 'active'],
    ['2027-04-29', 'past'],
  ])('on %s the trip is %s', (today, phase) => {
    expect(getTripPhase(trip, today)).toBe(phase);
  });
});

describe('formatCount', () => {
  it.each([
    [0, '0 flights'],
    [1, '1 flight'],
    [2, '2 flights'],
  ])('%i', (count, expected) => {
    expect(formatCount(count, 'flight')).toBe(expected);
  });
});

describe('getTripChips', () => {
  it('shows only what the trip has', () => {
    const itemCounts = { flight: 2, hotel: 1, document: 0 };
    expect(getTripChips({ ...trip, itemCounts })).toEqual(['2 flights', '1 hotel']);
  });
});
