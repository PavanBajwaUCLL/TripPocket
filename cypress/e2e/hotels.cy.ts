import { createHotel, createTrip, inDays, PDF } from '../support/data';
import { startFakeSupabase, TEST_USER } from '../support/fakeSupabase';
import type { FakeSupabase } from '../support/fakeSupabase';

const TRIP = createTrip('Japan', 5, 19);

function openHotels() {
  cy.login();
  cy.byTestId('trip-card').click();
  cy.byTestId('section-hotels').click();
  cy.see('Hotels');
}

const start = (hotels: object[], data: Partial<FakeSupabase> = {}) =>
  startFakeSupabase({ trips: [{ ...TRIP }], hotels, ...data });

describe('Story_001: add a hotel and see it in the list', () => {
  it('explains what is missing and saves nothing', () => {
    const db = start([]);
    openHotels();
    cy.see('No hotels yet');
    cy.byTestId('add-button').click();
    cy.byTestId('save-button').click();
    cy.see('Which hotel is it?');
    cy.see('Pick a date.');
    cy.then(() => expect(db.hotels).to.have.length(0));
  });

  it('refuses impossible dates', () => {
    const db = start([]);
    openHotels();
    cy.byTestId('add-button').click();
    cy.fill('name-input', 'Tokyo Central Hotel');
    cy.fill('check-in-date-input', inDays(7));
    cy.fill('check-out-date-input', inDays(7));
    cy.see('Pick a date after check-in.');
    cy.fill('check-out-date-input', inDays(20));
    cy.see('Pick a date in your trip');
    cy.byTestId('save-button').click();
    cy.then(() => expect(db.hotels).to.have.length(0));
  });

  it('saves a hotel with only the required fields', () => {
    const db = start([createHotel('Kyoto Hotel', 10, 14)]);
    openHotels();
    cy.see('1 reservation');
    cy.byTestId('add-button').click();
    cy.fill('name-input', 'Tokyo Central Hotel');
    cy.fill('check-in-date-input', inDays(5));
    cy.fill('check-out-date-input', inDays(10));
    cy.byTestId('save-button').click();

    cy.see('2 reservations');
    // The earliest stay is first, and it is the one that is open.
    cy.byTestId('hotel-card').should('contain', 'Tokyo Central Hotel');
    cy.byTestId('hotel-row').should('contain', 'Kyoto Hotel');
    cy.then(() => {
      expect(db.hotels[1].check_in_time).to.equal(null);
      expect(db.hotels[1].trip_id).to.equal(TRIP.id);
    });
    cy.goBack();
    cy.byTestId('section-hotels').should('contain', '2 hotels');
  });

  it('warns about a night in two hotels, but still saves it', () => {
    const db = start([createHotel('Tokyo Central Hotel', 5, 10)]);
    openHotels();
    cy.byTestId('add-button').click();
    cy.fill('name-input', 'Family Hotel');
    cy.fill('check-in-date-input', inDays(6));
    // Also before the check-out is chosen.
    cy.byTestId('overlap-warning').should('contain', 'Tokyo Central Hotel');
    cy.fill('check-in-date-input', inDays(10));
    cy.fill('check-out-date-input', inDays(12));
    // Changing hotels on the same day is normal.
    cy.get('[data-testid="overlap-warning"]:visible').should('not.exist');
    cy.fill('check-in-date-input', inDays(5));
    cy.fill('check-out-date-input', inDays(10));
    cy.byTestId('overlap-warning').should('contain', 'Tokyo Central Hotel');
    cy.byTestId('save-button').click();
    cy.see('2 reservations');
    cy.then(() => expect(db.hotels).to.have.length(2));

    // A hotel does not overlap with itself.
    cy.byTestId('hotel-card').should('contain', 'Family Hotel');
    cy.byTestId('edit-button').click();
    cy.byTestId('overlap-warning').should('not.contain', 'Family Hotel');
  });

  it('keeps what you typed when saving fails', () => {
    const db = start([]);
    openHotels();
    cy.byTestId('add-button').click();
    cy.fill('name-input', 'Tokyo Central Hotel');
    cy.fill('check-in-date-input', inDays(5));
    cy.fill('check-out-date-input', inDays(10));
    cy.chooseFile('file', PDF);
    cy.see(PDF.fileName);
    cy.then(() => {
      db.failing = ['hotels'];
    });
    cy.byTestId('save-button').click();
    cy.see('That didn’t work. Please try again.');
    cy.byTestId('name-input').should('have.value', 'Tokyo Central Hotel');
    // The file that was uploaded already is cleaned up.
    cy.then(() => expect(db.files).to.have.length(0));
  });
});

