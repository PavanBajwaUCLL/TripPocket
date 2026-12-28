# Checklist

**Status:** approved by the developer
**Sources:** the Checklist screen in the Figma design, `docs/idea.md`, and the way the other sections of a trip work in the app

## Goal

Travelers keep what they still have to pack or arrange in their head or on a paper that gets lost. With this feature every trip has its own checklist, so they see at a glance what is done and what is left before they leave.

## Scope

**In scope**
- One checklist for each trip.
- Add an item and tick it off.
- Rename and delete an item.
- View the checklist without internet.

**Out of scope**
- Several lists for one trip, categories, amounts and due dates.
- Notifications.
- Sharing a list, or copying it to another trip.
- Changing the order of the items.

## Screens

**Checklist**, opened with the Checklist tile on a trip
- The title is "Checklist", with "Before you leave · 4 of 6 done" and a progress bar below it.
- Each item has a box to tick off and its name. A ticked item is grey.
- Below the items is the field "Add an item" with a plus button.
- Empty: "Nothing on your list yet", with a short explanation and the button "Add suggestions". Loading: grey placeholders. Error: a message with "Try again".

**Edit checklist**, opened with the pencil
- Each item becomes a text field with a delete button.
- "Save changes" and "Cancel" are at the bottom.

## Data

| Field | Required | Rules |
| --- | --- | --- |
| Name | Yes | Not only spaces, and only once on the list |
| Done | Yes | No until the traveler ticks the item off |

- The checklist gets its own table, like every section of a trip.
- An item belongs to one trip, and only the owner of the trip can see or change it.
- Deleting a trip also deletes its checklist.
- The checklist is saved on the phone. Changes need internet.

## Stories

### Story_001: Add items and see what is left

As a traveler, I want to make a list for my trip, so that I do not forget anything.

**Depends on:** None

**Acceptance criteria**
1. Given a trip without items, when I open the checklist, then I see "Nothing on your list yet", the button "Add suggestions" and the field to add an item.
2. Given a name, when I tap the plus button or the return key, then the item is at the bottom of the list and the field is empty again.
3. Given an empty field or only spaces, when I tap the plus button, then nothing is added.
4. Given a name that is on the list already, when I add it, then I see an error and it is not added twice.
5. Given an empty list, when I tap "Add suggestions", then Passport, Wallet, Phone, Charger, Power bank and Travel insurance are on the list.
6. Given that adding fails, then I see an error and what I typed is still there.
7. Given a trip with items, when I open the trip, then the Checklist tile shows how many there are.

**Test scenarios:** first item, plus button, return key, only spaces, the same name with other capitals, suggestions, failing request, another account does not see the items.

### Story_002: Tick off an item

As a traveler, I want to tick off what is done, so that I see what is left.

**Depends on:** Story_001

**Acceptance criteria**
1. Given an item, when I tap it, then it is ticked off immediately. Tapping it again undoes this.
2. Given a change, then the number of done items and the progress bar are right.
3. Given ticked items, when I open the checklist again, then they are still ticked and in the same place.
4. Given that saving fails, then the box goes back and I see an error.

**Test scenarios:** tick, undo, all items done, tapping quickly on several items, failing request.

### Story_003: Rename and delete items

As a traveler, I want to change my list, so that it fits this trip.

**Depends on:** Story_002

**Acceptance criteria**
1. Given items, when I tap the pencil, then I can change every name and delete items.
2. Given changes, when I tap "Save changes", then the list shows them, and ticked items are still ticked.
3. Given changes, when I tap "Cancel", then nothing has changed.
4. Given an empty name or the same name twice, when I save, then I see an error at that item and nothing is saved.
5. Given that saving fails, then I see an error and my changes are still in the fields.
6. Given an empty list, then there is no pencil.

**Test scenarios:** rename, delete one, delete all, both together, cancel, empty name, the same name twice, failing request.

### Story_004: View the checklist without internet

As a traveler, I want to see my list everywhere, so that I can also check it on the way.

**Depends on:** Story_003

**Acceptance criteria**
1. Given that I opened Home with internet, when I open the app without internet, then I see the checklists of my trips, also when I never opened them before.
2. Given no internet, when I tick off or add an item, then I see "No connection" and nothing changes.
3. Given that I sign out, when someone else signs in on my phone, then nothing of my checklist is left on it.

**Test scenarios:** airplane mode 📱, a list that was never opened, ticking off offline, signing out.

## Tracker

| StoryId | Title | Status |
| --- | --- | --- |
| Story_001 | Add items and see what is left | ReadyForTest |
| Story_002 | Tick off an item | ReadyForTest |
| Story_003 | Rename and delete items | ReadyForTest |
| Story_004 | View the checklist without internet | ReadyForTest |

The stories still have to be checked on a phone. See [test-results.md](test-results.md).

## Decisions

The developer approved these answers on 28 December 2026.

| Id | Question | Decision |
| --- | --- | --- |
| OQ-1 | Does a new trip start with the items from the design? | No, the list starts empty with the button "Add suggestions", which adds them in one tap |
| OQ-2 | The design has a pencil, but no screen for it. What does it do? | It opens the list for editing: change names, delete items, then "Save changes" or "Cancel" |
| OQ-3 | Can you tick off items without internet? | No, changes need internet everywhere in the app. You can view the list |
| OQ-4 | Do ticked items move to the bottom? | No, every item stays in its place, so nothing jumps while you tap |
| OQ-5 | Is the text "A reminder only: no passport details are stored" from the design needed? | No, the app never asks for passport details |
