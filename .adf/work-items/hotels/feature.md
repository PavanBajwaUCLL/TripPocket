# Hotels

**Status:** approved by the developer
**Sources:** the Hotels and Add Hotel screens in the Figma design, `docs/idea.md`, and the way flights work in the app

## Goal

Travelers often book hotels on different websites, so the address, the check-in time and the reservation number end up in different emails. With this feature they keep every hotel of a trip in one place, together with the booking confirmation. At the front desk or in a taxi, they have everything at hand.

## Scope

**In scope**
- A list of the hotels of a trip.
- Add, edit and delete a hotel.
- Upload, open, replace and remove one booking confirmation for each hotel.
- View hotels and confirmations without internet.

**Out of scope**
- Searching for or booking a hotel.
- Prices, room types and guests.
- Reading the details from an uploaded confirmation automatically.
- Hotels on the timeline and in the travel folder. Those screens are separate features on the roadmap.

## Screens

**Hotels**, opened with the Hotels tile on a trip
- The title is "Hotels", with the number of reservations below it, such as "2 reservations".
- One hotel is open and shows its name, check-in, check-out, phone, reservation number, address and note. Its booking confirmation is below it.
- The other hotels are closed and show their name, dates and reservation number.
- The "Add hotel" button is at the bottom.
- Empty: "No hotels yet", with a short explanation. Loading: grey placeholders. Error: a message with "Try again".

**Add hotel**, opened with "Add hotel"
- Fields: hotel name, address, check-in, check-out, phone, reservation number and note, and the "Upload confirmation" box.
- The "Save hotel" button is at the bottom.

**Edit hotel** is not in the design. It uses the same form, with "Save changes" and "Delete hotel", like flights.

## Data

| Field | Required | Rules |
| --- | --- | --- |
| Hotel name | Yes | Not only spaces |
| Check-in date | Yes | Within the dates of the trip |
| Check-out date | Yes | After the check-in date, and within the dates of the trip |
| Check-in time and check-out time | No | Local time of the hotel |
| Address | No | |
| Phone | No | |
| Reservation number | No | |
| Note | No | |
| Booking confirmation | No | One PDF or image of at most 10 MB |

- Hotels get their own table, like every section of a trip.
- A hotel belongs to one trip, and only the owner of the trip can see or change it.
- Deleting a hotel also deletes its confirmation. Deleting a trip also deletes its hotels and their confirmations.
- Hotels are saved on the phone, and so are the confirmations of trips that are not over yet. Changes need internet.

## Stories

### Story_001: Add a hotel and see it in the list

As a traveler, I want to save the hotels of my trip, so that I do not have to look for them in my email.

**Depends on:** None

**Acceptance criteria**
1. Given a trip without hotels, when I open Hotels, then I see "No hotels yet" and the "Add hotel" button.
2. Given an empty form, when I tap "Save hotel", then I see which required fields are missing and nothing is saved.
3. Given a check-in date, when I choose a check-out date that is not later, then I see an error and cannot save.
4. Given a correctly filled form, when I save it, then I return to the list and see the hotel.
5. Given several hotels, when I open the list, then the earliest check-in is first and the number of reservations is right.
6. Given a trip with hotels, when I open the trip, then the Hotels tile shows how many there are.
7. Given that saving fails, when I tap "Save hotel", then I see an error and what I typed is still there.
8. Given a date outside the trip, when I choose it, then I see the dates of the trip and cannot save.
9. Given another hotel on one or more of the same nights, when I choose the dates, then I see a warning with its name, and I can still save.
10. Given two hotels on the same dates, when I open the list, then they are in order of name.

**Test scenarios:** first hotel, second hotel with an earlier date, empty form, check-out before or on the check-in date, failing request, another account does not see the hotel.

### Story_002: See the details of a stay

As a traveler, I want to see the times, address and reservation number at a glance, so that I can check in quickly.

**Depends on:** Story_001

**Acceptance criteria**
1. Given a hotel in the list, when it is open, then I see its check-in, check-out, phone, reservation number, address and note.
2. Given a field that I left empty, when the hotel is open, then I see a dash, or nothing in the case of the note.
3. Given several hotels, when I open the list, then the current stay is open, otherwise the next one, otherwise the last one.
4. Given a closed hotel, when I tap it, then it opens and the other one closes.

