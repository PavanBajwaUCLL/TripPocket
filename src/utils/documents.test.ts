import { describe, expect, it } from 'vitest';
import type { Flight, Hotel, Ticket } from '../types';
import { compareDocuments, getBookingDocuments, getFileKind } from './documents';

const leg = {
  date: '2030-04-14',
  departure: '11:00',
  airline: '',
  flightNumber: '',
  terminal: '',
};
const flight: Flight = {
  ...leg,
  id: 'flight',
  from: 'Brussels',
  to: 'New Delhi',
  bookingReference: '',
  stops: [{ ...leg, id: 'stop', city: 'Doha' }],
  passes: [
    { id: 'p1', travelerName: 'Emma', leg: 1, seat: '', file: 'user/p1.pdf' },
    { id: 'p2', travelerName: 'Emma', leg: 0, seat: '', file: 'user/p2.pdf' },
    { id: 'p3', travelerName: 'Noah', leg: 0, seat: '', file: 'user/p3.png' },
    { id: 'p4', travelerName: 'Noah', leg: 1, seat: '', file: null },
  ],
};
const hotel: Hotel = {
  id: 'hotel',
  name: 'Tokyo Central Hotel',
  address: '',
  checkInDate: '2030-04-15',
  checkInTime: null,
  checkOutDate: '2030-04-20',
  checkOutTime: null,
  phone: '',
  reservationNumber: '',
  note: '',
  confirmation: 'user/hotel.pdf',
};
const museum: Ticket = {
  id: 'museum',
  type: 'museum',
  name: 'Art museum',
  date: '2030-04-16',
  time: null,
  from: '',
  to: '',
  reservationNumber: '',
  files: [{ id: 'f1', name: '', file: 'user/f1.png' }],
};
const train: Ticket = {
  ...museum,
  id: 'train',
  type: 'transport',
  name: 'Shinkansen',
  files: [
    { id: 'f2', name: 'Emma', file: 'user/f2.pdf' },
    { id: 'f3', name: '', file: 'user/f3.pdf' },
  ],
};

describe('getBookingDocuments', () => {
  it('collects every file, in the order of the sections', () => {
    const documents = getBookingDocuments([flight], [hotel], [museum, train]);
    expect(
      documents.map(({ section, name, detail }) => [section, name, detail]),
    ).toEqual([
      ['Flights', 'Boarding pass Brussels → Doha', 'Emma'],
      ['Flights', 'Boarding pass Brussels → Doha', 'Noah'],
      ['Flights', 'Boarding pass Doha → New Delhi', 'Emma'],
      ['Hotels', 'Reservation Tokyo Central Hotel', undefined],
      ['Transport', 'Shinkansen', 'Emma'],
      ['Transport', 'Shinkansen', 'Ticket 2'],
      ['Tickets', 'Art museum', undefined],
    ]);
  });

  it('leaves out bookings without a file', () => {
    const documents = getBookingDocuments(
      [{ ...flight, passes: [] }],
      [{ ...hotel, confirmation: null }],
      [{ ...museum, files: [] }],
    );
    expect(documents).toEqual([]);
  });
});

describe('getFileKind', () => {
  it.each([
    ['user/a.pdf', 'PDF'],
    ['user/a.png', 'Image'],
    ['user/a.heic', 'Image'],
  ])('calls %s a %s', (path, kind) => {
    expect(getFileKind(path)).toBe(kind);
  });
});

describe('compareDocuments', () => {
  it('keeps the order in which documents were added', () => {
    const first = { id: 'a', name: 'Visa', file: 'a.pdf', createdAt: '2030-01-01' };
    const second = { id: 'b', name: 'Insurance', file: 'b.pdf', createdAt: '2030-01-02' };
    expect([second, first].sort(compareDocuments)).toEqual([first, second]);
  });
});
