import type { Note } from '../types/Note';

/** In the order they were added, so a note stays in its place after a change. */
export function compareNotes(a: Note, b: Note): number {
  return a.createdAt.localeCompare(b.createdAt);
}
