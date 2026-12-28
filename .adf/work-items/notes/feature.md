# Notes

**Status:** approved by the developer
**Sources:** the Notes and Edit Note screens in the Figma design, `docs/idea.md`, and the way the other sections of a trip work in the app

## Goal

Travelers write down small things in chats, emails and other apps: an address, a door code, a restaurant that a friend recommended. During the trip they cannot find them. With this feature every trip has its own notes, which they can also read without internet.

## Scope

**In scope**
- A list of the notes of a trip.
- Add, edit and delete a note.
- View notes without internet.

**Out of scope**
- Bold text, lists with buttons, photos and other files in a note.
- Searching in notes, folders and pinned notes.
- Sharing a note.

## Screens

**Notes**, opened with the Notes tile on a trip
- The title is "Notes", with "Little things worth remembering" below it.
- Each note shows its title, its whole text with the lines as typed, and a pencil.
- The "Add note" button is at the bottom.
- Empty: "No notes yet", with a short explanation. Loading: grey placeholders. Error: a message with "Try again".

**Edit note**, opened with the pencil
- The fields "Title" and "Note". The second one has room for several lines.
- "Save changes" and "Delete note" are at the bottom.

**Add note** is not in the design. It uses the same form, with "Save note".

## Data

| Field | Required | Rules |
| --- | --- | --- |
| Title | Yes | Not only spaces |
| Note | No | Keeps the lines as typed |

- Notes get their own table, like every section of a trip.
- A note belongs to one trip, and only the owner of the trip can see or change it.
- Deleting a trip also deletes its notes.
- Notes are saved on the phone. Changes need internet.

## Stories

### Story_001: Add a note and see it in the list

As a traveler, I want to write down things for my trip, so that I find them back in one place.

**Depends on:** None

**Acceptance criteria**
1. Given a trip without notes, when I open Notes, then I see "No notes yet" and the "Add note" button.
2. Given an empty title, when I tap "Save note", then I see an error and nothing is saved.
3. Given a title and a text of several lines, when I save, then I return to the list and see the whole text with the same lines.
4. Given several notes, when I open the list, then they are in the order in which I added them.
5. Given that saving fails, then I see an error and what I typed is still there.
6. Given a trip with notes, when I open the trip, then the Notes tile shows how many there are.

**Test scenarios:** first note, only a title, several lines, a long text, empty title, failing request, another account does not see the note.

### Story_002: Edit and delete a note

As a traveler, I want to change or remove a note, so that my notes stay correct.

**Depends on:** Story_001

**Acceptance criteria**
1. Given a note, when I tap its pencil, then I see the form with everything I saved.
2. Given a change, when I save it, then the list shows it in the same place.
3. Given a note, when I tap "Delete note" and then "Cancel", then the note is still there.
4. Given a note, when I confirm that I want to delete it, then it is gone and the number on the trip is right.
5. Given that saving or deleting fails, then I see an error and the note is still there.

**Test scenarios:** change the title, empty the text, cancel, confirm, failing request.

### Story_003: Do not lose what I typed

As a traveler, I want a warning before I leave without saving, so that I do not lose a long note.

**Depends on:** Story_002

**Acceptance criteria**
1. Given text that is not saved, when I go back, then I can choose between "Discard changes" and "Keep editing".
2. Given "Keep editing", then everything I typed is still there.
3. Given no changes, or changes that are saved, when I leave, then I see no question.
4. Given text that is not saved, when I swipe back on iOS, then I stay on the screen. 📱

**Test scenarios:** back button of the app, swipe on iOS 📱, back button on Android 📱, new note, existing note, after saving, after deleting.

### Story_004: View notes without internet

As a traveler, I want to read my notes abroad, so that I always have an address or code at hand.

**Depends on:** Story_002

**Acceptance criteria**
1. Given that I opened Home with internet, when I open the app without internet, then I see the notes of my trips, also when I never opened them before.
2. Given no internet, when I save a note, then I see "No connection" and what I typed is still there.
3. Given that I sign out, when someone else signs in on my phone, then nothing of my notes is left on it.

**Test scenarios:** airplane mode 📱, notes that were never opened, saving offline, signing out.

## Tracker

| StoryId | Title | Status |
| --- | --- | --- |
| Story_001 | Add a note and see it in the list | ReadyForTest |
| Story_002 | Edit and delete a note | ReadyForTest |
| Story_003 | Do not lose what I typed | ReadyForTest |
| Story_004 | View notes without internet | ReadyForTest |

The stories still have to be checked on a phone. See [test-results.md](test-results.md).

## Decisions

The developer approved these answers on 28 December 2026.

| Id | Question | Decision |
| --- | --- | --- |
| OQ-1 | Which fields are required? | Only the title |
| OQ-2 | Does the list show the whole note, or only the first lines? | The whole note, like in the design, so you never have to open the form to read it |
| OQ-3 | In which order are the notes? | The order in which you added them, so a note stays in its place after a change |
| OQ-4 | Do we warn you when you leave without saving? The other forms do not | Yes, only for notes, because a note can be long |
| OQ-5 | The design says "Tap the pencil to edit a note". Do we keep that? | No, that sounds like a manual. The texts in the app are friendly and do not explain buttons |
