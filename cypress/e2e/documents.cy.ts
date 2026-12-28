import {
  createDocument,
  createHotel,
  createTicket,
  createTicketFile,
  createTrip,
  createTripWithFlight,
  PDF,
} from '../support/data';
import { startFakeSupabase, TEST_USER } from '../support/fakeSupabase';
import type { FakeSupabase } from '../support/fakeSupabase';

const TRIP = createTrip('Japan', 5, 19);

function openDocuments() {
  cy.login();
  cy.byTestId('trip-card').click();
  cy.byTestId('section-documents').click();
  cy.see('Your digital travel folder');
}

const start = (data: Partial<FakeSupabase> = {}) =>
  startFakeSupabase({ trips: [{ ...TRIP }], ...data });

/** A trip with one file for a hotel and two for a ticket. */
const startWithBookings = (data: Partial<FakeSupabase> = {}) =>
  start({
    hotels: [
      createHotel('Tokyo Central Hotel', 5, 10, { confirmation_path: 'user-1/hotel.pdf' }),
      createHotel('Kyoto Hotel', 10, 14),
    ],
    tickets: [createTicket('Art museum', 7)],
    ticket_files: [
      createTicketFile('ticket-art-museum', 1, { name: 'Emma' }),
      createTicketFile('ticket-art-museum', 2, { name: 'Noah' }),
    ],
    ...data,
  });

const seeNumberOfDocuments = (count: number) =>
  cy.get('[data-testid="document-row"]:visible').should('have.length', count);

describe('Story_001: see all files of a trip in one place', () => {
  it('explains an empty folder', () => {
    start();
    openDocuments();
    cy.see('No documents yet');
    cy.notSee('From your bookings');
    cy.notSee('Added by you');
  });

  it('collects the files of the bookings, and does not let you change them here', () => {
    startWithBookings();
    openDocuments();
    cy.see('From your bookings');
    cy.see('Reservation Tokyo Central Hotel');
    cy.see('PDF · Hotels');
    cy.see('Emma');
    cy.see('Image · Tickets');
    cy.notSee('Kyoto Hotel');
    cy.notSee('Added by you');
    seeNumberOfDocuments(3);
    cy.get('[data-testid="edit-document-button"]:visible').should('not.exist');
    cy.goBack();
    cy.byTestId('section-documents').should('contain', '3');
  });

  it('shows the boarding passes of every flight and traveler', () => {
    const data = createTripWithFlight();
    data.boarding_passes.forEach((pass, index) =>
      Object.assign(pass, { file_path: `user-1/pass-${index}.pdf` }),
    );
    startFakeSupabase(data);
    openDocuments();
    cy.see('Boarding pass Brussels → Doha');
    cy.see('Boarding pass Doha → New Delhi');
    cy.see(TEST_USER.name);
    seeNumberOfDocuments(2);
  });

  it('opens a document large', () => {
    startWithBookings();
    openDocuments();
    seeNumberOfDocuments(3);
    cy.window().then((window) => cy.stub(window, 'open').as('open'));
    cy.byTestId('document-row').click();
    cy.get('@open').should('have.been.calledOnce');
  });

  it('is up to date after a change at a booking', () => {
    startWithBookings();
    openDocuments();
    seeNumberOfDocuments(3);
    cy.goBack();
    cy.byTestId('section-hotels').click();
    cy.byTestId('edit-button').click();
    cy.byTestId('delete-button').click();
    cy.byTestId('confirm-button').click();
    cy.see('1 reservation');
    cy.goBack();
    cy.byTestId('section-documents').should('contain', '2').click();
    cy.see('From your bookings');
    seeNumberOfDocuments(2);
    cy.notSee('Reservation Tokyo Central Hotel');
  });

  it('also loads everything when it is the first screen that opens', () => {
    startWithBookings({ documents: [createDocument('Visa', 1)] });
    cy.login();
    cy.visit(`/trips/${TRIP.id}/documents`);
    cy.see('Reservation Tokyo Central Hotel');
    seeNumberOfDocuments(4);
  });

  it('can try again when loading fails', () => {
    const db = startWithBookings();
    cy.login();
    // Home has loaded everything in the background, so the trip shows the number.
    cy.byTestId('trip-card').click();
    cy.byTestId('section-documents').should('contain', '3');
    cy.then(() => {
      db.failing = ['hotels'];
    });
    cy.byTestId('section-documents').click();
    cy.see('That didn’t work. Please try again.');
  });
});

