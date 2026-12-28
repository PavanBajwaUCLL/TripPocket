import type { ChecklistItem } from '../types/ChecklistItem';

export const SUGGESTED_ITEMS = [
  'Passport',
  'Wallet',
  'Phone',
  'Charger',
  'Power bank',
  'Travel insurance',
];

/** In the order they were added. Ticking off an item does not move it. */
export function compareChecklistItems(a: ChecklistItem, b: ChecklistItem): number {
  return a.position - b.position;
}

export function countDone(items: ChecklistItem[]): number {
  return items.filter((item) => item.isDone).length;
}

/** "Before you leave · 4 of 6 done" */
export function getChecklistSummary(items: ChecklistItem[]): string {
  const summary = 'Before you leave';
  return items.length === 0
    ? summary
    : `${summary} · ${countDone(items)} of ${items.length} done`;
}

/** What is wrong with a name. "Phone" and "phone " are the same item. */
export function getItemNameError(name: string, otherNames: string[]): string | undefined {
  const toKey = (value: string) => value.trim().toLowerCase();
  if (toKey(name) === '') return 'Give this item a name.';
  return otherNames.some((other) => toKey(other) === toKey(name))
    ? 'This is on your list already.'
    : undefined;
}
