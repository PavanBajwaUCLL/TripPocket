import { startFakeSupabase, TEST_USER } from '../support/fakeSupabase';

describe('Login screen', () => {
  beforeEach(() => {
    startFakeSupabase();
    cy.visit('/login', {
      // Otherwise a visitor who is signed out sees the onboarding first.
      onBeforeLoad: (window) => {
        window.localStorage.setItem('trippocket.onboarding-completed', 'true');
      },
    });
  });

  it('renders the login form', () => {
    cy.get('[data-testid="email-input"]').should('exist');
    cy.get('[data-testid="password-input"]').should('exist');
    cy.get('[data-testid="login-button"]').should('exist');
  });

  it('explains what is missing', () => {
    cy.byTestId('login-button').click();
    cy.see('Check your email address.');
    cy.see('Fill in your password.');
  });

  it('refuses a wrong password', () => {
    cy.fill('email-input', TEST_USER.email);
    cy.fill('password-input', 'Wrong1234');
    cy.byTestId('login-button').click();
    cy.see('That email and password don’t match.');
    cy.url().should('include', '/login');
  });

  it('logs in with valid credentials and navigates to home', () => {
    cy.get('[data-testid="email-input"]').type(TEST_USER.email);
    cy.get('[data-testid="password-input"]').type(TEST_USER.password);
    cy.get('[data-testid="login-button"]').click();

    cy.url().should('include', '/home');
    cy.see(`Hello, ${TEST_USER.name}`);
  });

  it('stays signed in after a reload', () => {
    cy.login();
    cy.reload();
    cy.see(`Hello, ${TEST_USER.name}`);
  });

  it('protects Home when the user is signed out', () => {
    cy.visit('/home');
    cy.url().should('include', '/login');

    cy.login();
    cy.visit('/profile');
    cy.see(TEST_USER.email);
    cy.byTestId('sign-out').click();
    cy.url().should('include', '/login');
    cy.visit('/home');
    cy.url().should('include', '/login');
  });
});
