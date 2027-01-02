import {
  createHotel,
  createPlan,
  createTicket,
  createTrip,
  createTripWithFlight,
  inDays,
} from '../support/data';
import { startFakeSupabase } from '../support/fakeSupabase';
import type { FakeSupabase } from '../support/fakeSupabase';

function openTimeline() {
  cy.login();
  cy.byTestId('trip-card').click();
  cy.byTestId('section-timeline').click();
  cy.byTestId('day-all').should('exist');
}

const start = (data: Partial<FakeSupabase> = {}) =>
  startFakeSupabase({ trips: [createTrip('Japan', 5, 9)], ...data });

/** A hotel, a train and a dinner, on the first and third day of the trip. */
const startWithItems = (data: Partial<FakeSupabase> = {}) =>
  start({
    hotels: [
      createHotel('Tokyo Hotel', 5, 7, { check_in_time: '15:00:00', address: 'Ginza' }),
      createHotel('Kyoto Hotel', 7, 9),
    ],
    tickets: [
      createTicket('Shinkansen', 7, {
        type: 'transport',
        time: '09:12:00',
        from_place: 'Tokyo',
        to_place: 'Kyoto',
      }),
    ],
    plans: [createPlan('Dinner', 5, { time: '18:30:00', notes: 'At the station' })],
    ...data,
  });

const seeNumberOfItems = (count: number) =>
  cy
    .get('[data-testid="timeline-booking"]:visible, [data-testid="timeline-plan"]:visible')
    .should('have.length', count);

describe('Story_001: see my trip day by day', () => {
  it('explains an empty timeline', () => {
    start();
    openTimeline();
    cy.see('Nothing planned yet');
    // Every day of the trip has a button.
    cy.byTestId(`day-${inDays(5)}`).should('exist');
    cy.byTestId(`day-${inDays(9)}`).should('exist');
  });

  it('shows every booking and plan by itself', () => {
    startWithItems();
    openTimeline();
    seeNumberOfItems(6);
    cy.see('Check-in Tokyo Hotel');
    cy.see('Check-out Tokyo Hotel');
    cy.see('Tokyo → Kyoto');
    cy.see('09:12 · Shinkansen');
    cy.byTestId('timeline-plan').should('contain', 'Dinner');
    cy.byTestId('timeline-plan').should('contain', '18:30');
    // The check-out at the end of the trip is the last one.
    cy.byTestId('timeline-booking').should('contain', 'Check-out Kyoto Hotel');
  });

  it('opens a flight, and goes back to the timeline', () => {
    startFakeSupabase(createTripWithFlight());
    openTimeline();
    cy.see('Brussels → Doha');
    cy.byTestId('timeline-booking').should('contain', 'Doha → New Delhi').click();
    // The second flight of the journey.
    cy.see('30C');
    cy.see('Timeline');
    cy.goBack();
    cy.byTestId('day-all').should('exist');
  });

  it('opens the right hotel and ticket, and goes back to the same day', () => {
    startWithItems();
    openTimeline();
    cy.byTestId(`day-${inDays(7)}`).click();
    seeNumberOfItems(3);
    cy.get('[aria-label*="Check-in"]:visible').last().click();
    cy.byTestId('hotel-card').should('contain', 'Kyoto Hotel');
    cy.goBack();
    seeNumberOfItems(3);
    cy.get('[aria-label*="Shinkansen"]:visible').last().click();
    cy.byTestId('ticket-card').should('exist');
    cy.goBack();
    seeNumberOfItems(3);
  });

  it('still goes back to the list when a booking was opened there', () => {
    startWithItems();
    cy.login();
    cy.byTestId('trip-card').click();
    cy.byTestId('section-tickets').click();
    cy.byTestId('ticket-row').click();
    cy.byTestId('ticket-card').should('exist');
    cy.goBack();
    cy.see('Transport & tickets');
  });

  it('is up to date after deleting a booking', () => {
    startWithItems();
    openTimeline();
    cy.get('[aria-label*="Shinkansen"]:visible').last().click();
    cy.byTestId('edit-details-button').click();
    cy.byTestId('delete-button').click();
    cy.byTestId('confirm-button').click();
    cy.see('No tickets yet');
    cy.goBack();
    cy.byTestId('section-timeline').click();
    seeNumberOfItems(5);
    cy.notSee('Tokyo → Kyoto');
  });

  it('shows an error when loading fails', () => {
    const db = startWithItems();
    openTimeline();
    seeNumberOfItems(6);
    cy.goBack();
    cy.then(() => {
      db.failing = ['plans'];
    });
    cy.byTestId('section-timeline').click();
    cy.see('That didn’t work. Please try again.');
  });
});

