# Project context

What every agent must know about TripPocket. Keep it short, and link to other documents instead of copying them. Never write secrets here.

## Business

- TripPocket keeps everything for one trip in one place: flights, boarding passes, hotels, tickets, documents, a checklist, notes and a timeline.
- It is for travelers who book everything separately and lose track of it in apps and emails.
- It is a student project for the course Mobile Applications at UCLL, built by one developer.
- The idea, roadmap and competitors are in [IDEA.md](../IDEA.md).

## What works

- Onboarding, sign up, sign in and forgot password with an email code.
- Trips: create, edit, delete, and an overview with a tile for each section.
- Flights: list, add, edit and delete, with stops.
- Boarding passes: a PDF or image and a seat for each traveler on each flight.
- Hotels: list, add, edit and delete, with a booking confirmation, and links to call or navigate.
- Transport and tickets: list, add, edit and delete, with one or more files for each ticket, such as a QR code or barcode.
- Checklist: add, tick off, rename and delete items, also with a swipe.
- Notes: list, add, edit and delete, with a warning when you leave without saving.
- Documents: all files of a trip in one list, and documents that the traveler adds.
- Timeline: the bookings of a trip for each day, with own plans in between.
- Profile: change your name and password, find help and delete your account.
- Trips, flights, hotels, tickets and their files, checklists, notes, documents and the timeline can be viewed without internet. Changes need internet.

Every section of a trip is built. The roadmap in `IDEA.md` shows what is left.

## Technology

- Expo SDK 52, React Native 0.76, TypeScript in strict mode, Expo Router with typed routes.
- Expo Go from the App Store does not open SDK 52 on a physical iPhone. Use the simulator, or a native build on a phone.
- Zustand for state that several screens share.
- Supabase: Auth, Postgres with Row Level Security, and a private Storage bucket named `documents`.
- One codebase for iOS, Android and the web. The Android app is the version that is delivered. The iOS build is for testing, and the web version is hosted on Vercel.

## Architecture

```text
Screen (app/) → Store (src/state) → Service (src/services) → Supabase (lib/supabase.ts)
```

| Folder | Contains |
| --- | --- |
| `app/` | Screens and routes. `(app)` is for signed-in users, `(auth)` for accounts |
| `src/components` | Reusable components, with the basic ones in `primitives` |
| `src/hooks` | Shared behavior of screens, such as loading and errors |
| `src/state` | Zustand stores |
| `src/services` | Everything that talks to Supabase, the device or the network |
| `src/utils` | Functions without side effects, such as dates and texts |
| `src/types` | Shared types |
| `supabase/migrations` | SQL, run by hand in the SQL Editor in the order of the file names |

Flights are the best example of a complete feature: `app/(app)/trips/[id]/flights`, `useFlightStore.ts` and `flightService.ts`. Hotels are a simpler example, and tickets are an example with several files. The stores of all sections share `src/state/tripItems.ts`.

## Rules

- The structure and components of the course boilerplate stay in the project, also when they are unused. Never remove or move them without asking.
- Every section of a trip has its own table. The tables are listed in [README.md](../README.md#database).
- Users only see and change their own data. This is enforced in the database, not only in the app.
- Files are stored in a folder with the id of the user. They are removed when the row that uses them is deleted.
- Times on a ticket are the local time of the place, stored without a time zone.
- `DateField` uses the picker of the device on Android and in a browser. iOS has our own `Calendar` and `TimeWheels`, because its picker hid the days after choosing a month and forgot a time that was still turning.
- iOS cannot open the photos, camera or another dialog while a `Modal` is closing. Use `useAfterDismiss` to wait for that.
- A file can be 10 MB at most. The app and the bucket both check this.
- All messages for errors of the database are in `errorMessages.ts`. They say what went wrong and what to do.
- Percentages in absolutely positioned elements ignore the padding of the parent on native, unlike on web.
- A new screen with an id in its path also needs a rewrite in `vercel.json`.
- Work happens on the branch `dev`. The developer makes every commit, with a message in English.
- A booking can be opened from its list, from the timeline and from the flight before it. `useBackToTimeline` makes sure that going back leads to the right one.
- Texts in the app are short and friendly. They do not explain which button to tap.
- Git ignores the folder `docs`. Put documentation somewhere else, such as next to the README.
- Keys are in `.env` and in Vercel, never in the repository.

## Checks

| Command | Checks |
| --- | --- |
| `npx tsc --noEmit` | Types. The errors in `*.stories.tsx` come from the boilerplate |
| `npm test` | Unit tests with Vitest |
| `npm run cypress:run` | End-to-end tests. First start the app with `npx expo start --web` |
| `npx expo export -p web` | The build that Vercel makes |

The plan for testing on a phone is in [testing/test-plan.md](../testing/test-plan.md).
