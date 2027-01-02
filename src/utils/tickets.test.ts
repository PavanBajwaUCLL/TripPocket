import { describe, expect, it } from 'vitest';
import type { Ticket } from '../types';
import {
  compareTickets,
  getFileLabel,
  getRouteErrors,
  getTicketGroups,
  getTicketRoute,
  getTicketSummary,
} from './tickets';

const museum: Ticket = {
  id: 'museum',
  type: 'museum',
  name: 'Art museum',
  date: '2030-04-18',
  time: null,
  from: '',
  to: '',
  reservationNumber: '',
  files: [],
};
const train: Ticket = {
  ...museum,
  id: 'train',
  type: 'transport',
  name: 'Shinkansen',
  time: '09:12',
  from: 'Tokyo',
  to: 'Kyoto',
};
const first = { id: 'a', name: '', file: 'user/a.png' };
const second = { id: 'b', name: 'Emma', file: 'user/b.png' };
const third = { id: 'c', name: '', file: 'user/c.png' };

describe('compareTickets', () => {
  it('goes by date, then time, then name', () => {
    const late = { ...museum, id: 'late', time: '18:00' };
    const nextDay = { ...museum, id: 'next', date: '2030-04-19' };
    const sameTime = { ...train, id: 'bus', name: 'Bus' };
    const sorted = [nextDay, late, train, sameTime, museum].sort(compareTickets);
    expect(sorted.map(({ id }) => id)).toEqual(['museum', 'bus', 'train', 'late', 'next']);
  });
});

describe('getTicketGroups', () => {
  it('puts only transport in the first group', () => {
    const other = { ...museum, id: 'other', type: 'other' as const };
    expect(getTicketGroups([museum, train, other])).toEqual([
      { title: 'Transport', tickets: [train] },
      { title: 'Tickets & reservations', tickets: [museum, other] },
    ]);
  });

  it('leaves out an empty group', () => {
    expect(getTicketGroups([museum])).toHaveLength(1);
    expect(getTicketGroups([])).toEqual([]);
  });
});

describe('getTicketSummary', () => {
  it.each([
    ['the time', { time: '09:12', files: [first] }, '18 April 2030 · 09:12'],
    ['one file', { files: [first] }, '18 April 2030 · 1 file'],
    ['several files', { files: [first, second] }, '18 April 2030 · 2 files'],
    ['only the date', {}, '18 April 2030'],
  ])('shows %s', (_name, values, expected) => {
    expect(getTicketSummary({ ...museum, ...values })).toBe(expected);
  });
});

describe('the route', () => {
  it('is only shown when there is one', () => {
    expect(getTicketRoute(train)).toBe('Tokyo → Kyoto');
    expect(getTicketRoute(museum)).toBeUndefined();
  });

  it('needs both places or none', () => {
    expect(getRouteErrors('', ' ')).toEqual({});
    expect(getRouteErrors('Tokyo', 'Kyoto')).toEqual({});
    expect(Object.keys(getRouteErrors('Tokyo', ' '))).toEqual(['to']);
    expect(Object.keys(getRouteErrors('', 'Kyoto'))).toEqual(['from']);
  });
});

describe('getFileLabel', () => {
  it('uses the name, or the position when there is no name', () => {
    const files = [first, second, third];
    expect(files.map((ticketFile) => getFileLabel(files, ticketFile))).toEqual([
      'Ticket 1',
      'Emma',
      'Ticket 3',
    ]);
  });
});
