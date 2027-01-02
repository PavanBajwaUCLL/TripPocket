import { startFakeSupabase, TEST_USER } from '../support/fakeSupabase';

describe('Sign up', () => {
  beforeEach(() => {
    startFakeSupabase();
    cy.visit('/sign-up');
  });

  it('checks the fields and the password rules', () => {
    cy.byTestId('sign-up-button').click();
    cy.see('What’s your name?');
    cy.see('Check your email address.');

    cy.fill('password-input', 'short');
    cy.see('Password needs at least 8 characters, an uppercase letter and a number.');
  });

  it('creates an account and opens Home', () => {
    cy.fill('name-input', 'New Traveler');
    cy.fill('email-input', 'new@example.com');
    cy.fill('password-input', 'Password123');
    cy.byTestId('sign-up-button').click();
    cy.see('Hello, New Traveler');
    cy.see('No trips yet');
  });

  it('refuses an email address that is already in use', () => {
    cy.fill('name-input', 'New Traveler');
    cy.fill('email-input', TEST_USER.email);
    cy.fill('password-input', 'Password123');
    cy.byTestId('sign-up-button').click();
    cy.see('You already have an account with this email.');
  });
});
