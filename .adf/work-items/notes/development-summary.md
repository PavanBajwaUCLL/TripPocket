# Development summary: notes

All four stories of [feature.md](feature.md) are built. The migration has to run in Supabase before the app works, because the list of trips also counts the notes.

## Changes per story

| Story | What changed | Main files |
| --- | --- | --- |
| Story_001 | Table with Row Level Security, list, form, number on the trip | `20261228160000_create_notes_table.sql`, `noteService.ts`, `useNoteStore.ts`, `NoteCard.tsx`, `NoteForm.tsx`, `notes/index.tsx`, `notes/new.tsx` |
| Story_002 | Edit screen with a delete button | `notes/[noteId].tsx`, `NoteForm.tsx` |
| Story_003 | Question before leaving a changed note | `useLeaveWarning.ts`, `NoteForm.tsx` |
| Story_004 | Notes are saved on the device when Home opens | `saveForOffline.ts` |

## Changes to existing code

- `InputField` and `Field` can have several lines.
- `ConfirmDialog` can have another text on its second button.
- `useAfterDismiss.ts` was taken out of `FileSourceSheet.tsx`, because the new question needs it too. The sheet works the same.
- `vercel.json` has the new links.
- No boilerplate component was removed or moved, and there are no new packages.

## Tests for the acceptance criteria

| Story | Covered by |
| --- | --- |
| Story_001 to Story_003 | `cypress/e2e/notes.cy.ts`, with a group for each story |
| Story_001 | Also `src/utils/notes.test.ts`, for the order |
| Story_004 | `cypress/e2e/offline.cy.ts` |

## Technical choices

- The swipe back on iOS is turned off while there are changes, because iOS cannot stop a swipe halfway. The back button shows the question.
- Empty lines and spaces at the end of a note are removed when saving.
- `useLeaveWarning` can also be used in other forms later.

## Known limits

- The question is not shown when you close the app or the tab of the browser.
