# Test results: timeline

Tested on 28 December 2026.

## Summary

| Test | Command | Result |
| --- | --- | --- |
| Types | `npx tsc --noEmit` | No new errors, only the known ones in the stories of the boilerplate |
| Unit tests | `npm test` | 118 passed, 0 failed. 11 are new |
| End-to-end tests | See below | 111 passed, 0 failed. 15 are new |
| Database rules | The migration, in a local Postgres database | Passed |
| Builds | `npx expo export` for web, iOS and Android | Passed |

The end-to-end tests ran in Chrome with a replacement for Cypress, because Cypress could not be installed where they were run. **They still have to run once in Cypress itself**, with `npm run cypress:run`.

To check that the tests can fail, five mistakes were made in the code on purpose. All five were found, and the code was restored.

## Acceptance criteria

| Story | Criteria | Result | Evidence |
| --- | --- | --- | --- |
| Story_001 | 1 to 5, 7 and 8 | Passed | `timeline.cy.ts`, `timeline.test.ts` |
| Story_001 | 6, opening a booking and going back | Passed for the back button of the app. The swipe of iOS and the back button of Android were not tested | `timeline.cy.ts` |
| Story_002 | 1 to 5 | Passed. Scrolling through the days was not tested on a phone | `timeline.cy.ts`, `timeline.test.ts` |
| Story_003 | 1 to 8 | Passed | `timeline.cy.ts` |
| Story_004 | 1 and 2 | Passed in a browser, not tested on a phone | `offline.cy.ts` |
| Story_004 | 3, nothing is left after signing out | Only tested with flights, which use the same code | `offline.cy.ts` |

In the local database, another account could not see, add, change or delete the plans, and someone who is not signed in had no access.

## Defects

None open.

## Tested on an iPhone

On 28 December 2026 the student went through the test plan on a real iPhone with iOS 27.3.1, with a native build. This part passed. What needed a change was fixed afterwards. Android was not tested.

## Not tested by the agent

These steps are for the developer. They are in the chapters Timeline and Offline of [the test plan](../../../testing/test-plan.md).

1. 📱 Scroll through the days of a long trip, also when it opens on today.
2. 📱 Open a booking and go back with a swipe on iOS and the back button of Android.
3. 📱 Open the timeline in airplane mode.
4. Run the migration in Supabase and save a plan in the real database.
