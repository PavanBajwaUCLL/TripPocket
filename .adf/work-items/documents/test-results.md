# Test results: documents

Tested on 28 December 2026.

## Summary

| Test | Command | Result |
| --- | --- | --- |
| Types | `npx tsc --noEmit` | No new errors, only the known ones in the stories of the boilerplate |
| Unit tests | `npm test` | 107 passed, 0 failed. 6 are new |
| End-to-end tests | See below | 96 passed, 0 failed. 13 are new |
| Database rules | The migration, in a local Postgres database | Passed |
| Builds | `npx expo export` for web, iOS and Android | Passed |

The end-to-end tests ran in Chrome with a replacement for Cypress, because Cypress could not be installed where they were run. **They still have to run once in Cypress itself**, with `npm run cypress:run`.

To check that the tests can fail, five mistakes were made in the code on purpose. All five were found, and the code was restored.

## Acceptance criteria

| Story | Criteria | Result | Evidence |
| --- | --- | --- | --- |
| Story_001 | 1, 2, 3, 5, 6 and 7 | Passed | `documents.cy.ts`, `documents.test.ts` |
| Story_001 | 4, opening a document large | Passed in a browser, not tested on a phone | `documents.cy.ts` |
| Story_002 | 1, 2 and 4 | Passed | `documents.cy.ts` |
| Story_002 | 3 | Passed for a wrong type. The size is checked by the same code as for hotels and tickets | `documents.cy.ts`, `hotels.cy.ts` |
| Story_003 | 1 to 4 | Passed | `documents.cy.ts` |
| Story_004 | 1 and 3 | Passed in a browser, not tested on a phone | `offline.cy.ts` |
| Story_004 | 2, opening a document offline | Not tested | Needs a phone or simulator |
| Story_004 | 4, nothing is left after signing out | Only tested with flights, which use the same code | `offline.cy.ts` |

In the local database, another account could not see, add, change or delete the documents, and someone who is not signed in had no access.

## Defects

None open.

## Tested on an iPhone

On 28 December 2026 the student went through the test plan on a real iPhone with iOS 27.3.1, with a native build. This part passed. What needed a change was fixed afterwards. Android was not tested.

## Not tested by the agent

These steps are for the developer. They are in the chapters Documents and Offline of [the test plan](../../../testing/test-plan.md).

1. 📱 Open a photo and a PDF from the list.
2. 📱 Add a document with the photos, the camera and the files.
3. 📱 Open documents in airplane mode.
4. Run the migration in Supabase and save a document in the real database.
