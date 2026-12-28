import { createChecklistItem, createTrip } from '../support/data';
import { startFakeSupabase } from '../support/fakeSupabase';

function openChecklist() {
  cy.login();
  cy.byTestId('trip-card').click();
  cy.byTestId('section-checklist').click();
  cy.see('Before you leave');
}

const start = (items: object[]) =>
  startFakeSupabase({ trips: [createTrip('Japan', 5, 19)], checklist_items: items });

const startWithItems = () =>
  start([
    createChecklistItem('Passport', 1, true),
    createChecklistItem('Wallet', 2),
    createChecklistItem('Phone', 3),
  ]);

const seeNumberOfItems = (count: number) =>
  cy.get('[data-testid="checklist-item"]:visible').should('have.length', count);

describe('Story_001: add items and see what is left', () => {
  it('adds one item after another', () => {
    const db = start([]);
    openChecklist();
    cy.see('Nothing on your list yet');
    cy.get('[data-testid="edit-button"]:visible').should('not.exist');
    cy.byTestId('add-item-button').click();
    cy.see('Nothing on your list yet');

    cy.fill('item-input', ' Passport ');
    cy.byTestId('add-item-button').click();
    cy.see('0 of 1 done');
    cy.byTestId('item-input').should('have.value', '');
    cy.byTestId('item-input').type('Sunscreen{enter}');
    // The new item is the last one.
    cy.byTestId('checklist-item').should('contain', 'Sunscreen');
    seeNumberOfItems(2);
    cy.then(() => {
      expect(db.checklist_items[0].name).to.equal('Passport');
      expect(db.checklist_items[0].trip_id).to.equal('trip-japan');
    });
    cy.goBack();
    cy.byTestId('section-checklist').should('contain', '2 items');
  });

  it('does not add the same item twice', () => {
    const db = startWithItems();
    openChecklist();
    cy.fill('item-input', 'phone');
    cy.byTestId('add-item-button').click();
    cy.see('This is on your list already.');
    cy.byTestId('item-input').should('have.value', 'phone');
    cy.then(() => expect(db.checklist_items).to.have.length(3));
  });

  it('starts with the suggestions', () => {
    const db = start([]);
    openChecklist();
    cy.byTestId('suggestions-button').click();
    cy.see('0 of 6 done');
    cy.byTestId('checklist-item').should('contain', 'Travel insurance');
    cy.get('[data-testid="suggestions-button"]:visible').should('not.exist');
    cy.then(() => expect(db.checklist_items).to.have.length(6));
  });

  it('keeps what you typed when adding fails', () => {
    const db = startWithItems();
    openChecklist();
    cy.fill('item-input', 'Sunscreen');
    cy.then(() => {
      db.failing = ['checklist_items'];
    });
    cy.byTestId('add-item-button').click();
    cy.see('That didn’t work. Please try again.');
    cy.byTestId('item-input').should('have.value', 'Sunscreen');
    seeNumberOfItems(3);
  });
});

describe('Story_002: tick off an item', () => {
  it('ticks off, undoes it and remembers it', () => {
    const db = startWithItems();
    openChecklist();
    cy.see('1 of 3 done');
    cy.byTestId('checklist-item').should('contain', 'Phone').click();
    cy.see('2 of 3 done');
    cy.wrap(db).should(() => expect(db.checklist_items[2].is_done).to.equal(true));

    cy.goBack();
    cy.byTestId('section-checklist').click();
    cy.see('2 of 3 done');
    // Still the last one.
    cy.byTestId('checklist-item').should('contain', 'Phone').click();
    cy.see('1 of 3 done');
    cy.wrap(db).should(() => expect(db.checklist_items[2].is_done).to.equal(false));
  });

  it('undoes the tick when saving fails', () => {
    const db = startWithItems();
    openChecklist();
    cy.see('1 of 3 done');
    cy.then(() => {
      db.failing = ['checklist_items'];
    });
    cy.byTestId('checklist-item').click();
    cy.see('That didn’t work. Please try again.');
    cy.see('1 of 3 done');
  });
});

describe('Story_003: rename and delete items', () => {
  it('deletes one item with a swipe, and brings it back when that fails', () => {
    const db = start([
      createChecklistItem('Passport', 1),
      createChecklistItem('Phone', 2),
    ]);
    openChecklist();
    // The button is outside the row until you swipe.
    cy.get('[data-testid="swipe-delete-button"]').last().click({ force: true });
    seeNumberOfItems(1);
    cy.wrap(db).should(() => expect(db.checklist_items).to.have.length(1));

    cy.then(() => {
      db.failing = ['checklist_items'];
    });
    cy.get('[data-testid="swipe-delete-button"]').last().click({ force: true });
    cy.byTestId('toast').should('contain', 'That didn’t work.');
    cy.byTestId('checklist-item').should('contain', 'Passport');
  });

  it('saves new names and deleted items together', () => {
    const db = startWithItems();
    openChecklist();
    cy.byTestId('edit-button').click();
    // The last item is Phone.
    cy.byTestId('delete-item-button').click();
    // Now the last item is Wallet.
    cy.fill('item-name-input', 'Credit card');
    cy.then(() => expect(db.checklist_items).to.have.length(3));
    cy.byTestId('save-button').click();
    cy.byTestId('checklist-item').should('contain', 'Credit card');
    cy.see('1 of 2 done');
    cy.then(() => {
      const names = db.checklist_items.map((item) => item.name);
      expect(names).to.deep.equal(['Passport', 'Credit card']);
      expect(db.checklist_items[0].is_done).to.equal(true);
    });
  });

  it('changes nothing after cancel', () => {
    const db = startWithItems();
    openChecklist();
    cy.byTestId('edit-button').click();
    cy.byTestId('delete-item-button').click();
    cy.fill('item-name-input', 'Credit card');
    cy.byTestId('cancel-edit-button').click();
    seeNumberOfItems(3);
    cy.notSee('Credit card');
    // Editing starts with the saved items again.
    cy.byTestId('edit-button').click();
    cy.byTestId('item-name-input').should('have.value', 'Phone');
    cy.then(() => expect(db.checklist_items).to.have.length(3));
  });

  it('refuses an empty or double name, and keeps the changes when saving fails', () => {
    const db = startWithItems();
    openChecklist();
    cy.byTestId('edit-button').click();
    cy.byTestId('item-name-input').clear();
    cy.byTestId('save-button').click();
    cy.see('Give this item a name.');
    cy.byTestId('item-name-input').type('wallet');
    cy.see('This is on your list already.');
    cy.fill('item-name-input', 'Tablet');
    cy.then(() => {
      expect(db.checklist_items[2].name).to.equal('Phone');
      db.failing = ['checklist_items'];
    });
    cy.byTestId('save-button').click();
    cy.see('That didn’t work. Please try again.');
    cy.byTestId('item-name-input').should('have.value', 'Tablet');
  });

  it('deletes every item', () => {
    const db = start([createChecklistItem('Passport', 1)]);
    openChecklist();
    cy.byTestId('edit-button').click();
    cy.byTestId('delete-item-button').click();
    cy.see('All items will be deleted when you save.');
    cy.byTestId('save-button').click();
    cy.see('Nothing on your list yet');
    cy.then(() => expect(db.checklist_items).to.have.length(0));
  });
});
