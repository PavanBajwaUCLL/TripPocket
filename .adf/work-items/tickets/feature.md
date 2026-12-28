# Transport and tickets

**Status:** approved by the developer
**Sources:** the Transport & Tickets, Add Ticket, Ticket and Change QR code screens in the Figma design, `docs/idea.md`, and the way flights and hotels work in the app

## Goal

Travelers buy train tickets, museum tickets and reservations on many websites, and each one sends its own ticket. Some have a QR code, others a barcode, and some only text. At the entrance they have to search their email while people wait behind them. With this feature they keep every ticket of a trip in one list, and one tap shows it large enough to scan or read, also without internet.

## Scope

**In scope**
- A list of the tickets of a trip, split into transport and other tickets.
- Add, edit and delete a ticket.
- Upload, show, change and remove the files of a ticket: a QR code, a barcode or a normal ticket.
- View tickets and files without internet.

**Out of scope**
- Buying tickets, prices, and train times or delays.
- Checking whether a ticket is valid.
- Reading the details from an uploaded ticket automatically.
- Tickets on the timeline and in the travel folder. Those screens are separate features on the roadmap.

## Screens

**Transport & tickets**, opened with the Transport or Tickets tile on a trip
- Two groups: "Transport" and "Tickets & reservations". A group without tickets is not shown.
- Each ticket shows an icon, its name, its date, and its time or "1 file". A trip from one place to another also shows the route, such as "Tokyo → Kyoto".
- The "Add ticket" button is at the bottom.
- Empty: "No tickets yet", with a short explanation. Loading: grey placeholders. Error: a message with "Try again".

**Add ticket**, opened with "Add ticket"
- A choice of type at the top, then name, date, time and reservation number, and the "Upload ticket file" box.
- The "Save ticket" button is at the bottom.

**Ticket**, opened by tapping a ticket
- The name with the date and time, the file with "Show this at the entrance", and the details below it.
- The buttons "Change file" and "Edit details". The pencil at the top does the same as "Edit details".
- Without a file, the box invites you to upload one.

**Change file**, a sheet over the ticket
- "Upload from photos", "Scan with camera", "Choose a file" and "Remove current file".

**Edit ticket** is not in the design. It uses the same form as "Add ticket", with "Save changes" and "Delete ticket", like flights and hotels.

## Data

| Field | Required | Rules |
| --- | --- | --- |
| Type | Yes | Transport, Museum, Event or Other |
| Name | Yes | Not only spaces |
| Date | Yes | Within the dates of the trip |
| Time | No | Local time of the place |
| From and to | No | Only for transport. Fill in both or none |
| Reservation number | No | |
| Files | No | PDFs or images of at most 10 MB each, with an optional name for each file |

- Tickets get their own table, like every section of a trip. The files of a ticket are in a second table, like the boarding passes of a flight.
- A ticket belongs to one trip, and only the owner of the trip can see or change it.
- Deleting a ticket also deletes its files. Deleting a trip also deletes its tickets and their files.
- Tickets are saved on the phone, and so are the files of trips that are not over yet. Changes need internet.

## Stories

### Story_001: Add a ticket and see it in the list

As a traveler, I want to save my tickets and reservations, so that I know what I booked and when.

**Depends on:** None

**Acceptance criteria**
1. Given a trip without tickets, when I open Transport & tickets, then I see "No tickets yet" and the "Add ticket" button.
2. Given an empty form, when I tap "Save ticket", then I see which required fields are missing and nothing is saved.
3. Given a date outside the trip, when I choose it, then I see the dates of the trip and cannot save.
4. Given a correctly filled form, when I save it, then I return to the list and see the ticket in the right group.
5. Given several tickets, when I open the list, then each group is in order of date and time.
6. Given the type Transport, when I fill in the form, then I can add from and to, and the list shows the route.
7. Given only one of from and to, when I tap "Save ticket", then I see an error at the empty field.
8. Given a trip with tickets, when I open the trip, then the Transport and Tickets tiles show how many there are.
9. Given that saving fails, when I tap "Save ticket", then I see an error and what I typed is still there.

**Test scenarios:** first ticket, one of each type, only one group, two tickets on the same day with and without a time, empty form, date outside the trip, only a from, failing request, another account does not see the ticket.

### Story_002: Show a ticket with its file

As a traveler, I want to open a ticket and show its file, so that I get through the entrance quickly.

**Depends on:** Story_001

**Acceptance criteria**
1. Given the form, when I choose an image or PDF and save the ticket, then the list shows "1 file" at a ticket without a time.
2. Given a ticket with a file, when I tap it in the list, then I see the file large, with the details below it.
3. Given a file, when I tap it, then it fills the screen.
4. Given a ticket without a file, when I open it, then I can upload one from there.
5. Given a detail that I left empty, when I open the ticket, then I see a dash.
6. Given another type of file or a file larger than 10 MB, when I choose it, then I see an error and nothing is uploaded.