describe('Story_002: see the details of a stay', () => {
  it('opens the first coming stay, and another one after a tap', () => {
    start([
      createHotel('Tokyo Central Hotel', 5, 10, {
        address: '1-2 Ginza, Tokyo',
        check_in_time: '15:00:00',
        phone: '+81 3 1234 5678',
        reservation_number: 'TCH-1',
        note: 'Luggage can be dropped off from 11:00.',
      }),
      createHotel('Kyoto Hotel', 10, 14, { reservation_number: 'KH-2' }),
    ]);
    openHotels();
    cy.byTestId('hotel-card').should('contain', '15:00');
    cy.byTestId('hotel-card').should('contain', '+81 3 1234 5678');
    cy.byTestId('hotel-card').should('contain', 'TCH-1');
    cy.byTestId('hotel-card').should('contain', '1-2 Ginza, Tokyo');
    cy.byTestId('hotel-card').should('contain', 'Luggage can be dropped off');

    cy.byTestId('hotel-row').should('contain', 'KH-2').click();
    cy.byTestId('hotel-card').should('contain', 'Kyoto Hotel');
    // Kyoto has no phone number or address.
    cy.byTestId('hotel-card').should('contain', '–');
    cy.byTestId('hotel-row').should('contain', 'Tokyo Central Hotel');
    cy.get('[data-testid="hotel-card"]:visible').should('have.length', 1);
  });

  it('opens the hotel where you are now', () => {
    start(
      [createHotel('Past Hotel', -3, -1), createHotel('Current Hotel', -1, 2), createHotel('Next Hotel', 2, 4)],
      { trips: [createTrip('Japan', -3, 4)] },
    );
    openHotels();
    cy.byTestId('hotel-card').should('contain', 'Current Hotel');
  });
});

describe('Story_003: edit and delete a hotel', () => {
  it('changes a hotel and the order of the list', () => {
    const db = start([
      createHotel('Tokyo Central Hotel', 5, 10, { check_in_time: '15:00:00' }),
      createHotel('Kyoto Hotel', 10, 14),
    ]);
    openHotels();
    cy.byTestId('edit-button').click();
    cy.byTestId('name-input').should('have.value', 'Tokyo Central Hotel');
    cy.byTestId('check-in-time-input').should('have.value', '15:00');
    cy.fill('check-out-date-input', inDays(18));
    cy.fill('check-in-date-input', inDays(14));
    cy.byTestId('check-in-time-input').clear();
    cy.byTestId('save-button').click();

    cy.byTestId('hotel-card').should('contain', 'Kyoto Hotel');
    cy.byTestId('hotel-row').should('contain', 'Tokyo Central Hotel');
    cy.then(() => {
      expect(db.hotels[0].check_in_date).to.equal(inDays(14));
      expect(db.hotels[0].check_in_time).to.equal(null);
    });
  });

  it('deletes a hotel only after confirmation', () => {
    const db = start([createHotel('Tokyo Central Hotel', 5, 10)]);
    openHotels();
    cy.byTestId('edit-button').click();
    cy.byTestId('delete-button').click();
    cy.byTestId('cancel-button').click();
    cy.get('[data-testid="confirm-button"]').should('not.exist');
    cy.then(() => {
      expect(db.hotels).to.have.length(1);
      db.failing = ['hotels'];
    });

    cy.byTestId('delete-button').click();
    cy.byTestId('confirm-button').click();
    cy.see('That didn’t work. Please try again.');
    cy.then(() => {
      expect(db.hotels).to.have.length(1);
      db.failing = [];
    });

    cy.byTestId('delete-button').click();
    cy.byTestId('confirm-button').click();
    cy.see('No hotels yet');
    cy.goBack();
    cy.byTestId('section-hotels').should('contain', 'No hotels yet');
  });
});

