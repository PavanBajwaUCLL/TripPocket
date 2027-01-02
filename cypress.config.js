const { defineConfig } = require('cypress');

module.exports = defineConfig({
  e2e: {
    baseUrl: 'http://localhost:8081',
    // As wide as a phone. High enough to show every form without scrolling,
    // because Cypress sees elements outside the screen as invisible.
    viewportWidth: 390,
    viewportHeight: 2000,
    setupNodeEvents(on, config) {},
  },
});
