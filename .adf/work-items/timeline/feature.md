# Timeline

**Status:** approved by the developer
**Sources:** the screens "Timeline / Day", "Timeline / All" and "Timeline / Free day" in the Figma design, which replace the first Timeline screen, and the Add to Timeline and Edit Timeline Item screens, `docs/idea.md`, and the way documents collect the files of all bookings

## Goal

Every section of a trip shows its own bookings, but during a trip travelers ask one question: what happens today? The timeline shows the whole trip day by day. Flights, hotels and tickets are on it by themselves, and travelers add their own plans in between, such as a walk or dinner with friends.

## Scope

**In scope**
- All flights, hotels and tickets of a trip in order of date and time, without adding them again.
- Showing one day at a time, or all days together.
- Add, edit and delete own plans.
- View the timeline without internet.

**Out of scope**
- Notifications, a map, and travel times between places.
- Copying the timeline to the calendar of the phone.
- Changing the order by dragging.
- The end time of a plan.

## Screens

**Timeline**, opened with the Timeline row on a trip
- The title is "Timeline", with the dates of the trip below it.
- A row with "All" and every day of the trip, such as "Thu 15". A dot means that something is planned. The days scroll sideways, and "All" stays in view.
- One day: the name of the day, "Today" when it is today, and its items with the time on the left.
- All days: every item in order with the date on the left.
- During the trip it opens on today. Before and after the trip it opens on all days.
- An item of a booking has an arrow and opens that booking. An own plan has a pencil and opens the form.
- The "Add to timeline" button is at the bottom.
- Empty: "Nothing planned yet" for the whole trip, and "A free day" with "Sleep in, or plan something fun" for one day. Loading: grey placeholders. Error: a message with "Try again".

**Add to timeline**
- Title, date, time and notes. The "Save" button is at the bottom.

**Edit item**
- The same form, with "Save" and "Delete from timeline".

### Items of bookings

| Booking | On one day | Between all days | Opens |
| --- | --- | --- | --- |
| Each flight of a journey | "Brussels → Doha", with the airline | "Brussels → Doha", with the time | Boarding pass |
| Hotel, at check-in and check-out | "Check-in", with the name of the hotel | "Check-in Tokyo Central Hotel", with the time | Hotels |
| Transport with a route | "Tokyo → Kyoto", with its name | "Tokyo → Kyoto", with the time and name | Ticket |
| Other tickets | Name of the ticket | Name of the ticket, with the time | Ticket |

## Data

| Field | Required | Rules |
| --- | --- | --- |
| Title | Yes | Not only spaces |
| Date | Yes | Within the dates of the trip |
| Time | No | Local time of the place |
| Notes | No | Keeps the lines as typed |

- Only own plans are stored in a new table. The bookings stay in their own tables, and the timeline only shows them.
- A plan belongs to one trip, and only the owner of the trip can see or change it.
- Deleting a trip also deletes its plans.
- The timeline is saved on the phone. Changes need internet.

## Stories

### Story_001: See my trip day by day

As a traveler, I want everything of my trip in order, so that I see at a glance what happens when.

**Depends on:** None

**Acceptance criteria**
1. Given a trip without bookings and plans, when I open the timeline, then I see "Nothing planned yet" and the "Add to timeline" button.
2. Given flights, hotels and tickets, when I open the timeline, then I see all of them on the right day, without adding them again.
3. Given several items on one day, then items without a time come first and the others are in order of time. Between all days, the date is shown once.
4. Given a hotel, then both the check-in and check-out are on the timeline.
5. Given a journey with a stop, then each flight is on the timeline.
6. Given an item of a booking, when I tap it, then that booking opens. When I go back from there, then I am on the timeline again.
7. Given that I change or delete a booking, when I open the timeline, then it is up to date.
8. Given that loading fails, then I see an error and can try again.

**Test scenarios:** empty trip, one booking of each kind, a flight after midnight, two items at the same time, a ticket without a time, a deleted hotel, failing request.

### Story_002: Look at one day

As a traveler, I want to see only one day, so that I am not distracted by the rest of the trip.

**Depends on:** Story_001

**Acceptance criteria**
1. Given a trip, then every day has a button, and a day with something planned has a dot.
2. Given a day, when I tap its button, then I only see the items of that day. "All" shows everything again.
3. Given a day without anything, when I tap its button, then I see that it is a free day.
4. Given that today is during the trip, when I open the timeline, then I see today. Otherwise I see all days.
5. Given a flight before or after the dates of the trip, then its day has a button too.

**Test scenarios:** a day with and without items, before, during and after the trip, a long trip with many days 📱.

### Story_003: Add my own plans

As a traveler, I want to add plans without a booking, so that my timeline is complete.

**Depends on:** Story_001

**Acceptance criteria**
1. Given an empty form, when I save, then I see which required fields are missing and nothing is saved.
2. Given a date outside the trip, then I see the dates of the trip and cannot save.
3. Given a correctly filled form, when I save, then I return to the timeline and the plan is on the right day and time.
4. Given a plan with notes, when I look at its day, then I see the notes.
5. Given my own plan, when I tap it, then I can change everything I saved. When I change its date, the timeline shows its new day.
6. Given my own plan, when I confirm "Delete from timeline", then it is gone. After "Cancel" it is still there.
7. Given that saving or deleting fails, then I see an error and nothing is lost.
8. Given that a day is open, when I add a plan, then its date is filled in already.

**Test scenarios:** only required fields, all fields, change the date so that the order changes, cancel, confirm, failing request, another account does not see the plan.

### Story_004: View the timeline without internet

As a traveler, I want to see my timeline abroad, so that I always know what is next.

**Depends on:** Story_003

**Acceptance criteria**
1. Given that I opened Home with internet, when I open the timeline without internet, then I see everything, also when I never opened it before.
2. Given no internet, when I save a plan, then I see "No connection" and nothing changes.
3. Given that I sign out, when someone else signs in on my phone, then nothing of my timeline is left on it.

**Test scenarios:** airplane mode 📱, a timeline that was never opened, saving offline, signing out.

## Tracker

| StoryId | Title | Status |
| --- | --- | --- |
| Story_001 | See my trip day by day | ReadyForTest |
| Story_002 | Look at one day | ReadyForTest |
| Story_003 | Add my own plans | ReadyForTest |
| Story_004 | View the timeline without internet | ReadyForTest |

The stories still have to be checked on a phone. See [test-results.md](test-results.md).

## Decisions

The developer decided this on 28 December 2026.

| Id | Question | Decision |
| --- | --- | --- |
| OQ-1 | In the first design, you add flights, hotels and trains to the timeline yourself, with a type and "Link to booking". Do we keep that when bookings appear by themselves? | No, otherwise a flight can be on it twice. The form is only for own plans, without a type and link |
| OQ-2 | The first design has a pencil at every item. What do bookings get? | An arrow, and tapping them opens the booking. Only own plans have a pencil |
| OQ-3 | Is a hotel on the timeline once or twice? | Twice: at check-in and at check-out |
| OQ-4 | One long list, or a timeline for each day? Raised by the developer | A timeline for each day, with "All" for the overview. It was drawn in Figma first |
| OQ-5 | Do days without anything have a place? | Yes, as a free day in the row with days, but not between all days |
