import { createTrip, createTripWithFlight, inDays } from '../support/data';
import { startFakeSupabase, TEST_USER } from '../support/fakeSupabase';

function openFlights() {
  cy.login();
  cy.byTestId('trip-card').click();
  cy.byTestId('section-flights').click();
}

describe('Flights', () => {
  it('adds a direct flight', () => {
    const db = startFakeSupabase({ trips: [createTrip('Japan', 5, 12)] });
    openFlights();
    cy.see('No flights yet');
    cy.byTestId('add-button').click();

    cy.byTestId('save-button').click();
    cy.see('Where do you fly from?');
    cy.see('Pick a time.');

    cy.fill('from-input', 'Brussels');
    cy.fill('to-input', 'Tokyo');
    cy.fill('date-input', inDays(5));
    cy.fill('departure-input', '23:40');
    cy.fill('airline-input', 'ANA');
    cy.fill('seat-input', '12A');
    cy.byTestId('save-button').click();

    cy.byTestId('flight-row').should('contain', 'Brussels → Tokyo');
    cy.byTestId('flight-row').should('contain', '23:40');
    cy.then(() => {
      expect(db.flights[0].departs_at).to.equal(`${inDays(5)}T23:40:00`);
      expect(db.boarding_passes[0].seat).to.equal('12A');
      expect(db.boarding_passes[0].traveler_name).to.equal(TEST_USER.name);
    });
    cy.goBack();
    cy.see('1 flight');
  });

  it('adds a flight with a stop', () => {
    const db = startFakeSupabase({ trips: [createTrip('Japan', 5, 12)] });
    openFlights();
    cy.byTestId('add-button').click();
    cy.fill('from-input', 'Brussels');
    cy.fill('to-input', 'Tokyo');
    cy.fill('date-input', inDays(5));
    cy.fill('departure-input', '10:40');

    cy.byTestId('add-stop-button').click();
    cy.fill('stop-1-city-input', 'Helsinki');
    cy.see('Flight 1: Brussels → Helsinki');
    cy.see('Flight 2: Helsinki → Tokyo');
    cy.byTestId('save-button').click();
    cy.see('Pick a date.');
    cy.fill('stop-1-date-input', inDays(5));
    cy.fill('stop-1-departure-input', '17:30');
    cy.byTestId('save-button').click();

    cy.byTestId('flight-row').should('contain', '1 stop · Helsinki');
    cy.then(() => {
      expect(db.flight_stops[0].position).to.equal(1);
      expect(db.boarding_passes).to.have.length(2);
    });
  });

  it('does not save half a flight when something goes wrong', () => {
    const db = startFakeSupabase({
      trips: [createTrip('Japan', 5, 12)],
      failing: ['boarding_passes'],
    });
    openFlights();
    cy.byTestId('add-button').click();
    cy.fill('from-input', 'Brussels');
    cy.fill('to-input', 'Tokyo');
    cy.fill('date-input', inDays(5));
    cy.fill('departure-input', '10:40');
    cy.byTestId('save-button').click();
    cy.see('That didn’t work. Please try again.');
    cy.then(() => expect(db.flights).to.have.length(0));
  });

  it('edits a flight and removes its stop', () => {
    const db = startFakeSupabase(createTripWithFlight());
    openFlights();
    cy.byTestId('flight-row').should('contain', '1 stop · Doha').click();
    cy.byTestId('edit-button').click();
    cy.byTestId('departure-input').should('have.value', '11:00');
    cy.fill('departure-input', '09:05');
    cy.byTestId('stop-1-remove').click();
    cy.byTestId('save-button').click();

    cy.see('Boarding pass');
    cy.see('09:05');
    cy.see('New Delhi');
    cy.then(() => {
      expect(db.flight_stops).to.have.length(0);
      expect(db.boarding_passes).to.have.length(1);
    });
  });

  it('deletes a flight', () => {
    const db = startFakeSupabase(createTripWithFlight());
    openFlights();
    cy.byTestId('flight-row').click();
    cy.byTestId('edit-button').click();
    cy.byTestId('delete-button').click();
    cy.byTestId('confirm-button').click();
    cy.see('No flights yet');
    cy.then(() => expect(db.flights).to.have.length(0));
  });
});
