import { createDocument, createTrip } from '../support/data';
import { startFakeSupabase, TEST_USER } from '../support/fakeSupabase';

function openProfile() {
  cy.login();
  cy.visit('/profile');
  cy.see(TEST_USER.email);
}

describe('Story_001: change my name and password', () => {
  it('changes the name everywhere', () => {
    const db = startFakeSupabase();
    openProfile();
    cy.byTestId('account-details').click();
    cy.byTestId('name-input').should('have.value', TEST_USER.name);
    cy.byTestId('name-input').clear();
    cy.byTestId('save-button').click();
    cy.see('What’s your name?');
    cy.fill('name-input', ' Emma ');
    cy.byTestId('save-button').click();
    cy.byTestId('saved-notice').should('exist');
    cy.then(() => expect(db.users[0].name).to.equal('Emma'));
    cy.goBack();
    cy.see('Emma');
    cy.visit('/home');
    cy.see('Hello, Emma');
  });

  it('keeps what you typed when saving fails', () => {
    const db = startFakeSupabase();
    openProfile();
    cy.byTestId('account-details').click();
    cy.fill('name-input', 'Emma');
    cy.then(() => {
      db.failing = ['auth'];
    });
    cy.byTestId('save-button').click();
    cy.byTestId('form-error').should('exist');
    cy.byTestId('name-input').should('have.value', 'Emma');
    cy.get('[data-testid="saved-notice"]:visible').should('not.exist');
    cy.then(() => expect(db.users[0].name).to.equal(TEST_USER.name));
  });

  it('changes the password, which works the next time', () => {
    const db = startFakeSupabase();
    openProfile();
    cy.byTestId('privacy').click();
    cy.byTestId('change-password').click();
    cy.fill('password-input', 'short');
    cy.byTestId('save-button').click();
    cy.see('Fill in your current password.');
    cy.fill('current-password-input', 'WrongPassword1');
    cy.byTestId('save-button').click();
    cy.see('Password needs at least');
    cy.see('These passwords aren’t the same.');
    cy.fill('password-input', 'NewPassword1');
    cy.fill('password-confirm-input', 'NewPassword1');
    cy.byTestId('save-button').click();
    cy.see('That isn’t your current password.');
    cy.then(() => expect(db.users[0].password).to.equal(TEST_USER.password));
    cy.fill('current-password-input', TEST_USER.password);
    cy.byTestId('save-button').click();
    cy.byTestId('saved-notice').should('exist');
    cy.byTestId('password-input').should('have.value', '');
    cy.then(() => expect(db.users[0].password).to.equal('NewPassword1'));

    cy.goBack();
    cy.goBack();
    cy.byTestId('sign-out').click();
    cy.fill('email-input', TEST_USER.email);
    cy.fill('password-input', TEST_USER.password);
    cy.byTestId('login-button').click();
    cy.see('That email and password don’t match.');
    cy.fill('password-input', 'NewPassword1');
    cy.byTestId('login-button').click();
    cy.see('Your trips');
  });
});

describe('Story_002: delete my account', () => {
  const start = () =>
    startFakeSupabase({
      trips: [createTrip('Japan', 5, 19)],
      documents: [createDocument('Visa', 1)],
      files: ['user-1/document-1.pdf', 'user-1/old.png', 'user-2/other.pdf'],
    });

  it('deletes everything of this user only, and signs out', () => {
    const db = start();
    openProfile();
    cy.byTestId('privacy').click();
    cy.byTestId('delete-button').click();
    cy.see('Delete your account?');
    cy.byTestId('cancel-button').click();
    cy.get('[data-testid="confirm-button"]').should('not.exist');
    cy.then(() => expect(db.users).to.have.length(1));

    cy.byTestId('delete-button').click();
    cy.byTestId('confirm-button').click();
    cy.url().should('include', '/login');
    cy.wrap(db).should(() => {
      expect(db.users).to.have.length(0);
      expect(db.trips).to.have.length(0);
      expect(db.files).to.deep.equal(['user-2/other.pdf']);
    });

    cy.fill('email-input', TEST_USER.email);
    cy.fill('password-input', TEST_USER.password);
    cy.byTestId('login-button').click();
    cy.see('That email and password don’t match.');
  });

  it('loses nothing when it fails', () => {
    const db = start();
    openProfile();
    cy.byTestId('privacy').click();
    cy.then(() => {
      db.failing = ['rpc/delete_account'];
    });
    cy.byTestId('delete-button').click();
    cy.byTestId('confirm-button').click();
    cy.see('That didn’t work. Please try again.');
    cy.then(() => {
      expect(db.users).to.have.length(1);
      expect(db.files).to.have.length(3);
    });
    cy.visit('/home');
    cy.see('Japan');
  });
});

describe('Story_003: find help', () => {
  it('shows an answer after a tap', () => {
    startFakeSupabase();
    openProfile();
    cy.byTestId('help').click();
    cy.see('Does TripPocket work without internet?');
    cy.notSee('ready for the road');
    cy.get('[aria-label="Does TripPocket work without internet?"]:visible').click();
    cy.see('ready for the road');
    cy.get('[aria-label="Does TripPocket work without internet?"]:visible').click();
    cy.notSee('ready for the road');
  });

  it('opens an email to the right address', () => {
    startFakeSupabase();
    openProfile();
    cy.byTestId('help').click();
    cy.see('Send us an email');
    cy.window().then((window) => cy.stub(window, 'open').as('open'));
    cy.byTestId('email-button').click();
    cy.get('@open').should('have.been.calledWithMatch', 'mailto:r1051056@ucll.be');
  });
});
