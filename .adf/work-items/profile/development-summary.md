# Development summary: profile

All three stories of [feature.md](feature.md) are built. Deleting an account needs the migration in Supabase. The other parts work without it.

## Changes per story

| Story | What changed | Main files |
| --- | --- | --- |
| Story_001 | Screens to change the name and password | `settings/account.tsx`, `settings/password.tsx`, `accountService.ts`, `useAuthStore.ts` |
| Story_002 | Function in the database that deletes the account that calls it, and removing all files | `20261228190000_add_delete_account.sql`, `settings/privacy.tsx`, `accountService.ts`, `fileService.ts` |
| Story_003 | Questions with answers, and an email button | `settings/help.tsx`, `Question.tsx` |

## Changes to existing code

- `profile.tsx` has no rows for notifications and language anymore. The other rows open a screen.
- No boilerplate component was removed or moved, and there are no new packages.

## Tests for the acceptance criteria

All stories are covered by `cypress/e2e/profile.cy.ts`, with a group for each story.

## Technical choices

- An app may not delete accounts itself, because that needs a secret key. The function in the database runs with more rights, but takes no id, so it can only delete the account of the person who calls it.
- The files are removed after the account. When deleting the account fails, nothing is lost.
- The name is saved in the account and in the table `users`, because both already existed.

## Known limits

- When the internet stops exactly between deleting the account and its files, the files stay in the private storage. Nobody can open them.
- The name of a traveler on an existing flight does not change with the name of the account.