describe('Story_004: keep the booking confirmation with the hotel', () => {
  it('uploads, opens, replaces and removes a confirmation', () => {
    const db = start([createHotel('Tokyo Central Hotel', 5, 10)]);
    openHotels();
    cy.byTestId('upload-button').should('contain', 'Upload');
    cy.chooseFile('upload-button', PDF);
    cy.byTestId('file-row').should('contain', 'PDF · tap to open');
    let firstFile = '';
    cy.then(() => {
      [firstFile] = db.files;
      expect(firstFile).to.match(new RegExp(`^${TEST_USER.id}/.+\\.pdf$`));
    });

    cy.window().then((window) => cy.stub(window, 'open').as('open'));
    cy.byTestId('file-row').click();
    cy.get('@open').should('have.been.calledOnce');

    cy.chooseFile('upload-button', PDF);
    cy.wrap(db).should(() => {
      expect(db.files).to.have.length(1);
      expect(db.files[0]).not.to.equal(firstFile);
    });

    cy.byTestId('edit-button').click();
    cy.byTestId('file-remove').click();
    cy.byTestId('save-button').click();
    cy.byTestId('upload-button').should('contain', 'Upload');
    cy.then(() => expect(db.files).to.have.length(0));
  });

  it('saves a confirmation together with a new hotel', () => {
    const db = start([]);
    openHotels();
    cy.byTestId('add-button').click();
    cy.see('Document or screenshot of your email');
    cy.fill('name-input', 'Tokyo Central Hotel');
    cy.fill('check-in-date-input', inDays(5));
    cy.fill('check-out-date-input', inDays(10));
    cy.chooseFile('file', PDF);
    cy.see(PDF.fileName);
    cy.byTestId('save-button').click();
    cy.byTestId('file-row').should('contain', 'PDF · tap to open');
    cy.then(() => expect(db.hotels[0].confirmation_path).to.equal(db.files[0]));
  });

  it('refuses a wrong or too big file', () => {
    const db = start([createHotel('Tokyo Central Hotel', 5, 10)]);
    openHotels();
    cy.chooseFile('upload-button', { ...PDF, fileName: 'a.txt', mimeType: 'text/plain' });
    cy.see('Choose a PDF or a photo');
    cy.chooseFile('upload-button', {
      ...PDF,
      contents: Cypress.Buffer.alloc(10 * 1024 * 1024 + 1),
    });
    cy.see('This file is bigger than 10 MB.');
    cy.then(() => expect(db.files).to.have.length(0));
  });

  it('deletes the file together with the hotel or the trip', () => {
    const db = start(
      [
        createHotel('Tokyo Central Hotel', 5, 10, { confirmation_path: 'user-1/tokyo.pdf' }),
        createHotel('Kyoto Hotel', 10, 14, { confirmation_path: 'user-1/kyoto.pdf' }),
      ],
      { files: ['user-1/tokyo.pdf', 'user-1/kyoto.pdf'] },
    );
    openHotels();
    cy.byTestId('edit-button').click();
    cy.byTestId('delete-button').click();
    cy.byTestId('confirm-button').click();
    cy.see('1 reservation');
    cy.wrap(db).should(() => expect(db.files).to.deep.equal(['user-1/kyoto.pdf']));

    cy.goBack();
    cy.byTestId('edit-trip-button').click();
    cy.byTestId('delete-trip-button').click();
    cy.byTestId('confirm-button').click();
    cy.see('No trips yet');
    cy.wrap(db).should(() => expect(db.files).to.have.length(0));
  });
});

describe('Story_006: call the hotel or find the way', () => {
  it('opens the route to the address', () => {
    start([createHotel('Tokyo Central Hotel', 5, 10, { address: '1-2 Ginza, Tokyo' })]);
    openHotels();
    cy.window().then((window) => cy.stub(window, 'open').as('open'));
    cy.byTestId('route-button').click();
    cy.get('@open').should('have.been.calledWithMatch', 'google.com/maps/dir');
  });

  it('only offers to call or navigate when it is filled in', () => {
    start([
      createHotel('Tokyo Central Hotel', 5, 10, { phone: '+81 3 1234 5678' }),
      createHotel('Kyoto Hotel', 10, 14),
    ]);
    openHotels();
    cy.byTestId('call-button').should('contain', '+81 3 1234 5678');
    cy.get('[data-testid="route-button"]:visible').should('not.exist');
    cy.byTestId('hotel-row').click();
    cy.byTestId('hotel-card').should('contain', 'Kyoto Hotel');
    cy.get('[data-testid="call-button"]:visible').should('not.exist');
  });
});
