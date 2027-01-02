import { describe, expect, it } from 'vitest';
import type { Note } from '../types';
import { compareNotes } from './notes';

const createNote = (id: string, createdAt: string): Note => ({
  id,
  title: id,
  content: '',
  createdAt,
});

describe('compareNotes', () => {
  it('keeps the order in which notes were added', () => {
    const notes = [
      createNote('third', '2027-01-02T08:00:00.000000+00:00'),
      createNote('second', '2027-01-01T08:00:00.000002+00:00'),
      createNote('first', '2027-01-01T08:00:00.000001+00:00'),
    ];
    expect(notes.sort(compareNotes).map(({ id }) => id)).toEqual([
      'first',
      'second',
      'third',
    ]);
  });
});
