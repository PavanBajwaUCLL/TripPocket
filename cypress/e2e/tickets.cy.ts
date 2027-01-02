import { createTicketFile, createTicket, createTrip, inDays, PDF } from '../support/data';
import { startFakeSupabase, TEST_USER } from '../support/fakeSupabase';
import type { FakeSupabase } from '../support/fakeSupabase';

const TRIP = createTrip('Japan', 5, 19);
const MUSEUM = 'ticket-art-museum';

function openTickets() {
  cy.login();
  cy.byTestId('trip-card').click();
  cy.byTestId('section-tickets').click();
  cy.see('Transport & tickets');
}

/** Chooses a file in the sheet that opens after a click on the button. */
function chooseFile(buttonId: string, file: Cypress.FileReference = PDF) {
  cy.byTestId(buttonId).click();
  cy.chooseFile('source-file', file);
}

const start = (tickets: object[], data: Partial<FakeSupabase> = {}) =>
  startFakeSupabase({ trips: [{ ...TRIP }], tickets, ...data });

/** One ticket with a number of uploaded files. */
const startWithFiles = (names: string[]) => {
  const files = names.map((name, index) => createTicketFile(MUSEUM, index + 1, { name }));
  return start([createTicket('Art museum', 7)], {
    ticket_files: files,
    files: files.map((file) => file.file_path),
  });
};

describe('Story_001: add a ticket and see it in the list', () => {
  it('explains what is missing and saves nothing', () => {
    const db = start([]);
    openTickets();
    cy.see('No tickets yet');
    cy.byTestId('add-button').click();
    cy.byTestId('save-button').click();
    cy.see('Give your ticket a name.');
    cy.see('Pick a date.');
    cy.fill('name-input', 'Shinkansen');
    cy.fill('date-input', inDays(20));
    cy.see('Pick a date in your trip');
    cy.byTestId('save-button').click();
    cy.then(() => expect(db.tickets).to.have.length(0));
  });

  it('saves a train with a route', () => {
    const db = start([]);
    openTickets();
    cy.byTestId('add-button').click();
    cy.fill('name-input', 'Shinkansen');
    cy.fill('date-input', inDays(7));
    cy.fill('time-input', '09:12');
    cy.fill('from-input', 'Tokyo');
    cy.byTestId('save-button').click();
    cy.see('Where are you going?');
    cy.then(() => expect(db.tickets).to.have.length(0));

    cy.fill('to-input', 'Kyoto');
    cy.byTestId('save-button').click();
    cy.byTestId('ticket-row').should('contain', 'Tokyo → Kyoto');
    cy.byTestId('ticket-row').should('contain', '09:12');
    cy.then(() => {
      expect(db.tickets[0].type).to.equal('transport');
      expect(db.tickets[0].trip_id).to.equal(TRIP.id);
    });
  });

  it('splits the list, sorts it and counts it on the trip', () => {
    start([
      createTicket('Late dinner', 7, { type: 'other', time: '20:00:00' }),
      createTicket('Art museum', 7, { time: '10:00:00' }),
      createTicket('Airport train', 5, { type: 'transport' }),
    ]);
    openTickets();
    cy.see('Transport');
    cy.see('Tickets & reservations');
    cy.get('[data-testid="ticket-row"]:visible').should('have.length', 3);
    // The last one of the list.
    cy.byTestId('ticket-row').should('contain', 'Late dinner');
    cy.goBack();
    cy.byTestId('section-transport').should('contain', '1 ride');
    cy.byTestId('section-tickets').should('contain', '2 tickets');
    cy.byTestId('section-transport').click();
    cy.see('Airport train');
  });

  it('does not show an empty group', () => {
    start([createTicket('Airport train', 5, { type: 'transport' })]);
    openTickets();
    cy.see('Airport train');
    cy.notSee('Tickets & reservations');
  });

  it('keeps what you typed when saving fails', () => {
    const db = start([]);
    openTickets();
    cy.byTestId('add-button').click();
    cy.byTestId('type-museum').click();
    cy.get('[data-testid="from-input"]:visible').should('not.exist');
    cy.fill('name-input', 'Art museum');
    cy.fill('date-input', inDays(7));
    chooseFile('file');
    cy.see(PDF.fileName);
    cy.then(() => {
      db.failing = ['ticket_files'];
    });
    cy.byTestId('save-button').click();
    cy.see('That didn’t work. Please try again.');
    cy.byTestId('name-input').should('have.value', 'Art museum');
    // Nothing is saved halfway, so trying again does not make a second ticket.
    cy.wrap(db).should(() => {
      expect(db.tickets).to.have.length(0);
      expect(db.files).to.have.length(0);
    });
  });
});

