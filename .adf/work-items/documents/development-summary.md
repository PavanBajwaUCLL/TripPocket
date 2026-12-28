# Development summary: documents

All four stories of [feature.md](feature.md) are built. The migration has to run in Supabase before the app works, because the list of trips also counts the documents.

## Changes per story

| Story | What changed | Main files |
| --- | --- | --- |
| Story_001 | One list that is made from the flights, hotels and tickets, in two groups | `documents/index.tsx`, `DocumentRow.tsx`, `src/utils/documents.ts`, `loadTravelFolder` in `useDocumentStore.ts` |
| Story_002 | Table with Row Level Security, and a form with a name and file | `20261228170000_create_documents_table.sql`, `documentService.ts`, `useDocumentStore.ts`, `DocumentForm.tsx`, `documents/new.tsx` |
| Story_003 | Edit screen with a delete button | `documents/[documentId].tsx` |
| Story_004 | Documents and their files are saved on the device when Home opens | `saveForOffline.ts` |

## Changes to existing code

- `saveWithFile` moved from `ticketService.ts` to `fileService.ts`, because documents need it too.
- The list of trips also asks for the files of the bookings, to show the right number of documents.
- The labels on a trip at Home continue on a second line when they do not fit, because there is one more now.
- `vercel.json` has the new links.
- No boilerplate component was removed or moved, and there are no new packages.

## Tests for the acceptance criteria

| Story | Covered by |
| --- | --- |
| Story_001 to Story_003 | `cypress/e2e/documents.cy.ts`, with a group for each story |
| Story_001 | Also `src/utils/documents.test.ts`, for which files are in the list, their order and names |
| Story_004 | `cypress/e2e/offline.cy.ts` |

## Technical choices

- The files of bookings are not copied to the new table. The list is made from the data of the flights, hotels and tickets each time, so it can never be out of date.
- The names of these files are made from the booking, such as "Boarding pass Brussels → Doha", because the original file name is not saved.
- Without internet, a file that is not on the device only shows an error after a tap.

## Known limits

- For a trip that is over, the files are downloaded when you open Documents, not in advance.
- In a browser, documents do not open without internet.
