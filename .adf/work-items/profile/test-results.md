# Test results: profile

Tested on 28 December 2026.

## Summary

| Test | Command | Result |
| --- | --- | --- |
| Types | `npx tsc --noEmit` | No new errors, only the known ones in the stories of the boilerplate |
| Unit tests | `npm test` | 118 passed, 0 failed |
| End-to-end tests | See below | 118 passed, 0 failed. 7 are new |
| Database rules | The migration, in a local Postgres database | Passed |
| Builds | `npx expo export` for web, iOS and Android | Passed |

The end-to-end tests ran in Chrome with a replacement for Cypress, because Cypress could not be installed where they were run. **They still have to run once in Cypress itself**, with `npm run cypress:run`.

To check that the tests can fail, four mistakes were made in the code on purpose. All four were found, and the code was restored.

## Acceptance criteria

| Story | Criteria | Result | Evidence |
| --- | --- | --- | --- |
| Story_001 | 1 to 6 | Passed | `profile.cy.ts` |
| Story_002 | 1 to 5 | Passed with a fake Supabase, not tested with the real one | `profile.cy.ts` |
| Story_003 | 1 | Passed | `profile.cy.ts` |
| Story_003 | 2 | Passed in a browser, not tested on a phone | `profile.cy.ts` |
| Story_003 | 3 | Not tested | Can be seen in the iOS simulator |

In the local database, deleting an account also deleted its trips, notes, plans and tickets. The other account kept everything, and someone who is not signed in could not call the function.

## Defects

None open.

## Tested on an iPhone

On 28 December 2026 the student went through the test plan on a real iPhone with iOS 27.3.1, with a native build. This part passed. The help screen was not part of it. What needed a change was fixed afterwards. Android was not tested.

## Not tested by the agent

These steps are for the developer. They are in the chapter Profile of [the test plan](../../../testing/test-plan.md).

1. Run the migration and delete a **test account** in the real Supabase. Check that its folder in the bucket `documents` is empty.
2. 📱 Change the name and password.
3. 📱 Tap the email button in the simulator and on a phone.
