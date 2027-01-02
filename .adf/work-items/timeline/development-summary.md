# Development summary: timeline

All four stories of [feature.md](feature.md) are built. The migration has to run in Supabase before the timeline works.

## Changes per story

| Story | What changed | Main files |
| --- | --- | --- |
| Story_001 | One timeline that is made from the flights, hotels, tickets and plans | `timeline/index.tsx`, `TimelineRow.tsx`, `src/utils/timeline.ts`, `loadBookings.ts` |
| Story_002 | Row with every day of the trip, which starts on today during the trip | `DayPicker.tsx`, `src/utils/timeline.ts` |
| Story_003 | Table with Row Level Security, and a form to add, edit and delete plans | `20261228180000_create_plans_table.sql`, `planService.ts`, `usePlanStore.ts`, `PlanForm.tsx`, `timeline/new.tsx`, `timeline/[planId].tsx` |
| Story_004 | Plans are saved on the device when Home opens. The bookings were saved already | `saveForOffline.ts` |

## Changes to existing code

- The boarding pass, hotels and ticket screens go back to the timeline when they were opened from there. From their own list, nothing changes. See `useBackToTimeline.ts`.
- The hotels screen can open a chosen hotel first.
- `SectionListScreen` can show something above the items.
- `loadBookings.ts` is new and is also used by documents.
- `vercel.json` has the new links.
- No boilerplate component was removed or moved, and there are no new packages.

## Tests for the acceptance criteria

| Story | Covered by |
| --- | --- |
| Story_001 to Story_003 | `cypress/e2e/timeline.cy.ts`, with a group for each story |
| Story_001 and Story_002 | Also `src/utils/timeline.test.ts`, for the order, the days, where it starts and the texts |
| Story_004 | `cypress/e2e/offline.cy.ts` |

## Technical choices

- Bookings are not copied to the new table. The timeline is made from their data each time, so it can never be out of date.
- Only own plans have to be within the dates of the trip. A flight can leave the evening before, and then its day is added to the row.
- All times are the local times of the place, like on a ticket.

## Known limits

- After deleting a flight or ticket that was opened from the timeline, you are at the list of flights or tickets.
- The timeline shows when something starts, not how long it takes.
