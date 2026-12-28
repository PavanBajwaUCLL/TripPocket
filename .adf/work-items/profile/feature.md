# Profile

**Status:** approved by the developer
**Sources:** the Profile screen in the Figma design and `docs/idea.md`

## Goal

Travelers want to manage their own account: change their name or password, find help, and delete everything when they stop using the app. Every row in the profile leads somewhere.

## Scope

**In scope**
- Change your name and password.
- Delete your account with everything in it.
- Short answers to common questions, and a way to contact the developer.

**Out of scope**
- Changing your email address, because that needs a confirmation by email.
- A profile photo.
- Face ID, notifications and other languages. See the decisions.

## Screens

**Profile**, the second tab
- Your initials, name and email address.
- Rows for Account details, Privacy & security, Help & support and Sign out.

**Account details**
- Your name, which you can change, and your email address, which you cannot change.

**Privacy & security**
- "Change password" opens a form with a new password and its repetition.
- "Delete account" at the bottom.

**Help & support**
- Questions that show a short answer after a tap, and a button to send an email.

## Data

| What | Where | Rules |
| --- | --- | --- |
| Name | Supabase Auth and the table `users` | Not only spaces |
| Password | Supabase Auth | The same rules as for signing up |

- Deleting an account also deletes the trips, everything in them and all files.
- A user can only delete their own account. The database checks this.

## Stories

### Story_001: Change my name and password

As a traveler, I want to manage my account, so that my details are right.

**Depends on:** None

**Acceptance criteria**
1. Given my account, when I open Account details, then I see my name and email address.
2. Given a new name, when I save it, then I see it at Home and in my profile, also after signing in again.
3. Given an empty name, when I save, then I see an error and nothing is saved.
4. Given a password that breaks the rules or two different passwords, when I save, then I see what is wrong.
5. Given a valid new password, when I save it, then I read that it is changed and I stay signed in. After that, I can only sign in with the new one.
6. Given that saving fails, then I see an error and what I typed is still there.

**Test scenarios:** new name, only spaces, short password, different passwords, the current password again, failing request.

### Story_002: Delete my account

As a traveler, I want to delete my account, so that nothing of me is left when I stop using the app.

**Depends on:** Story_001

**Acceptance criteria**
1. Given my account, when I tap "Delete account", then I read what will be deleted and have to confirm.
2. Given "Cancel", then nothing has changed.
3. Given that I confirm, then my account, trips and files are gone, and I am back at the sign in screen.
4. Given that I deleted my account, when I sign in again, then that is not possible.
5. Given that it fails, then I see an error, and I still have my account and files.

**Test scenarios:** cancel, confirm, signing in afterwards, failing request, another account still has everything.

### Story_003: Find help

As a traveler, I want an answer to my question, so that I can continue with my trip.

**Depends on:** None

**Acceptance criteria**
1. Given Help & support, when I tap a question, then I see its answer. Tapping it again hides it.
2. Given the email button, when I tap it, then my mail app opens with the right address. 📱
3. Given a phone without a mail app, when I tap the email button, then I read the address. 📱

**Test scenarios:** open and close a question, email button, no mail app.

## Tracker

| StoryId | Title | Status |
| --- | --- | --- |
| Story_001 | Change my name and password | ReadyForTest |
| Story_002 | Delete my account | ReadyForTest |
| Story_003 | Find help | ReadyForTest |

The stories still have to be checked on a phone and with the real database. See [test-results.md](test-results.md).

## Decisions

The developer decided this on 28 December 2026.

| Id | Question | Decision |
| --- | --- | --- |
| OQ-1 | What do we do with the row Notifications? The app has none | Remove the row. A row that does nothing feels unfinished |
| OQ-2 | What do we do with the row Language? The app is only in English | Remove the row, for the same reason |
| OQ-3 | Do we lock the app with Face ID? | No. It cannot be tested in Expo Go, and a problem with it could keep someone out of the app. Taking a picture of a ticket is the native feature |
| OQ-4 | Can you delete your account? It is not in the design | Yes. The [App Store requires it](https://developer.apple.com/support/offering-account-deletion-in-your-app) for apps in which you can create an account |
| OQ-5 | Which address do we use for Help & support? | The address in the README |