**Test scenarios:** one hotel, a current stay, only future stays, only past stays, a hotel with only the required fields, a long name and address.

### Story_003: Edit and delete a hotel

As a traveler, I want to change or remove a hotel, so that my trip stays correct when my plans change.

**Depends on:** Story_002

**Acceptance criteria**
1. Given an open hotel, when I tap edit, then I see the form with everything I saved.
2. Given a change, when I save it, then the list shows the new details in the right order.
3. Given a hotel, when I tap "Delete hotel" and then "Cancel", then the hotel is still there.
4. Given a hotel, when I confirm that I want to delete it, then it is gone from the list and the number on the trip is right.
5. Given that deleting fails, when I confirm, then I see an error and the hotel is still there.

**Test scenarios:** change every field, change the dates so that the order changes, cancel, confirm, failing request.

### Story_004: Keep the booking confirmation with the hotel

As a traveler, I want to upload the confirmation of my booking, so that I can show it at the front desk.

**Depends on:** Story_002

**Acceptance criteria**
1. Given the form, when I choose a PDF or image and save the hotel, then the confirmation is below the hotel.
2. Given a hotel without a confirmation, when I tap "Upload" in the list, then I can choose a file without opening the form.
3. Given a confirmation, when I tap it, then it opens large.
4. Given a confirmation, when I upload another file, then the new one replaces it and the old file is deleted.
5. Given a confirmation, when I remove it in the form and save, then the file is deleted.
6. Given another type of file or a file larger than 10 MB, when I choose it, then I see an error and nothing is uploaded.
7. Given a hotel or trip with a confirmation, when I delete it, then the file is deleted too.

**Test scenarios:** PDF, photo 📱, wrong type, file that is too big, replace, remove, delete the hotel, delete the trip, failing upload.

### Story_005: View hotels without internet

As a traveler, I want to see my hotels when I have no internet abroad, so that I can still find the address.

**Depends on:** Story_004

**Acceptance criteria**
1. Given that I opened Home with internet, when I open the app without internet, then I see the hotels of my trips, also when I never opened them before.
2. Given a trip that is not over yet, when I open a confirmation without internet on my phone, then it opens. 📱
3. Given no internet, when I try to save a hotel, then I see "No connection" and nothing changes.
4. Given that I sign out, when someone else signs in on my phone, then nothing of my hotels is left on it.

**Test scenarios:** airplane mode 📱, a hotel that was never opened, saving offline, signing out.

### Story_006: Call the hotel or find the way

As a traveler, I want to tap the phone number or address, so that I can call or navigate without copying them.

**Depends on:** Story_002

**Acceptance criteria**
1. Given a phone number, when I tap it, then my phone offers to call it. 📱
2. Given an address, when I tap it, then the route opens in Apple Maps on iOS and in Google Maps on Android. 📱
3. Given an empty phone number or address, then I cannot tap it.

**Test scenarios:** number with spaces and a country code, address with special characters, empty fields.

## Tracker

| StoryId | Title | Status |
| --- | --- | --- |
| Story_001 | Add a hotel and see it in the list | ReadyForTest |
| Story_002 | See the details of a stay | Done |
| Story_003 | Edit and delete a hotel | Done |
| Story_004 | Keep the booking confirmation with the hotel | ReadyForTest |
| Story_005 | View hotels without internet | ReadyForTest |
| Story_006 | Call the hotel or find the way | ReadyForTest |

These stories still have to be checked on a phone. See [test-results.md](test-results.md).

## Decisions

The developer answered these questions on 27 December 2026.

| Id | Question | Decision |
| --- | --- | --- |
| OQ-1 | Are the check-in and check-out times required? | No, only the dates |
| OQ-2 | Which hotel is open when the list opens? | The current stay, otherwise the next one, otherwise the last one |
| OQ-3 | The design shows a note, but the form has no field for it. Do we add one? | Yes, an optional "Note" field |
| OQ-4 | Can a hotel be outside the dates of the trip? | No. A night before you leave also belongs to the trip, so the trip has to start earlier |
| OQ-5 | Can you tap the phone number and address? | Yes, to call or to get the route in Apple Maps on iOS and Google Maps on Android |
| OQ-6 | What happens with two hotels on the same night? Found while testing | Proposed: warn, but allow it, because a family can be spread over two hotels. To be confirmed by the developer |
