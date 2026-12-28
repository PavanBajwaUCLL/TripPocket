## TripPocket: The Idea

TripPocket is a mobile app that stores all the digital information for a single trip in one central place. When traveling, you often have to search through apps and emails to
find items such as a boarding pass, hotel reservation or train tickets. TripPocket brings all this information together in one well-organized app.

## Who is the target audience?

Travelers who book flights, hotels and tickets separately and end up with their documents spread over several apps and emails.

- People who plan and book their own trips
- Families who want all their travel documents in one place
- Regular holiday travelers who need their tickets and bookings close at hand during a trip


## What am I going to build?

An app where each trip has its own place for flights, hotels and documents, with a clear overview of what happens each day.

### Roadmap

**First assignment: PWA**

- [x] Splash and onboarding screens
- [x] Home and Profile screens (static)
- [x] Installable PWA, hosted on Vercel
- [x] Hosted test database on Supabase, the app does not use real data yet. Everything in the app is static (for now).

**Final version: native app**

- [x] Connect Home and Profile to the database
- [x] Sign in and sign up
- [ ] Sign in with Google and Apple (if I have extra time)
- [x] Forgot password with email code verification
- [x] Create a new trip screen
- [x] Trip overview with all trip sections
- [x] Edit and delete a trip
- [x] Flights: list, add, edit and delete a flight, with stops
- [x] Boarding pass: view and upload, for several travelers
- [x] View trips, flights, hotels, tickets and their files, checklists, notes, documents and the timeline without internet
- [x] Hotels: list, add, edit and delete a hotel, upload booking confirmation
- [x] Transport and tickets: list, add, edit and delete a ticket, view and change its files, such as a QR code or barcode
- [x] Documents: travel folder with all passes, reservations and tickets, and other documents
- [x] Checklist: tick off items, add, rename and delete them
- [x] Notes: add, edit and delete notes
- [x] Timeline: view the trip day by day with all bookings, add, edit and delete own plans
- [x] Profile: change your name and password, find help and delete your account
- [ ] Native Android build, the version that is delivered
- [x] Native iOS build, only used to test on an iPhone

## Who are the competitors?

| App | Focus | How TripPocket differs |
| --- | --- | --- |
| [TripIt](https://www.tripit.com) | Builds an itinerary from forwarded confirmation emails | TripIt builds a travel schedule from your confirmation emails and treats documents as an extra. In TripPocket, you create a trip yourself and add your tickets, documents, checklist and notes to it. |
| [Wanderlog](https://wanderlog.com) | Planning places, routes and activities before a trip | TripPocket does not help you decide where to go. It stores what you have already booked, ready to open during the trip. |
| Apple Wallet and Google Wallet | Storing passes and tickets, with live flight updates | TripPocket keeps everything for one trip together: flights, hotels, tickets, documents, checklist and notes. |

