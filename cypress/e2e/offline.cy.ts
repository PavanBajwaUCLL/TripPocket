import { createTripWithFlight } from '../support/data';
import { startFakeSupabase } from '../support/fakeSupabase';

describe('Offline', () => {
  it('shows the saved trips and flights, but does not save changes', () => {
    const db = startFakeSupabase(createTripWithFlight());
    cy.login();
    cy.see('India');
    // Home saves the flights in the background, also when you never opened them.
    cy.window().should((window) => {
      const saved = Object.entries(window.localStorage).some(
        ([key, value]) => key.endsWith('.flights') && value.includes('New Delhi'),
      );
      expect(saved).to.equal(true);
    });

    cy.then(() => {
      db.isOffline = true;
    });
    cy.visit('/home', {
      onBeforeLoad: (window) => {
        Object.defineProperty(window.navigator, 'onLine', { get: () => false });
      },
    });
    cy.byTestId('offline-notice').should('exist');
    cy.byTestId('trip-card').should('contain', 'India').click();
    cy.byTestId('section-flights').click();
    cy.byTestId('flight-row').should('contain', 'Brussels → New Delhi').click();
    cy.see('12A');

    cy.byTestId('edit-button').click();
    cy.fill('departure-input', '09:05');
    cy.byTestId('save-button').click();
    cy.see('No connection. Check your internet and try again.');
    cy.then(() => expect(db.flights[0].departs_at).to.contain('11:00'));
  });

  it('removes the saved data after signing out', () => {
    startFakeSupabase(createTripWithFlight());
    cy.login();
    cy.see('India');
    cy.visit('/profile');
    cy.byTestId('sign-out').click();
    cy.url().should('include', '/login');
    cy.window().should((window) => {
      const saved = Object.keys(window.localStorage).filter((key) =>
        key.startsWith('trippocket.saved.'),
      );
      expect(saved).to.have.length(0);
    });
  });
});