describe('Story_002: add other documents', () => {
  it('adds a document below the files of the bookings', () => {
    const db = startWithBookings();
    openDocuments();
    cy.byTestId('add-button').click();
    cy.byTestId('save-button').click();
    cy.see('Give your document a name.');
    cy.see('Add a file first.');
    cy.then(() => expect(db.documents).to.have.length(0));

    cy.fill('name-input', 'Travel insurance');
    cy.byTestId('file').click();
    cy.chooseFile('source-file', PDF);
    cy.see(PDF.fileName);
    cy.byTestId('save-button').click();
    cy.see('Added by you');
    seeNumberOfDocuments(4);
    // The last one of the list, and the only one with a pencil.
    cy.byTestId('document-row').should('contain', 'Travel insurance');
    cy.get('[data-testid="edit-document-button"]:visible').should('have.length', 1);
    cy.then(() => {
      expect(db.documents[0].file_path).to.equal(db.files[0]);
      expect(db.documents[0].trip_id).to.equal(TRIP.id);
    });
    cy.goBack();
    cy.byTestId('section-documents').should('contain', '4');
  });

  it('refuses a wrong file, and keeps what you typed when saving fails', () => {
    const db = start();
    openDocuments();
    cy.byTestId('add-button').click();
    cy.fill('name-input', 'Visa');
    cy.byTestId('file').click();
    cy.chooseFile('source-file', { ...PDF, fileName: 'a.txt', mimeType: 'text/plain' });
    cy.see('a.txt');
    cy.byTestId('save-button').click();
    cy.see('Choose a PDF or a photo');

    cy.byTestId('file').click();
    cy.chooseFile('source-file', PDF);
    cy.see(PDF.fileName);
    cy.then(() => {
      db.failing = ['documents'];
    });
    cy.byTestId('save-button').click();
    cy.see('That didn’t work. Please try again.');
    cy.byTestId('name-input').should('have.value', 'Visa');
    cy.wrap(db).should(() => expect(db.files).to.have.length(0));
  });
});

describe('Story_003: edit and delete my own documents', () => {
  const startWithDocument = () =>
    start({
      documents: [createDocument('Visa', 1)],
      files: ['user-1/document-1.pdf'],
    });

  it('changes the name and the file', () => {
    const db = startWithDocument();
    openDocuments();
    cy.byTestId('edit-document-button').click();
    cy.byTestId('name-input').should('have.value', 'Visa');
    cy.fill('name-input', 'Visa Japan');
    cy.byTestId('file').click();
    cy.chooseFile('source-file', PDF);
    cy.see(PDF.fileName);
    cy.byTestId('save-button').click();
    cy.byTestId('document-row').should('contain', 'Visa Japan');
    cy.wrap(db).should(() => {
      expect(db.files).to.have.length(1);
      expect(db.files[0]).to.equal(db.documents[0].file_path);
      expect(db.files[0]).not.to.equal('user-1/document-1.pdf');
    });
  });

  it('deletes a document with its file only after confirmation', () => {
    const db = startWithDocument();
    openDocuments();
    cy.byTestId('edit-document-button').click();
    cy.byTestId('delete-button').click();
    cy.byTestId('cancel-button').click();
    cy.get('[data-testid="confirm-button"]').should('not.exist');
    cy.then(() => expect(db.documents).to.have.length(1));

    cy.byTestId('delete-button').click();
    cy.byTestId('confirm-button').click();
    cy.see('No documents yet');
    cy.wrap(db).should(() => expect(db.files).to.have.length(0));
  });

  it('deletes the file together with the trip', () => {
    const db = startWithDocument();
    cy.login();
    cy.byTestId('trip-card').click();
    cy.byTestId('edit-trip-button').click();
    cy.byTestId('delete-trip-button').click();
    cy.byTestId('confirm-button').click();
    cy.see('No trips yet');
    cy.wrap(db).should(() => expect(db.files).to.have.length(0));
  });
});
