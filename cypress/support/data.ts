import { TEST_USER } from './fakeSupabase';

/** YYYY-MM-DD, a number of days from today. */
export function inDays(days: number): string {
  const date = new Date();
  date.setDate(date.getDate() + days);
  const month = String(date.getMonth() + 1).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${String(date.getDate()).padStart(2, '0')}`;
}

export function createTrip(name: string, start: number, end: number) {
  return {
    id: `trip-${name.toLowerCase()}`,
    name,
    destination: name,
    start_date: inDays(start),
    end_date: inDays(end),
    status: 'planned',
  };
}

const LEG = { airline: '', flight_number: '', terminal: '' };

/** A trip to India, with a flight through Doha for the test user. */
export function createTripWithFlight() {
  const trip = createTrip('India', 10, 20);
  const flight = {
    ...LEG,
    id: 'flight-1',
    trip_id: trip.id,
    from_city: 'Brussels',
    to_city: 'New Delhi',
    departs_at: `${inDays(10)}T11:00:00`,
    airline: 'Qatar Airways',
    booking_reference: 'ABC123',
  };
  const stop = {
    ...LEG,
    id: 'stop-1',
    flight_id: flight.id,
    position: 1,
    city: 'Doha',
    departs_at: `${inDays(10)}T20:15:00`,
  };
  const pass = {
    flight_id: flight.id,
    traveler_name: TEST_USER.name,
    file_path: null,
    created_at: '2026-01-01T00:00:00',
  };
  return {
    trips: [trip],
    flights: [flight],
    flight_stops: [stop],
    boarding_passes: [
      { ...pass, id: 'pass-1', stop_id: null, seat: '12A' },
      { ...pass, id: 'pass-2', stop_id: stop.id, seat: '30C' },
    ],
  };
}

/** A hotel of the trip to Japan. Only the required fields are filled in. */
export function createHotel(name: string, start: number, end: number, values: object = {}) {
  return {
    id: `hotel-${name.toLowerCase().replace(/ /g, '-')}`,
    trip_id: 'trip-japan',
    name,
    address: '',
    check_in_date: inDays(start),
    check_in_time: null,
    check_out_date: inDays(end),
    check_out_time: null,
    phone: '',
    reservation_number: '',
    note: '',
    confirmation_path: null,
    ...values,
  };
}

/** A museum ticket of the trip to Japan. Only the required fields are filled in. */
export function createTicket(name: string, day: number, values: object = {}) {
  return {
    id: `ticket-${name.toLowerCase().replace(/ /g, '-')}`,
    trip_id: 'trip-japan',
    type: 'museum',
    name,
    date: inDays(day),
    time: null,
    from_place: '',
    to_place: '',
    reservation_number: '',
    ...values,
  };
}

/** A file of a ticket. It is an image unless the path says something else. */
export function createTicketFile(ticketId: string, position: number, values: object = {}) {
  return {
    id: `file-${position}`,
    ticket_id: ticketId,
    name: '',
    file_path: `user-1/file-${position}.png`,
    created_at: `2026-01-01T00:00:0${position}`,
    ...values,
  };
}

/** An item on the checklist of the trip to Japan. */
export function createChecklistItem(name: string, position: number, isDone = false) {
  return {
    id: `item-${position}`,
    trip_id: 'trip-japan',
    position,
    name,
    is_done: isDone,
  };
}

/** A note of the trip to Japan. */
export function createNote(title: string, position: number, content = '') {
  return {
    id: `note-${position}`,
    trip_id: 'trip-japan',
    title,
    content,
    created_at: `2026-01-01T00:00:0${position}`,
  };
}

/** A document that was added to the trip to Japan. */
export function createDocument(name: string, position: number) {
  return {
    id: `document-${position}`,
    trip_id: 'trip-japan',
    name,
    file_path: `user-1/document-${position}.pdf`,
    created_at: `2026-01-01T00:00:0${position}`,
  };
}

/** An own plan on the timeline of the trip to Japan. */
export function createPlan(title: string, day: number, values: object = {}) {
  return {
    id: `plan-${title.toLowerCase().replace(/ /g, '-')}`,
    trip_id: 'trip-japan',
    title,
    date: inDays(day),
    time: null,
    notes: '',
    ...values,
  };
}

export const PDF = {
  contents: Cypress.Buffer.from('%PDF-1.4 test'),
  fileName: 'boarding-pass.pdf',
  mimeType: 'application/pdf',
};
