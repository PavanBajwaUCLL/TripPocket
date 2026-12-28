# Test results: checklist

Tested on 28 December 2026.

## Summary

| Test | Command | Result |
| --- | --- | --- |
| Types | `npx tsc --noEmit` | No new errors, only the known ones in the stories of the boilerplate |
| Unit tests | `npm test` | 100 passed, 0 failed. 9 are new |
| End-to-end tests | See below | 74 passed, 0 failed. 11 are new |
| Database rules | The migration, in a local Postgres database | Passed |
| Builds | `npx expo export` for web, iOS and Android | Passed |

The end-to-end tests ran in Chrome with a replacement for Cypress, because Cypress could not be installed where they were run. **They still have to run once in Cypress itself**, with `npm run cypress:run`.

To check that the tests can fail, five mistakes were made in the code on purpose. All five were found, and the code was restored.

## Acceptance criteria

| Story | Criteria | Result | Evidence |
| --- | --- | --- | --- |
| Story_001 | 1 to 7 | Passed | `checklist.cy.ts`, `checklist.test.ts` |
| Story_002 | 1 to 4 | Passed | `checklist.cy.ts`, `checklist.test.ts` |
| Story_003 | 1 to 6 | Passed | `checklist.cy.ts` |
| Story_004 | 1 and 2 | Passed in a browser, not tested on a phone | `offline.cy.ts` |
| Story_004 | 3, nothing is left after signing out | Only tested with flights, which use the same code | `offline.cy.ts` |

In the local database, another account could not see, add, change or delete the items, and someone who is not signed in had no access.

## Defects

None open.

## Tested on an iPhone

On 28 December 2026 the student went through the test plan on a real iPhone with iOS 27.3.1, with a native build. This part passed. What needed a change was fixed afterwards. Android was not tested.

## Not tested by the agent

These steps are for the developer. They are in the chapters Checklist and Offline of [the test plan](../../../testing/test-plan.md).

1. 📱 Add several items with the keyboard open, and tap the plus button.
2. 📱 Open the checklist in airplane mode.
3. Run the migration in Supabase and save an item in the real database.
