# Testing TripPocket

| What | How | Where |
| --- | --- | --- |
| Unit tests | `npm test` (Vitest) | `src/**/*.test.ts` |
| End-to-end tests | `npm run cypress:run` (Cypress, in a browser) | `cypress/e2e` |
| User validation | The checklist below, on a phone or simulator | This page |

A step marked with 📱 can only be tested on a phone or simulator.

## Account

**Sign up**
1. Open Sign up and tap the button without filling anything in. Every field explains what is missing.
2. Enter the password `short`. The message names the rules it does not meet.
3. Fill in a name, a new email address and a valid password. Home opens and greets you by name.

**Sign in and sign out**
1. Sign in with a wrong password. You see "Incorrect email or password."
2. Sign in with the right password. Home opens.
3. Close the app and open it again. You are still signed in.
4. Open Profile and tap Sign out. The sign in screen opens.

**Forgot password**
1. Tap "Forgot Password?" and enter your email address. You receive an email with a 6-digit code.
2. Enter a wrong code. The app refuses it.
3. Enter the right code and choose a new password. Home opens.
4. Sign out and sign in with the new password.

## Trips

**Create a trip**
1. Tap the plus button and then save. The destination and dates explain what is missing.
2. Choose an end date before the start date. This is not possible or shows an error.
3. Fill in valid dates and save. The trip is on Home, under Active, Past or Upcoming.

**Edit and delete a trip**
1. Open a trip, tap the pencil and change the destination. The new name is on the trip and on Home.
2. Tap Delete trip and then Cancel. The trip is still there.
3. Tap Delete trip and confirm. The trip is gone from Home.

## Flights

**Add a flight**
1. Open Flights in a trip and add a flight with only From, To, Date and Departure. It is in the list.
2. Add an earlier flight. It is above the first one.
3. The trip shows the right number of flights.

**Add a stop**
1. Tap Add stop and fill in the city. The titles show both flights, such as "Flight 2: Doha → Tokyo".
2. Save. The list shows "1 stop · Doha".
3. Edit the flight and remove the stop. The list no longer shows it.

## Boarding passes

**Upload**
1. Open a flight and tap Upload boarding pass. 📱 You can choose between Photos and Files.
2. Choose a photo. It appears on the screen, and tapping it opens it large. 📱 You can zoom in.
3. Replace it with a PDF. Tapping it opens the PDF.
4. The list of flights shows "Pass".

**Several travelers**
1. Tap Add traveler. The flight is already filled in, so you only enter a name, a seat and a file.
2. Enter a name that is already on the flight. The app refuses it.
3. Switch between the names. Each one shows their own seat and boarding pass.
4. Tap the selected name, change the seat and save. The new seat is on the boarding pass.
5. Remove the traveler. The other travelers are still there.

## Hotels

**Add a hotel**
1. Tap save on an empty form. The name and dates explain what is missing.
2. Choose a check-out before the check-in, or a date outside the trip. You see an error and cannot save.
3. 📱 Choose a date and then a time, and tap Done. Both are in the form.
4. Fill in only the name and dates and save. The hotel is in the list, and the trip shows the right number.
5. Add a second hotel. The earliest stay is first, and tapping a closed hotel opens it.
6. Choose dates that you already have a hotel for. You see a warning, and you can still save.

**Edit and delete a hotel**
1. Tap the pencil, change the dates and save. The new dates are in the list.
2. Tap Delete hotel and then Cancel. The hotel is still there. Confirm, and it is gone.

**Booking confirmation**
1. Tap Upload below the hotel. 📱 You can choose between Photos and Files.
2. Tap the confirmation. 📱 A photo and a PDF both open large in the app.
3. Replace it, and remove it with the pencil.

**Call and navigate 📱**
1. Tap the phone number. Your phone offers to call it. This does not work in the iOS simulator.
2. Tap the address. The route opens in Apple Maps on iOS and in Google Maps on Android.

## Offline 📱

1. Open Home with internet and wait a moment.
2. Turn on airplane mode, close the app and open it again. You are still signed in and see your trips.
3. Open a flight and its boarding pass, and a hotel and its confirmation. Both photos and PDFs open.
4. Try to edit a flight. You see "No connection" and nothing changes.
5. Turn airplane mode off. The offline message disappears.
