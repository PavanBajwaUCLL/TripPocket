describe('First start', () => {
  it('shows the onboarding once, then the login screen', () => {
    cy.visit('/');
    cy.url().should('include', '/onboarding/one');
    cy.byTestId('onboarding-continue').click();
    cy.url().should('include', '/onboarding/two');
    cy.byTestId('onboarding-continue').click();
    cy.url().should('include', '/onboarding/three');
    cy.byTestId('onboarding-continue').click();
    cy.url().should('include', '/login');

    cy.visit('/');
    cy.url().should('include', '/login');
  });
});
