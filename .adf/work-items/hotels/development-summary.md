# Development summary: hotels

All six stories of [feature.md](feature.md) are built. The migration has to run in Supabase before the app works, because the list of trips also counts the hotels.

## Changes per story

| Story | What changed | Main files |
| --- | --- | --- |
| Story_001 | Table with Row Level Security, list, form with validation, number on the trip and on Home | `20261227230000_create_hotels_table.sql`, `hotelService.ts`, `useHotelStore.ts`, `HotelForm.tsx`, `hotels/index.tsx`, `hotels/new.tsx` |
| Story_002 | Card with every detail, and the choice of which hotel is open | `HotelCard.tsx`, `Detail.tsx`, `src/utils/hotels.ts` |
| Story_003 | Edit screen with a delete button | `hotels/[hotelId].tsx` |
| Story_004 | Row with the confirmation, and uploading from the list or the form | `FileRow.tsx`, `useOpenFile.tsx`, `hotelService.ts`, `tripService.ts` |
| Story_005 | Hotels and confirmations are saved on the device when Home opens | `saveForOffline.ts`, `tripItems.ts` |
| Story_006 | Links to call and to get the route | `HotelCard.tsx`, `src/utils/hotels.ts` |

## Changes to existing code

- `src/state/tripItems.ts` is new. It contains what the stores of flights and hotels have in common, such as loading, sorting and saving on the device. `useFlightStore.ts` uses it now and works the same.
- `useOpenFile.tsx` was taken out of `FilePreview.tsx`, and `Detail.tsx` out of `BoardingPassCard.tsx`, so hotels can use them too.
- `DateField` has a latest date and a button to empty an optional time.
- `vercel.json` has the new links.
- No boilerplate component was removed or moved, and there are no new packages.

## Tests for the acceptance criteria

| Story | Covered by |
| --- | --- |
| Story_001 to Story_004 | `cypress/e2e/hotels.cy.ts`, with a group for each story |
| Story_002 | Also `src/utils/hotels.test.ts`, for which hotel is open |
| Story_005 | `cypress/e2e/offline.cy.ts` |
| Story_006 | `cypress/e2e/hotels.cy.ts` and `src/utils/hotels.test.ts` |

## Technical choices

- Dates and times are separate columns, because a time is optional.
- On a day that you change hotels, the new hotel is open.
- The app checks that a stay is within the trip. The database does not, because it only knows the dates of the hotel itself.
- On iOS the date picker has no earliest or latest date, because of a problem in the package. The form checks the dates and shows the error.
- The route uses the address only, not the name of the hotel.

## Known limits

- When you shorten a trip, a hotel can fall outside its dates. The hotel stays, and the form asks for new dates the next time you edit it.
- The list shows "PDF" or "Image" instead of the file name from the design, because the name of the file is not saved.
- In a browser, confirmations do not open without internet.