describe('Story_002: look at one day', () => {
  it('shows one day, a free day and all days', () => {
    startWithItems();
    openTimeline();
    cy.byTestId(`day-${inDays(5)}`).click();
    seeNumberOfItems(2);
    cy.see('Tokyo Hotel');
    cy.see('15:00');
    cy.see('At the station');
    cy.byTestId(`day-${inDays(6)}`).click();
    cy.see('A free day');
    cy.byTestId('day-all').click();
    seeNumberOfItems(6);
  });

  it('opens on today during the trip', () => {
    start({
      trips: [createTrip('Japan', -2, 3)],
      plans: [createPlan('Walk', 0), createPlan('Museum', 1)],
    });
    openTimeline();
    cy.see('Today');
    seeNumberOfItems(1);
    cy.byTestId('timeline-plan').should('contain', 'Walk');
  });
});

describe('Story_003: add my own plans', () => {
  it('explains what is missing and refuses a date outside the trip', () => {
    const db = start();
    openTimeline();
    cy.byTestId('add-button').click();
    cy.byTestId('save-button').click();
    cy.see('What are you planning?');
    cy.see('Pick a date.');
    cy.fill('title-input', 'Dinner');
    cy.fill('date-input', inDays(10));
    cy.see('Pick a date in your trip');
    cy.byTestId('save-button').click();
    cy.then(() => expect(db.plans).to.have.length(0));
  });

  it('adds a plan on the chosen day, between the bookings', () => {
    const db = startWithItems({ plans: [] });
    openTimeline();
    cy.byTestId(`day-${inDays(7)}`).click();
    cy.byTestId('add-button').click();
    cy.byTestId('date-input').should('have.value', inDays(7));
    cy.fill('title-input', 'Walk in the park');
    cy.fill('time-input', '08:00');
    cy.fill('notes-input', 'Bring water{enter}and a map');
    cy.byTestId('save-button').click();
    seeNumberOfItems(4);
    cy.byTestId('timeline-plan').should('contain', 'and a map');
    // The train of 09:12 comes after it.
    cy.byTestId('timeline-booking').should('contain', 'Tokyo → Kyoto');
    cy.then(() => {
      expect(db.plans[0].notes).to.equal('Bring water\nand a map');
      expect(db.plans[0].trip_id).to.equal('trip-japan');
    });
  });

  it('follows a plan to its new day', () => {
    const db = startWithItems();
    openTimeline();
    cy.byTestId(`day-${inDays(5)}`).click();
    cy.byTestId('timeline-plan').click();
    cy.byTestId('title-input').should('have.value', 'Dinner');
    cy.byTestId('time-input').should('have.value', '18:30');
    cy.fill('date-input', inDays(6));
    cy.byTestId('time-input').clear();
    cy.byTestId('save-button').click();
    seeNumberOfItems(1);
    cy.byTestId('timeline-plan').should('contain', 'Dinner');
    cy.then(() => {
      expect(db.plans[0].date).to.equal(inDays(6));
      expect(db.plans[0].time).to.equal(null);
    });
  });

  it('deletes a plan only after confirmation, and keeps it when that fails', () => {
    const db = startWithItems();
    openTimeline();
    cy.byTestId('timeline-plan').click();
    cy.byTestId('delete-button').click();
    cy.byTestId('cancel-button').click();
    cy.get('[data-testid="confirm-button"]').should('not.exist');
    cy.then(() => {
      expect(db.plans).to.have.length(1);
      db.failing = ['plans'];
    });
    cy.byTestId('delete-button').click();
    cy.byTestId('confirm-button').click();
    cy.see('That didn’t work. Please try again.');
    cy.then(() => {
      expect(db.plans).to.have.length(1);
      db.failing = [];
    });
    cy.byTestId('delete-button').click();
    cy.byTestId('confirm-button').click();
    seeNumberOfItems(5);
    cy.notSee('Dinner');
  });

  it('keeps what you typed when saving fails', () => {
    const db = start();
    openTimeline();
    cy.byTestId('add-button').click();
    cy.fill('title-input', 'Dinner');
    cy.fill('date-input', inDays(6));
    cy.then(() => {
      db.failing = ['plans'];
    });
    cy.byTestId('save-button').click();
    cy.see('That didn’t work. Please try again.');
    cy.byTestId('title-input').should('have.value', 'Dinner');
  });
});
