import { createTrip, inDays } from '../support/data';
import { startFakeSupabase } from '../support/fakeSupabase';

describe('Trips', () => {
  it('creates the first trip', () => {
    startFakeSupabase();
    cy.login();
    cy.see('No trips yet');
    cy.byTestId('first-trip-button').click();

    cy.byTestId('save-trip-button').click();
    cy.see('Where are you going?');
    cy.see('Pick a date.');

    cy.fill('destination-input', 'Japan');
    cy.fill('start-date', inDays(5));
    cy.fill('end-date', inDays(2));
    cy.see('Pick a date after the start.');
    cy.fill('end-date', inDays(12));
    cy.byTestId('save-trip-button').click();

    cy.url().should('include', '/home');
    cy.see('Upcoming');
    cy.see('Japan');
  });

  it('puts every trip in the right section', () => {
    startFakeSupabase({
      trips: [createTrip('Italy', -20, -10), createTrip('Japan', -2, 5), createTrip('Norway', 20, 27)],
    });
    cy.login();
    cy.see('Active');
    cy.see('Past');
    cy.see('Upcoming');
    cy.get('[data-testid="trip-card"]').should('have.length', 3);
    // The next trip is above the trips that are over.
    cy.get('[data-testid="trip-card"]').last().should('contain', 'Italy');
  });

  it('edits a trip', () => {
    startFakeSupabase({ trips: [createTrip('Japan', 5, 12)] });
    cy.login();
    cy.byTestId('trip-card').click();
    cy.see('No flights yet');
    cy.byTestId('edit-trip-button').click();
    cy.fill('destination-input', 'South Korea');
    cy.byTestId('save-trip-button').click();
    cy.see('South Korea');
    cy.goBack();
    cy.see('Your trips');
    cy.see('South Korea');
  });

  it('asks for confirmation before deleting a trip', () => {
    const db = startFakeSupabase({ trips: [createTrip('Japan', 5, 12)] });
    cy.login();
    cy.byTestId('trip-card').click();
    cy.byTestId('edit-trip-button').click();

    cy.byTestId('delete-trip-button').click();
    cy.byTestId('cancel-button').click();
    cy.get('[data-testid="confirm-button"]').should('not.exist');
    cy.then(() => expect(db.trips).to.have.length(1));

    cy.byTestId('delete-trip-button').click();
    cy.byTestId('confirm-button').click();
    cy.see('No trips yet');
    cy.then(() => expect(db.trips).to.have.length(0));
  });

  it('shows an error and can try again', () => {
    const db = startFakeSupabase({
      trips: [createTrip('Japan', 5, 12)],
      failing: ['trips'],
    });
    cy.login();
    cy.see('That didn’t work. Please try again.');
    cy.then(() => {
      db.failing = [];
    });
    cy.get('[role="button"]:visible:contains("Try again")').click();
    cy.see('Japan');
  });

  it('explains that a trip does not exist', () => {
    startFakeSupabase();
    cy.login();
    cy.visit('/trips/unknown');
    cy.see('This trip is gone');
  });
});