describe('Story_002: show a ticket with its file', () => {
  it('saves a file together with a new ticket', () => {
    const db = start([]);
    openTickets();
    cy.byTestId('add-button').click();
    cy.byTestId('type-event').click();
    cy.see('Photo or PDF of your ticket');
    cy.fill('name-input', 'Concert');
    cy.fill('date-input', inDays(7));
    chooseFile('file');
    cy.see(PDF.fileName);
    cy.byTestId('save-button').click();
    cy.byTestId('ticket-row').should('contain', '1 file').click();
    cy.byTestId('ticket-card').should('contain', 'Event');
    cy.byTestId('file-preview').should('contain', 'Open ticket');
    cy.then(() => {
      expect(db.files[0]).to.match(new RegExp(`^${TEST_USER.id}/.+\\.pdf$`));
      expect(db.ticket_files[0].file_path).to.equal(db.files[0]);
    });
  });

  it('shows the file and opens it large', () => {
    startWithFiles(['']);
    openTickets();
    cy.byTestId('ticket-row').click();
    cy.see('Show this at the entrance');
    // The reservation number and time are empty.
    cy.byTestId('ticket-card').should('contain', '–');
    cy.window().then((window) => cy.stub(window, 'open').as('open'));
    cy.byTestId('file-preview').click();
    cy.get('@open').should('have.been.calledOnce');
  });

  it('uploads the first file from the ticket, and refuses a wrong file', () => {
    const db = start([createTicket('Art museum', 7)]);
    openTickets();
    cy.byTestId('ticket-row').click();
    cy.see('Your ticket appears here');
    cy.byTestId('change-file-button').should('contain', 'Upload ticket file').click();
    cy.get('[data-testid="source-remove"]').should('not.exist');
    cy.chooseFile('source-file', { ...PDF, fileName: 'a.txt', mimeType: 'text/plain' });
    cy.see('Choose a PDF or a photo');
    chooseFile('change-file-button', {
      ...PDF,
      contents: Cypress.Buffer.alloc(10 * 1024 * 1024 + 1),
    });
    cy.see('This file is bigger than 10 MB.');
    cy.then(() => expect(db.files).to.have.length(0));

    chooseFile('change-file-button');
    cy.byTestId('file-preview').should('exist');
    cy.byTestId('change-file-button').should('contain', 'Change file');
    cy.then(() => expect(db.ticket_files).to.have.length(1));
  });
});

describe('Story_003: change or remove a file', () => {
  it('replaces the file and deletes the old file', () => {
    const db = startWithFiles(['Emma']);
    openTickets();
    cy.byTestId('ticket-row').click();
    cy.byTestId('change-file-button').click();
    cy.see('Upload from photos');
    cy.see('Take a photo');
    cy.see('Remove current file');
    cy.byTestId('sheet-backdrop').click({ force: true });
    cy.get('[data-testid="source-file"]').should('not.exist');

    chooseFile('change-file-button');
    cy.byTestId('file-preview').should('contain', 'Open ticket');
    cy.byTestId('file-tab').should('contain', 'Emma');
    cy.wrap(db).should(() => {
      expect(db.files).to.have.length(1);
      expect(db.files[0]).to.contain('.pdf');
      expect(db.ticket_files).to.have.length(1);
    });
  });

  it('keeps the old file when changing fails', () => {
    const db = startWithFiles(['']);
    openTickets();
    cy.byTestId('ticket-row').click();
    cy.then(() => {
      db.failing = ['ticket_files'];
    });
    chooseFile('change-file-button');
    cy.see('That didn’t work. Please try again.');
    cy.byTestId('file-preview').should('contain', 'Show this at the entrance');
    cy.wrap(db).should(() => expect(db.files).to.deep.equal(['user-1/file-1.png']));
  });

  it('removes the file only after confirmation', () => {
    const db = startWithFiles(['']);
    openTickets();
    cy.byTestId('ticket-row').click();
    cy.byTestId('change-file-button').click();
    cy.byTestId('source-remove').click();
    cy.byTestId('cancel-button').click();
    cy.get('[data-testid="confirm-button"]').should('not.exist');
    cy.then(() => expect(db.files).to.have.length(1));

    cy.byTestId('change-file-button').click();
    cy.byTestId('source-remove').click();
    cy.byTestId('confirm-button').click();
    cy.see('Your ticket appears here');
    cy.wrap(db).should(() => {
      expect(db.files).to.have.length(0);
      expect(db.tickets).to.have.length(1);
    });
  });
});

