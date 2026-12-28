# Documents

**Status:** approved by the developer
**Sources:** the Documents screen in the Figma design, `docs/idea.md`, and the way flights, hotels and tickets keep their files

## Goal

At a counter or entrance, travelers need one file fast, and do not want to think about which part of the app it is in. This feature is the digital travel folder of a trip: every boarding pass, booking confirmation and ticket is in one list by itself. Travelers can also add documents that belong nowhere else, such as a travel insurance or a visa.

## Scope

**In scope**
- One list with all files of flights, hotels and tickets, without adding them again.
- Add, rename, replace and delete other documents.
- Open every document large, also without internet.

**Out of scope**
- Folders, tags and searching.
- Reading the details from a document automatically.
- Sharing or exporting documents.
- A document that belongs to several trips.

## Screens

**Documents**, opened with the Documents row on a trip
- The title is "Documents", with "Your digital travel folder" below it.
- Each document shows an icon, its name, and the kind of file with its section, such as "PDF · Flights". Tapping it opens the file large.
- Two groups: "From your bookings", with "Always in sync with your flights, hotels and tickets", and "Added by you", with "Everything else you want to keep close". Only the second group has a pencil. A group without documents is not shown.
- The "Add document" button is at the bottom.
- Empty: "No documents yet", with a short explanation. Loading: grey placeholders. Error: a message with "Try again".

**Add document** and **Edit document** are not in the design. They use a form with a name and a file, like the other sections.

### Names in the list

| Section | Name | Extra line |
| --- | --- | --- |
| Flights | "Boarding pass Brussels → Doha" | Name of the traveler |
| Hotels | "Reservation Tokyo Central Hotel" | |
| Transport and Tickets | Name of the ticket, such as "Shinkansen" | Name of the file, when there are several |
| Added by you | The name that you chose | |

## Data

| Field | Required | Rules |
| --- | --- | --- |
| Name | Yes | Not only spaces |
| File | Yes | One PDF or image of at most 10 MB |

- Only documents that you add here are stored in a new table. The other files stay with their flight, hotel or ticket, and the list only shows them. No file is stored twice.
- A document belongs to one trip, and only the owner of the trip can see or change it.
- Deleting a document or trip also deletes its file.
- The list is saved on the phone, and so are the files of trips that are not over yet. Changes need internet.

## Stories

### Story_001: See all files of a trip in one place

As a traveler, I want every file of my trip in one list, so that I do not have to remember where it is.

**Depends on:** None

**Acceptance criteria**
1. Given a trip without files, when I open Documents, then I see "No documents yet" and the "Add document" button.
2. Given files at flights, hotels and tickets, when I open Documents, then I see all of them, in the order flights, hotels, transport, tickets.
3. Given several travelers or files, when I look at the list, then I see which one belongs to whom.
4. Given a document, when I tap it, then the file opens large.
5. Given that I add, replace or delete a file in another section, when I open Documents, then the list is up to date.
6. Given a trip with files, when I open the trip, then the Documents row shows how many there are.
7. Given that loading fails, then I see an error and can try again.

**Test scenarios:** no files, a file in each section, a flight with a stop and two travelers, a ticket with two files, a deleted hotel, failing request.

### Story_002: Add other documents

As a traveler, I want to add documents that belong nowhere else, so that my travel folder is complete.

**Depends on:** Story_001

**Acceptance criteria**
1. Given the form, when I save without a name or file, then I see what is missing and nothing is saved.
2. Given a name and a file, when I save, then the document is under "Added by you".
3. Given another type of file or a file larger than 10 MB, then I see an error and nothing is saved.
4. Given that saving fails, then I see an error, what I typed is still there and no file is left behind.

**Test scenarios:** PDF, photo 📱, camera 📱, empty form, wrong type, file that is too big, failing request, another account does not see the document.

### Story_003: Edit and delete my own documents

As a traveler, I want to change or remove a document, so that my folder stays correct.

**Depends on:** Story_002

**Acceptance criteria**
1. Given a document that I added here, when I tap the pencil, then I can change its name and replace its file.
2. Given a new file, when I save, then the old file is deleted.
3. Given a document, when I tap "Delete document" and then "Cancel", then it is still there. When I confirm, then it is gone with its file.
4. Given a file of a flight, hotel or ticket, then it is under "From your bookings" without a pencil, and I read that it comes from my flights, hotels and tickets.

**Test scenarios:** rename, replace, cancel, confirm, delete the trip, failing request.

### Story_004: Open documents without internet

As a traveler, I want to open my documents abroad, so that I always have them with me.

**Depends on:** Story_003

**Acceptance criteria**
1. Given that I opened Home with internet, when I open Documents without internet, then I see the whole list, also when I never opened it before.
2. Given a trip that is not over yet, when I tap a document without internet on my phone, then it opens. 📱
3. Given no internet, when I save a document, then I see "No connection" and nothing changes.
4. Given that I sign out, when someone else signs in on my phone, then nothing of my documents is left on it.

**Test scenarios:** airplane mode 📱, a list that was never opened, saving offline, signing out.

## Tracker

| StoryId | Title | Status |
| --- | --- | --- |
| Story_001 | See all files of a trip in one place | ReadyForTest |
| Story_002 | Add other documents | ReadyForTest |
| Story_003 | Edit and delete my own documents | ReadyForTest |
| Story_004 | Open documents without internet | ReadyForTest |

The stories still have to be checked on a phone. See [test-results.md](test-results.md).

## Decisions

The developer answered these questions on 28 December 2026.

| Id | Question | Decision |
| --- | --- | --- |
| OQ-1 | Do files of flights, hotels and tickets appear by themselves? | Yes, this is the most important part. They are not stored twice |
| OQ-2 | What is "Add document" for, if the other files are there already? | For documents that belong nowhere else, such as a travel insurance or visa |
| OQ-3 | Can you change or delete every file from this list? | Only the documents that you added here. The list makes a clear difference between both kinds, so nobody wonders why a pencil is missing |
| OQ-4 | The design shows "QR · Tickets". Do we show that? | No, "PDF" or "Image", because the app does not know whether a file has a QR code, a barcode or neither |
