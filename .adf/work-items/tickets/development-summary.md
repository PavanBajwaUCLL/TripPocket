# Development summary: transport and tickets

All six stories of [feature.md](feature.md) are built. The migration has to run in Supabase before the app works, because the list of trips also counts the tickets.

## Changes per story

| Story | What changed | Main files |
| --- | --- | --- |
| Story_001 | Tables with Row Level Security, list in two groups, form with validation, numbers on the trip and on Home | `20261228140000_create_ticket_tables.sql`, `ticketService.ts`, `useTicketStore.ts`, `TicketForm.tsx`, `ChoiceChips.tsx`, `tickets/index.tsx`, `tickets/new.tsx` |
| Story_002 | Ticket with its file and details | `TicketCard.tsx`, `tickets/[ticketId]/index.tsx` |
| Story_003 | Sheet to change or remove the file, and taking a picture | `FileSourceSheet.tsx`, `pickFile.ts` |
| Story_004 | Edit screen with a delete button | `tickets/[ticketId]/edit.tsx` |
| Story_005 | Switch between files, and a form to add, rename and remove one | `EditableTabs.tsx`, `TicketFileForm.tsx`, `tickets/[ticketId]/file.tsx` |
| Story_006 | Tickets and files are saved on the device when Home opens | `saveForOffline.ts` |

## Changes to existing code

- `EditableTabs.tsx` was taken out of `TravelerTabs.tsx`, so tickets can use it too. The travelers work the same.
- `FileField` can show the new sheet with the camera. Flights and hotels still use the choice between Photos and Files.
- The check for a date outside the trip moved from `hotels.ts` to `date.ts`, because hotels and tickets both need it.
- `app.json` has the text that iOS shows when the app asks for the camera.
- `vercel.json` has the new links.
- No boilerplate component was removed or moved, and there are no new packages.

## Tests for the acceptance criteria

| Story | Covered by |
| --- | --- |
| Story_001 to Story_005 | `cypress/e2e/tickets.cy.ts`, with a group for each story |
| Story_001, Story_002 and Story_005 | Also `src/utils/tickets.test.ts`, for the order, groups, texts and route |
| Story_006 | `cypress/e2e/offline.cy.ts` |

## Technical choices

- The Transport and Tickets tiles open the same screen, because the design has one screen for both.
- The database also checks that only transport has a route, and that a route has two places.
- When the file cannot be saved, the new ticket is removed again, so trying again does not save it twice.
- A ticket without a time comes before the other tickets of that day.
- A file without a name is called "Ticket 1" or "Ticket 2" after its position, so the number changes when an earlier one is removed.
- The app says "ticket file" instead of "QR code" from the design, because a ticket can also have a barcode or no code.
- The version of the data that is saved on the device went up to 3, so an earlier test version of the tickets is not read anymore.

## Known limits

- When you shorten a trip, a ticket can fall outside its dates. The ticket stays, and the form asks for a new date the next time you edit it.
- A PDF is not shown on the ticket itself. You tap it to open the PDF.
- In a browser on a computer, "Scan with camera" opens the file window. In a browser, files do not open without internet.
