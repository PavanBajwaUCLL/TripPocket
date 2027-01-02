import { RECOVERY_CODE, startFakeSupabase, TEST_USER } from '../support/fakeSupabase';

describe('Forgot password', () => {
  beforeEach(() => {
    startFakeSupabase();
    cy.visit('/login');
    cy.byTestId('forgot-password-link').click();
    cy.fill('email-input', TEST_USER.email);
    cy.byTestId('reset-button').click();
    cy.see('Check your email');
    cy.url().should('include', '/verify-code');
  });

  it('refuses a wrong code', () => {
    cy.byTestId('code-input').type('000000');
    cy.byTestId('verify-button').click();
    cy.see('This code is wrong or has expired.');
  });

  it('sets a new password with the code', () => {
    cy.byTestId('code-input').type(RECOVERY_CODE);
    cy.byTestId('verify-button').click();
    cy.url().should('include', '/reset-password');

    cy.fill('password-input', 'NewPassword1');
    cy.fill('password-confirm-input', 'Different1');
    cy.byTestId('save-password-button').click();
    cy.see('These passwords aren’t the same.');

    cy.fill('password-confirm-input', 'NewPassword1');
    cy.byTestId('save-password-button').click();
    cy.see('Your trips');

    cy.visit('/profile');
    cy.byTestId('sign-out').click();
    cy.url().should('include', '/login');
    cy.fill('email-input', TEST_USER.email);
    cy.fill('password-input', 'NewPassword1');
    cy.byTestId('login-button').click();
    cy.see('Your trips');
  });
});
