import { createNote, createTrip } from '../support/data';
import { startFakeSupabase } from '../support/fakeSupabase';

function openNotes() {
  cy.login();
  cy.byTestId('trip-card').click();
  cy.byTestId('section-notes').click();
  cy.see('Notes');
}

const start = (notes: object[]) =>
  startFakeSupabase({ trips: [createTrip('Japan', 5, 19)], notes });

const startWithNotes = () =>
  start([
    createNote('Hotel address', 1, 'Tokyo Central Hotel\nTokyo, Japan'),
    createNote('Door code', 2, '4821'),
  ]);

describe('Story_001: add a note and see it in the list', () => {
  it('needs a title', () => {
    const db = start([]);
    openNotes();
    cy.see('No notes yet');
    cy.byTestId('add-button').click();
    cy.fill('content-input', 'Some text');
    cy.byTestId('save-button').click();
    cy.see('Give your note a title.');
    cy.then(() => expect(db.notes).to.have.length(0));
  });

  it('shows the whole note with the same lines, below the others', () => {
    const db = start([createNote('Hotel address', 1)]);
    openNotes();
    cy.see('Little things worth remembering');
    cy.byTestId('add-button').click();
    cy.fill('title-input', 'Other notes');
    cy.fill('content-input', 'Book a restaurant{enter}Bring an adapter');
    cy.byTestId('save-button').click();
    cy.byTestId('note-card').should('contain', 'Other notes');
    cy.byTestId('note-card').should('contain', 'Bring an adapter');
    cy.then(() => {
      expect(db.notes[1].content).to.equal('Book a restaurant\nBring an adapter');
      expect(db.notes[1].trip_id).to.equal('trip-japan');
    });
    cy.goBack();
    cy.byTestId('section-notes').should('contain', '2 notes');
  });

  it('keeps what you typed when saving fails', () => {
    const db = start([]);
    openNotes();
    cy.byTestId('add-button').click();
    cy.fill('title-input', 'Door code');
    cy.fill('content-input', '4821');
    cy.then(() => {
      db.failing = ['notes'];
    });
    cy.byTestId('save-button').click();
    cy.see('That didn’t work. Please try again.');
    cy.byTestId('title-input').should('have.value', 'Door code');
    cy.byTestId('content-input').should('have.value', '4821');
  });
});

describe('Story_002: edit and delete a note', () => {
  it('changes a note, which stays in its place', () => {
    const db = startWithNotes();
    openNotes();
    cy.get('[aria-label="Edit Hotel address"]:visible').click();
    cy.byTestId('title-input').should('have.value', 'Hotel address');
    cy.byTestId('content-input').should(
      'have.value',
      'Tokyo Central Hotel\nTokyo, Japan',
    );
    cy.fill('title-input', 'Address');
    cy.byTestId('content-input').clear();
    cy.byTestId('save-button').click();
    cy.see('Address');
    // The other note is still the last one.
    cy.byTestId('note-card').should('contain', 'Door code');
    cy.notSee('Tokyo, Japan');
    cy.then(() => {
      expect(db.notes[0].title).to.equal('Address');
      expect(db.notes[0].content).to.equal('');
    });
  });

  it('deletes a note only after confirmation', () => {
    const db = startWithNotes();
    openNotes();
    cy.byTestId('edit-note-button').click();
    cy.byTestId('delete-button').click();
    cy.byTestId('cancel-button').click();
    cy.get('[data-testid="confirm-button"]').should('not.exist');
    cy.then(() => {
      expect(db.notes).to.have.length(2);
      db.failing = ['notes'];
    });

    cy.byTestId('delete-button').click();
    cy.byTestId('confirm-button').click();
    cy.see('That didn’t work. Please try again.');
    cy.then(() => {
      expect(db.notes).to.have.length(2);
      db.failing = [];
    });

    cy.byTestId('delete-button').click();
    cy.byTestId('confirm-button').click();
    cy.byTestId('note-card').should('contain', 'Hotel address');
    cy.notSee('Door code');
    cy.goBack();
    cy.byTestId('section-notes').should('contain', '1 note');
  });
});

describe('Story_003: do not lose what I typed', () => {
  it('asks before you leave a changed note', () => {
    const db = startWithNotes();
    openNotes();
    cy.byTestId('edit-note-button').click();
    cy.fill('content-input', '1234');
    cy.goBack();
    cy.see('Leave without saving?');
    cy.byTestId('cancel-button').click();
    cy.get('[data-testid="confirm-button"]').should('not.exist');
    cy.byTestId('content-input').should('have.value', '1234');

    cy.goBack();
    cy.byTestId('confirm-button').click();
    cy.byTestId('note-card').should('contain', '4821');
    cy.get('[data-testid="save-button"]:visible').should('not.exist');
    cy.then(() => expect(db.notes[1].content).to.equal('4821'));
  });

  it('also asks for a new note', () => {
    start([]);
    openNotes();
    cy.byTestId('add-button').click();
    cy.fill('title-input', 'Door code');
    cy.goBack();
    cy.see('Leave without saving?');
    cy.byTestId('confirm-button').click();
    cy.see('No notes yet');
  });

  it('does not ask when there is nothing to lose', () => {
    startWithNotes();
    openNotes();
    cy.byTestId('edit-note-button').click();
    cy.byTestId('title-input').should('have.value', 'Door code');
    cy.goBack();
    cy.byTestId('note-card').should('contain', 'Door code');
    cy.notSee('Leave without saving?');

    // Not after deleting a note that was changed either.
    cy.byTestId('edit-note-button').click();
    cy.fill('content-input', '1234');
    cy.byTestId('delete-button').click();
    cy.byTestId('confirm-button').click();
    cy.byTestId('note-card').should('contain', 'Hotel address');
    cy.notSee('Leave without saving?');
  });
});
