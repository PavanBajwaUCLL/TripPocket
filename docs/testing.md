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
3. Fill in valid dates and save. The trip is on Home, under Active, Upcoming or Past.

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
2. Enter a name that is already on the flight. The app asks for a last name.
3. Switch between the names. Each one shows their own seat and boarding pass.
4. Tap the selected name, change the seat and save. The new seat is on the boarding pass.
5. Remove the traveler. The other travelers are still there.

## Hotels

**Add a hotel**
1. Tap save on an empty form. The name and dates explain what is missing.
2. Choose a check-out before the check-in, or a date outside the trip. You see an error and cannot save.
3. 📱 Tap the month to choose another month and year, and then a day. Then turn the time and tap Done while it is still turning. The form shows what was in the middle.
4. Fill in only the name and dates and save. The hotel is in the list, and the trip shows the right number.
5. Add a second hotel. The earliest stay is first, and tapping a closed hotel opens it.
6. Choose a check-in on a night that you already have a hotel for. You see a warning, and you can still save.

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

## Transport and tickets

**Add a ticket**
1. Tap save on an empty form. The name and date explain what is missing.
2. Choose Transport and fill in only From. You cannot save until To is filled in too.
3. Save a train with a route. It is under Transport, and the list shows the route.
4. Save a museum with a file. It is under Tickets & reservations, and the list shows "1 file".
5. The Transport and Tickets tiles on the trip show the right numbers.

**Show and change a ticket file**
1. Open a ticket. The image is on the screen, and tapping it opens it large. 📱 A photo and a PDF both open in the app.
2. Tap Change file. 📱 Upload from photos and Choose a file both open after the sheet closes.
3. 📱 Tap Take a photo on a real phone and take a picture. The picture is the new file.
4. 📱 Do not allow the camera. The app explains how to allow it. In the iOS simulator, it says that the camera does not work.
5. Tap Remove current file and then Cancel. The file is still there. Confirm, and only the ticket is left.

**Several files**
1. Tap Add file, choose a file and fill in a name. The new file is selected.
2. Switch between the files. Each one shows its own image or PDF.
3. Tap the selected name to change or remove it. The other files stay the same.

**Edit and delete a ticket**
1. Tap Edit details, change the type and save. The ticket is in the other group.
2. Tap Delete ticket and then Cancel. The ticket is still there. Confirm, and it is gone.

## Checklist

**Add and tick off**
1. Open an empty checklist and tap Add suggestions. Six items are on the list.
2. Add an item with the plus button, and another one with the return key. 📱 The keyboard stays open. It closes when you drag the list, or tap Done on an empty field.
3. Add `passport`. The app says that it is on your list already.
4. Tap an item. It is ticked off, and the number and the bar change. Tap it again to undo this.

**Rename and delete**
1. 📱 Swipe an item to the left and tap the bin. The item is gone, and the number and the bar change.
2. Tap the pencil, change a name, delete an item and tap Cancel. Nothing has changed.
3. Do the same and tap Save changes. The list shows the changes, and ticked items are still ticked.

## Notes

**Add, edit and delete**
1. Tap save without a title. The app asks for one.
2. Save a note with several lines. The list shows the whole text with the same lines.
3. Tap the pencil, change the text and save. The note is still in the same place.
4. Tap Delete note and then Cancel. The note is still there. Confirm, and it is gone.

**Leave without saving**
1. Change a note and tap the back button. Tap Keep editing, and your text is still there.
2. Tap the back button again and then Discard changes. The old text is in the list.
3. 📱 Change a note and swipe back on iOS. You stay on the screen. The back button of Android shows the question.
4. Open a note and leave without a change. You see no question.

## Documents

**Files of your bookings**
1. Upload a boarding pass, a booking confirmation and a ticket file. All of them are under From your bookings, without adding them again.
2. Tap each one. 📱 A photo and a PDF both open large in the app.
3. Replace a file at its hotel. The list opens the new one.
4. The Documents row on the trip shows the right number.

**Your own documents**
1. Add a document without a name and file. The app explains what is missing.
2. Add a travel insurance. 📱 Try the photos, the camera and the files. It is under Added by you, with a pencil.
3. Change its name, replace its file and delete it.

## Timeline

**Your bookings**
1. Open the timeline of a trip with a flight, a hotel and a ticket. All of them are on the right day, and the hotel is there at check-in and at check-out.
2. Tap each one. The booking opens, and going back leads to the timeline. 📱 Also try the swipe of iOS and the back button of Android.
3. Open a trip that is going on now. The timeline opens on today.
4. Tap a day without a dot. It is a free day. 📱 Scroll through the days, and All stays in view.

**Your own plans**
1. Choose a day and add a plan. The date is filled in already, and the plan is between the bookings of that day.
2. Tap the plan and change its date. The timeline shows the new day.
3. Tap Delete from timeline and then Cancel. The plan is still there. Confirm, and it is gone.

## Profile

**Account**
1. Open Account details and save another name. Home and Profile show it.
2. Open Privacy & security, then Change password. Try a wrong current password, a short new one and two different ones. The app explains what is wrong.
3. Save a valid password and sign out. You can only sign in with the new one.

**Help**
1. Tap a question. The answer appears.
2. 📱 Tap Send us an email. Your mail app opens. The iOS simulator has none, so there you see the address.

**Delete an account**, only with a test account
1. Make a new account with a trip and a file.
2. Tap Delete account and then Cancel. Nothing has changed.
3. Confirm. You are at the sign in screen, and signing in with this account is not possible anymore.
4. The account is gone in Supabase under Authentication, and its folder in the bucket `documents` is empty.

## Offline 📱

1. Open Home with internet and wait a moment.
2. Turn on airplane mode, close the app and open it again. You are still signed in and see your trips.
3. Open a flight and its boarding pass, a hotel and its confirmation, a ticket with its files, the documents and the timeline. Both photos and PDFs open.
4. Try to edit a flight and to tick off an item on the checklist. You see "You’re offline" and nothing changes or moves.
5. Turn airplane mode off. The offline message disappears.
