# Test results: transport and tickets

Tested on 28 December 2026.

## Summary

| Test | Command | Result |
| --- | --- | --- |
| Types | `npx tsc --noEmit` | No new errors, only the known ones in the stories of the boilerplate |
| Unit tests | `npm test` | 91 passed, 0 failed. 15 are new |
| End-to-end tests | See below | 63 passed, 0 failed. 17 are new |
| Database rules | The migration, in a local Postgres database | Passed |
| Builds | `npx expo export` for web, iOS and Android | Passed |

The end-to-end tests ran in Chrome with a replacement for Cypress, because Cypress could not be installed where they were run. **They still have to run once in Cypress itself**, with `npm run cypress:run`.

To check that the tests can fail, five mistakes were made in the code on purpose. All five were found, and the code was restored.

## Acceptance criteria

| Story | Criteria | Result | Evidence |
| --- | --- | --- | --- |
| Story_001 | 1 to 9 | Passed in a browser. Choosing a date and time was not tested on iOS | `tickets.cy.ts`, `tickets.test.ts` |
| Story_002 | 1, 2, 4, 5 and 6 | Passed | `tickets.cy.ts`, `tickets.test.ts` |
| Story_002 | 3, opening the file large | Passed in a browser, not tested on a phone | `tickets.cy.ts` |
| Story_003 | 1, 5 and 6 | Passed | `tickets.cy.ts` |
| Story_003 | 2 | Passed for a file in a browser. Photos were not tested | `tickets.cy.ts` |
| Story_003 | 3 and 4, the camera | Not tested | Needs a real phone |
| Story_004 | 1 to 6 | Passed | `tickets.cy.ts` |
| Story_005 | 1 to 3 | Passed | `tickets.cy.ts`, `tickets.test.ts` |
| Story_006 | 1 and 3 | Passed in a browser, not tested on a phone | `offline.cy.ts` |
| Story_006 | 2, opening the files offline | Not tested | Needs a phone or simulator |
| Story_006 | 4, nothing is left after signing out | Only tested with flights, which use the same code | `offline.cy.ts` |

In the local database, another account could not see, add, change or delete the tickets and files, and someone who is not signed in had no access.

## Defects

| Id | Found by | Problem | Cause | Status |
| --- | --- | --- | --- | --- |
| 1 | The developer | "QR code" is wrong for a ticket with a barcode or without a code | The name came from the design | Fixed. It is called "ticket file" everywhere |

## Tested on an iPhone

On 28 December 2026 the student went through the test plan on a real iPhone with iOS 27.3.1, with a native build. This part passed. What needed a change was fixed afterwards. Android was not tested.

## Not tested by the agent

These steps are for the developer. They are in the chapters Transport and tickets, and Offline of [the test plan](../../../testing/test-plan.md).

1. 📱 Choose a photo and a PDF as file with the new sheet, and open both.
2. 📱 Take a picture with the camera on a real phone, and also refuse the camera.
3. 📱 Open a ticket with its files in airplane mode.
4. Run the migration in Supabase and save a ticket in the real database.
