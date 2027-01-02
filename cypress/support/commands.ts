import { TEST_USER } from './fakeSupabase';

// Previous screens stay in the page, so only the visible elements count.
const byTestId = (id: string) => `[data-testid="${id}"]:visible:last`;
const byText = (text: string) => `[dir="auto"]:visible:contains("${text}")`;

// A query, so Cypress looks for the element again until the next step succeeds.
Cypress.Commands.addQuery('byTestId', (id) => {
  const getElement = cy.now('get', byTestId(id)) as () => JQuery<HTMLElement>;
  return () => getElement();
});

Cypress.Commands.add('see', (text) => {
  cy.get(byText(text)).should('exist');
});

Cypress.Commands.add('notSee', (text) => {
  cy.get(byText(text)).should('not.exist');
});

Cypress.Commands.add('fill', (id, text) => {
  cy.byTestId(id).clear();
  cy.byTestId(id).type(text);
});

Cypress.Commands.add('goBack', () => {
  cy.get('[aria-label="Go back"]:visible').last().click();
});

Cypress.Commands.add('chooseFile', (id, file) => {
  cy.byTestId(id).click();
  cy.get('input[type="file"]').selectFile(file, { force: true });
});

Cypress.Commands.add('login', () => {
  cy.visit('/login');
  cy.fill('email-input', TEST_USER.email);
  cy.fill('password-input', TEST_USER.password);
  cy.byTestId('login-button').click();
  cy.see('Your trips');
});

declare global {
  namespace Cypress {
    interface Chainable {
      /** The visible element with this test id. */
      byTestId(id: string): Chainable<JQuery<HTMLElement>>;
      see(text: string): void;
      notSee(text: string): void;
      /** Replaces the text of a field. */
      fill(id: string, text: string): void;
      goBack(): void;
      /** Clicks the button and chooses a file. */
      chooseFile(id: string, file: FileReference): void;
      /** Signs in with the test user and waits for Home. */
      login(): void;
    }
  }
}

export {};
