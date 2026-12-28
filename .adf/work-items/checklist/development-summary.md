# Development summary: checklist

All four stories of [feature.md](feature.md) are built. The migration has to run in Supabase before the app works, because the list of trips also counts the items.

## Changes per story

| Story | What changed | Main files |
| --- | --- | --- |
| Story_001 | Table with Row Level Security, list, field to add items, suggestions, number on the trip | `20261228150000_create_checklist_items_table.sql`, `checklistService.ts`, `useChecklistStore.ts`, `AddItemField.tsx`, `checklist/index.tsx` |
| Story_002 | Ticking off, with a progress bar | `Checkbox.tsx`, `ProgressBar.tsx`, `useChecklistStore.ts` |
| Story_003 | Screen to change all names at once and delete items | `ChecklistForm.tsx`, `checklist/edit.tsx` |
| Story_004 | Checklists are saved on the device when Home opens | `saveForOffline.ts` |

## Changes to existing code

- `Checkbox` from the boilerplate got the style of the design. Its props still work the same.
- `Field` and `InputField` can hide their label, because the design has no label above "Add an item". Screen readers still read it.
- `Screen` lets you tap a button while the keyboard is open. Before, the first tap only closed the keyboard. This applies to every form.
- `vercel.json` has the new links.
- No boilerplate component was removed or moved, and there are no new packages.

## Tests for the acceptance criteria

| Story | Covered by |
| --- | --- |
| Story_001 to Story_003 | `cypress/e2e/checklist.cy.ts`, with a group for each story |
| Story_001 and Story_002 | Also `src/utils/checklist.test.ts`, for the order, the number of done items and the names |
| Story_004 | `cypress/e2e/offline.cy.ts` |

## Technical choices

- A tick is shown immediately, and undone when saving fails. A second tap on the same item waits until the first one is saved.
- Editing is a separate screen, so the back button of Android and the swipe of iOS go back to the list.
- The database numbers the items itself, which keeps them in the order they were added.
- The app checks that a name is only once on the list. The database does not.
- Deleting items asks for no confirmation, because nothing is deleted until you tap "Save changes".

## Known limits

- New names are saved before items are deleted. When only the deleting fails, the new names are saved already. Saving again finishes the rest.
