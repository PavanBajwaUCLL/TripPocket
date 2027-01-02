# Test results: hotels

Tested on 27 December 2026.

## Summary

| Test | Command | Result |
| --- | --- | --- |
| Types | `npx tsc --noEmit` | No new errors, only the known ones in the stories of the boilerplate |
| Unit tests | `npm test` | 76 passed, 0 failed. 26 are new |
| End-to-end tests | See below | 46 passed, 0 failed. 16 are new |
| Database rules | The migration, in a local Postgres database | Passed |
| Builds | `npx expo export` for web, iOS and Android | Passed |

The end-to-end tests ran in Chrome with a replacement for Cypress, because Cypress could not be installed where they were run. **They still have to run once in Cypress itself**, with `npm run cypress:run`.

To check that the tests can fail, five mistakes were made in the code on purpose. All five were found, and the code was restored.

## Acceptance criteria

| Story | Criteria | Result | Evidence |
| --- | --- | --- | --- |
| Story_001 | 1 to 10 | Passed in a browser. Choosing a time on iOS has to be tested again, see Defects | `hotels.cy.ts`, `hotels.test.ts` |
| Story_002 | 1 to 4 | Passed | `hotels.cy.ts`, `hotels.test.ts` |
| Story_003 | 1 to 5 | Passed | `hotels.cy.ts` |
| Story_004 | 1, 2, 4, 5, 6 and 7 | Passed | `hotels.cy.ts` |
| Story_004 | 3, opening a confirmation | Passed in a browser, not tested on a phone | `hotels.cy.ts` |
| Story_005 | 1 and 3 | Passed in a browser, not tested on a phone | `offline.cy.ts` |
| Story_005 | 2, opening a confirmation offline | Not tested | Needs a phone or simulator |
| Story_005 | 4, nothing is left after signing out | Passed for the saved details, not tested for the files on a phone | `offline.cy.ts` |
| Story_006 | 1, calling | Not tested, only the link is checked | `hotels.test.ts`. Needs a real phone |
| Story_006 | 2, the route | Passed in a browser, not tested on a phone | `hotels.cy.ts`, `hotels.test.ts` |
| Story_006 | 3 | Passed | `hotels.cy.ts` |

In the local database, another account could not see, add, change or delete the hotels, and someone who is not signed in had no access.

## Defects

| Id | Found by | Problem | Cause | Status |
| --- | --- | --- | --- | --- |
| 1 | The developer, in the iOS simulator | Choosing a check-in or check-out time did not work | iOS uses the date picker again for the time, and it kept the earliest and latest date. This is a known problem of the package, which is solved in a newer version than the one in Expo SDK 52 | Fixed, to be tested again on iOS |
| 2 | The developer | Nothing was decided about two hotels on the same dates | Missing in the feature description | Built as criteria 9 and 10 of Story_001 |

Defect 1 was not found by the end-to-end tests, because they use the date and time fields of a browser.

## Tested on an iPhone

On 28 December 2026 the student went through the test plan on a real iPhone with iOS 27.3.1, with a native build. This part passed. What needed a change was fixed afterwards. Android was not tested.

## Not tested by the agent

These steps are for the developer. They are in the chapters Hotels and Offline of [the test plan](../../../testing/test-plan.md).

1. 📱 Choose a date and then a time, change both, and save.
2. 📱 Choose a photo and a PDF as confirmation, and open both.
3. 📱 Open the hotel and its confirmation in airplane mode.
4. 📱 Tap the address on an iPhone or simulator, and on Android.
5. 📱 Tap the phone number on a real phone. The iOS simulator cannot call.
6. Run the migration in Supabase and save a hotel in the real database.
