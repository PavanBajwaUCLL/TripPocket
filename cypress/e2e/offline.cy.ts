import {
  createChecklistItem,
  createDocument,
  createHotel,
  createNote,
  createPlan,
  createTicket,
  createTrip,
  createTripWithFlight,
  inDays,
} from '../support/data';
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
    cy.see('You’re offline. Connect to the internet and try again.');
    cy.then(() => expect(db.flights[0].departs_at).to.contain('11:00'));
  });

  it('shows hotels that you never opened before', () => {
    const db = startFakeSupabase({
      trips: [createTrip('Japan', 5, 19)],
      hotels: [createHotel('Tokyo Central Hotel', 5, 10, { address: '1-2 Ginza, Tokyo' })],
    });
    cy.login();
    cy.see('Japan');
    cy.window().should((window) => {
      const saved = Object.entries(window.localStorage).some(
        ([key, value]) => key.endsWith('.hotels') && value.includes('Ginza'),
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
    cy.byTestId('trip-card').click();
    cy.byTestId('section-hotels').click();
    cy.byTestId('hotel-card').should('contain', '1-2 Ginza, Tokyo');

    cy.byTestId('edit-button').click();
    cy.fill('check-out-date-input', inDays(12));
    cy.byTestId('save-button').click();
    cy.see('You’re offline. Connect to the internet and try again.');
    cy.then(() => expect(db.hotels[0].check_out_date).to.equal(inDays(10)));
  });

  it('shows tickets that you never opened before', () => {
    const db = startFakeSupabase({
      trips: [createTrip('Japan', 5, 19)],
      tickets: [createTicket('Art museum', 7, { reservation_number: 'AM-1' })],
    });
    cy.login();
    cy.see('Japan');
    cy.window().should((window) => {
      const saved = Object.entries(window.localStorage).some(
        ([key, value]) => key.endsWith('.tickets') && value.includes('AM-1'),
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
    cy.byTestId('trip-card').click();
    cy.byTestId('section-tickets').click();
    cy.byTestId('ticket-row').click();
    cy.byTestId('ticket-card').should('contain', 'AM-1');

    cy.byTestId('edit-details-button').click();
    cy.fill('name-input', 'Other name');
    cy.byTestId('save-button').click();
    cy.see('You’re offline. Connect to the internet and try again.');
    cy.then(() => expect(db.tickets[0].name).to.equal('Art museum'));
  });

  it('shows a checklist that you never opened before', () => {
    const db = startFakeSupabase({
      trips: [createTrip('Japan', 5, 19)],
      checklist_items: [createChecklistItem('Passport', 1)],
    });
    cy.login();
    cy.see('Japan');
    cy.window().should((window) => {
      const saved = Object.entries(window.localStorage).some(
        ([key, value]) => key.endsWith('.checklists') && value.includes('Passport'),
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
    cy.byTestId('trip-card').click();
    cy.byTestId('section-checklist').click();
    cy.byTestId('checklist-item').should('contain', 'Passport').click();
    cy.see('You’re offline. Connect to the internet and try again.');
    cy.see('0 of 1 done');
    cy.fill('item-input', 'Phone');
    cy.byTestId('add-item-button').click();
    cy.get('[data-testid="checklist-item"]:visible').should('have.length', 1);
    cy.then(() => {
      expect(db.checklist_items).to.have.length(1);
      expect(db.checklist_items[0].is_done).to.equal(false);
    });
  });

  it('shows notes that you never opened before', () => {
    const db = startFakeSupabase({
      trips: [createTrip('Japan', 5, 19)],
      notes: [createNote('Door code', 1, '4821')],
    });
    cy.login();
    cy.see('Japan');
    cy.window().should((window) => {
      const saved = Object.entries(window.localStorage).some(
        ([key, value]) => key.endsWith('.notes') && value.includes('4821'),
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
    cy.byTestId('trip-card').click();
    cy.byTestId('section-notes').click();
    cy.byTestId('note-card').should('contain', '4821');
    cy.byTestId('edit-note-button').click();
    cy.fill('content-input', '1234');
    cy.byTestId('save-button').click();
    cy.see('You’re offline. Connect to the internet and try again.');
    cy.byTestId('content-input').should('have.value', '1234');
    cy.then(() => expect(db.notes[0].content).to.equal('4821'));
  });

  it('shows a travel folder that you never opened before', () => {
    const db = startFakeSupabase({
      trips: [createTrip('Japan', 5, 19)],
      hotels: [createHotel('Kyoto Hotel', 5, 10, { confirmation_path: 'user-1/a.pdf' })],
      documents: [createDocument('Visa', 1)],
    });
    cy.login();
    cy.see('Japan');
    cy.window().should((window) => {
      const saved = Object.entries(window.localStorage).some(
        ([key, value]) => key.endsWith('.documents') && value.includes('Visa'),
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
    cy.byTestId('trip-card').click();
    cy.byTestId('section-documents').click();
    cy.see('Reservation Kyoto Hotel');
    cy.byTestId('document-row').should('contain', 'Visa');
    cy.byTestId('edit-document-button').click();
    cy.fill('name-input', 'Other name');
    cy.byTestId('save-button').click();
    cy.see('You’re offline. Connect to the internet and try again.');
    cy.then(() => expect(db.documents[0].name).to.equal('Visa'));
  });

  it('shows a timeline that you never opened before', () => {
    const db = startFakeSupabase({
      trips: [createTrip('Japan', 5, 19)],
      hotels: [createHotel('Kyoto Hotel', 5, 10)],
      plans: [createPlan('Dinner', 6)],
    });
    cy.login();
    cy.see('Japan');
    cy.window().should((window) => {
      const saved = Object.entries(window.localStorage).some(
        ([key, value]) => key.endsWith('.plans') && value.includes('Dinner'),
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
    cy.byTestId('trip-card').click();
    cy.byTestId('section-timeline').click();
    cy.see('Check-in Kyoto Hotel');
    cy.byTestId('timeline-plan').should('contain', 'Dinner').click();
    cy.fill('title-input', 'Lunch');
    cy.byTestId('save-button').click();
    cy.see('You’re offline. Connect to the internet and try again.');
    cy.then(() => expect(db.plans[0].title).to.equal('Dinner'));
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
