import { createTripWithFlight, PDF } from '../support/data';
import { startFakeSupabase, TEST_USER } from '../support/fakeSupabase';

function openBoardingPass() {
  cy.login();
  cy.byTestId('trip-card').click();
  cy.byTestId('section-flights').click();
  cy.byTestId('flight-row').click();
  cy.see('Boarding pass');
}

describe('Boarding passes', () => {
  it('uploads, opens and replaces a boarding pass', () => {
    const db = startFakeSupabase(createTripWithFlight());
    openBoardingPass();
    cy.see('12A');
    cy.see('Your boarding pass appears here');

    cy.chooseFile('upload-button', PDF);
    cy.byTestId('file-preview').should('exist');
    cy.then(() => {
      expect(db.files).to.have.length(1);
      // Every user has their own folder.
      expect(db.files[0]).to.match(new RegExp(`^${TEST_USER.id}/.+\\.pdf$`));
    });

    cy.window().then((window) => cy.stub(window, 'open').as('open'));
    cy.byTestId('file-preview').click();
    cy.get('@open').should('have.been.calledOnce');

    let firstFile = '';
    cy.then(() => {
      [firstFile] = db.files;
    });
    cy.chooseFile('upload-button', PDF);
    cy.byTestId('upload-button').should('contain', 'Replace boarding pass');
    cy.wrap(db).should(() => {
      expect(db.files).to.have.length(1);
      expect(db.files[0]).not.to.equal(firstFile);
    });

    cy.goBack();
    cy.byTestId('flight-row').should('contain', 'Pass 1/2');
  });

  it('refuses a file that is not a PDF or image', () => {
    const db = startFakeSupabase(createTripWithFlight());
    openBoardingPass();
    cy.chooseFile('upload-button', {
      contents: Cypress.Buffer.from('text'),
      fileName: 'notes.txt',
      mimeType: 'text/plain',
    });
    cy.see('Choose a PDF or a photo');
    cy.then(() => expect(db.files).to.have.length(0));
  });

  it('shows the next flight after a stop', () => {
    startFakeSupabase(createTripWithFlight());
    openBoardingPass();
    cy.byTestId('next-flight-button').click();
    cy.see('30C');
    cy.see('20:15');
    cy.get('[data-testid="next-flight-button"]:visible').should('not.exist');

    // Back to the flight before it, and then to the list.
    cy.see('Previous flight');
    cy.goBack();
    cy.byTestId('next-flight-button').should('exist');
    cy.goBack();
    cy.byTestId('add-button').should('exist');
  });

  it('adds a traveler with a seat and boarding pass for each flight', () => {
    const db = startFakeSupabase(createTripWithFlight());
    openBoardingPass();
    cy.byTestId('add-traveler-button').click();
    cy.see('Brussels → Doha');
    cy.see('Doha → New Delhi');

    cy.byTestId('save-button').click();
    cy.see('Who is traveling?');
    cy.fill('name-input', TEST_USER.name);
    cy.see('is already here. Add a last name.');

    cy.fill('name-input', 'Emma');
    cy.fill('seat-0-input', '14B');
    cy.fill('seat-1-input', '20C');
    cy.chooseFile('file-0', PDF);
    cy.see(PDF.fileName);
    cy.byTestId('save-button').click();

    cy.get('[data-testid="traveler-tab"]:visible').should('have.length', 2);
    cy.see('14B');
    cy.byTestId('file-preview').should('exist');
    cy.get('[aria-label="Show Test Traveler"]:visible').click();
    cy.see('12A');
    cy.then(() => expect(db.boarding_passes).to.have.length(4));
  });

  it('renames and removes a traveler', () => {
    const data = createTripWithFlight();
    const emma = data.boarding_passes.map((pass) => ({
      ...pass,
      id: `emma-${pass.id}`,
      traveler_name: 'Emma',
      created_at: '2026-01-02T00:00:00',
    }));
    const db = startFakeSupabase({
      ...data,
      boarding_passes: [...data.boarding_passes, ...emma],
    });
    openBoardingPass();
    cy.get('[aria-label="Show Emma"]:visible').click();
    cy.get('[aria-label="Edit Emma"]:visible').click();
    cy.fill('name-input', 'Emily');
    cy.byTestId('save-button').click();

    cy.get('[aria-label="Edit Emily"]:visible').click();
    cy.byTestId('delete-button').click();
    cy.byTestId('confirm-button').click();
    cy.get('[data-testid="traveler-tab"]:visible').should('have.length', 1);
    cy.then(() => expect(db.boarding_passes).to.have.length(2));

    // The last traveler cannot be removed.
    cy.byTestId('traveler-tab').click();
    cy.byTestId('name-input').should('have.value', TEST_USER.name);
    cy.get('[data-testid="delete-button"]:visible').should('not.exist');
  });
});