**Test scenarios:** image, PDF, photo 📱, no file, wrong type, file that is too big, a long name, failing upload.

### Story_003: Change or remove a file

As a traveler, I want to replace a file, so that I never show an old one.

**Depends on:** Story_002

**Acceptance criteria**
1. Given a ticket, when I tap "Change file", then I see the four choices of the sheet.
2. Given a file, when I choose a photo or file, then the new one replaces it and the old file is deleted.
3. Given "Scan with camera", when I take a picture of the ticket, then that picture becomes the file. 📱
4. Given that I do not allow the camera, when I tap "Scan with camera", then I read how to allow it and can still choose a file. 📱
5. Given "Remove current file", when I confirm, then the file is deleted and the ticket stays.
6. Given that changing fails, then I see an error and the old file is still there.

**Test scenarios:** photo 📱, camera 📱, camera not allowed 📱, file, remove, cancel, close the sheet, failing upload.

### Story_004: Edit and delete a ticket

As a traveler, I want to change or remove a ticket, so that my trip stays correct when my plans change.

**Depends on:** Story_002

**Acceptance criteria**
1. Given a ticket, when I tap "Edit details", then I see the form with everything I saved.
2. Given another type, when I save it, then the ticket moves to the right group.
3. Given a transport ticket with a route, when I change it to another type and save, then the route is gone.
4. Given a ticket, when I tap "Delete ticket" and then "Cancel", then the ticket is still there.
5. Given a ticket, when I confirm that I want to delete it, then the ticket and its files are gone and the number on the trip is right.
6. Given that deleting fails, when I confirm, then I see an error and the ticket is still there.

**Test scenarios:** change every field, change the type both ways, cancel, confirm, delete the trip, failing request.

### Story_005: Keep several files with one ticket

As a parent, I want the files of my whole family with one ticket, so that I do not have to add the same visit four times.

**Depends on:** Story_003

**Acceptance criteria**
1. Given a ticket with a file, when I add another one, then I can switch between them, like the travelers on a boarding pass.
2. Given several files, when I add one, then I can give it a name, such as "Mila". Without a name it is called "Ticket 2".
3. Given several files, when I change or remove one, then the others stay the same.

**Test scenarios:** one file, four files, with and without a name, remove the first and the last one.

### Story_006: View tickets without internet

As a traveler, I want to show my tickets when I have no internet abroad, so that I always get in.

**Depends on:** Story_005

**Acceptance criteria**
1. Given that I opened Home with internet, when I open the app without internet, then I see the tickets of my trips, also when I never opened them before.
2. Given a trip that is not over yet, when I open a ticket without internet on my phone, then I see all its files. 📱
3. Given no internet, when I try to save a ticket, then I see "No connection" and nothing changes.
4. Given that I sign out, when someone else signs in on my phone, then nothing of my tickets is left on it.

**Test scenarios:** airplane mode 📱, a ticket that was never opened, several files, saving offline, signing out.

## Tracker

| StoryId | Title | Status |
| --- | --- | --- |
| Story_001 | Add a ticket and see it in the list | ReadyForTest |
| Story_002 | Show a ticket with its file | ReadyForTest |
| Story_003 | Change or remove a file | ReadyForTest |
| Story_004 | Edit and delete a ticket | ReadyForTest |
| Story_005 | Keep several files with one ticket | ReadyForTest |
| Story_006 | View tickets without internet | ReadyForTest |

The stories still have to be checked on a phone. See [test-results.md](test-results.md).

## Decisions

The developer approved these answers on 28 December 2026.

| Id | Question | Decision |
| --- | --- | --- |
| OQ-1 | The list in the design shows "Tokyo → Kyoto", but the form has no fields for it. Do we add them? | Yes, "From" and "To", only for transport and not required |
| OQ-2 | With the types Train, Museum, Event and Other, a bus or ferry would end up under "Tickets & reservations". Do we change that? | Yes, "Train" becomes "Transport" |
| OQ-3 | Can one ticket have several QR codes, for example for a family? The design shows one | Yes, like the travelers on a boarding pass |
| OQ-4 | What does "Scan with camera" do? | It takes a picture of the code and saves that, because reading the code and drawing it again does not work for every kind of ticket |
| OQ-5 | Which fields are required, and can a ticket be outside the dates of the trip? | Only type, name and date, and the date is within the trip, like hotels |
| OQ-6 | A ticket can also have a barcode, or no code at all. What do we call the upload? Raised by the developer after the first version | "Ticket file", in the app, the code and the database. It replaces "QR code" from the design |