describe('Story_004: edit and delete a ticket', () => {
  it('moves a ticket to the other group and forgets the route', () => {
    const db = start([
      createTicket('Boat trip', 7, {
        type: 'transport',
        time: '09:12:00',
        from_place: 'Tokyo',
        to_place: 'Kyoto',
        reservation_number: 'BT-1',
      }),
    ]);
    openTickets();
    cy.byTestId('ticket-row').click();
    cy.byTestId('edit-details-button').click();
    cy.byTestId('name-input').should('have.value', 'Boat trip');
    cy.byTestId('from-input').should('have.value', 'Tokyo');
    cy.byTestId('time-input').should('have.value', '09:12');
    cy.byTestId('reservation-input').should('have.value', 'BT-1');
    cy.byTestId('type-event').click();
    cy.byTestId('time-input').clear();
    cy.byTestId('save-button').click();
    cy.byTestId('ticket-card').should('contain', 'Event');
    cy.goBack();
    cy.see('Tickets & reservations');
    cy.byTestId('ticket-row').should('not.contain', 'Tokyo');
    cy.then(() => {
      expect(db.tickets[0].from_place).to.equal('');
      expect(db.tickets[0].to_place).to.equal('');
      expect(db.tickets[0].time).to.equal(null);
    });
  });

  it('deletes a ticket with its files only after confirmation', () => {
    const db = startWithFiles(['Emma', 'Noah']);
    openTickets();
    cy.byTestId('ticket-row').should('contain', '2 files').click();
    cy.byTestId('edit-button').click();
    cy.byTestId('delete-button').click();
    cy.byTestId('cancel-button').click();
    cy.get('[data-testid="confirm-button"]').should('not.exist');
    cy.then(() => {
      expect(db.tickets).to.have.length(1);
      db.failing = ['tickets'];
    });

    cy.byTestId('delete-button').click();
    cy.byTestId('confirm-button').click();
    cy.see('That didn’t work. Please try again.');
    cy.then(() => {
      expect(db.tickets).to.have.length(1);
      db.failing = [];
    });

    cy.byTestId('delete-button').click();
    cy.byTestId('confirm-button').click();
    cy.see('No tickets yet');
    cy.wrap(db).should(() => expect(db.files).to.have.length(0));
    cy.goBack();
    cy.byTestId('section-tickets').should('contain', 'No tickets yet');
  });

  it('deletes the files together with the trip', () => {
    const db = startWithFiles(['Emma', 'Noah']);
    cy.login();
    cy.byTestId('trip-card').click();
    cy.byTestId('edit-trip-button').click();
    cy.byTestId('delete-trip-button').click();
    cy.byTestId('confirm-button').click();
    cy.see('No trips yet');
    cy.wrap(db).should(() => expect(db.files).to.have.length(0));
  });
});

describe('Story_005: keep several files with one ticket', () => {
  it('adds a file, with or without a name', () => {
    const db = startWithFiles(['']);
    openTickets();
    cy.byTestId('ticket-row').click();
    cy.byTestId('file-tab').should('contain', 'Ticket 1');
    cy.byTestId('add-file-button').click();
    cy.byTestId('save-button').click();
    cy.see('Add a file first.');
    chooseFile('file');
    cy.see(PDF.fileName);
    cy.byTestId('save-button').click();
    // The new file is selected.
    cy.byTestId('file-tab').should('contain', 'Ticket 2');
    cy.byTestId('file-preview').should('contain', 'Open ticket');

    cy.byTestId('file-tab').click();
    cy.fill('name-input', 'Mila');
    cy.byTestId('save-button').click();
    cy.byTestId('file-tab').should('contain', 'Mila');
    cy.get('[data-testid="file-tab"]:visible').should('have.length', 2);

    // Two files with the same name look the same in the row.
    cy.byTestId('add-file-button').click();
    cy.fill('name-input', 'mila');
    chooseFile('file');
    cy.see(PDF.fileName);
    cy.byTestId('save-button').click();
    cy.see('is already here. Add a last name.');
    cy.goBack();
    cy.then(() => {
      expect(db.ticket_files[1].name).to.equal('Mila');
      expect(db.files).to.have.length(2);
    });
  });

  it('switches between files, and only changes the selected one', () => {
    const db = startWithFiles(['Emma', 'Noah']);
    openTickets();
    cy.byTestId('ticket-row').click();
    // The last tab is Noah.
    cy.byTestId('file-tab').click();
    chooseFile('change-file-button');
    cy.byTestId('file-preview').should('contain', 'Open ticket');
    cy.wrap(db).should(() => {
      expect(db.ticket_files[0].file_path).to.equal('user-1/file-1.png');
      expect(db.ticket_files[1].file_path).to.contain('.pdf');
      expect(db.files).to.have.length(2);
    });

    cy.byTestId('file-tab').click();
    cy.byTestId('name-input').should('have.value', 'Noah');
    cy.byTestId('delete-button').click();
    cy.byTestId('confirm-button').click();
    cy.byTestId('file-tab').should('contain', 'Emma');
    cy.byTestId('file-preview').should('contain', 'Show this at the entrance');
    cy.wrap(db).should(() => expect(db.files).to.deep.equal(['user-1/file-1.png']));
  });
});
