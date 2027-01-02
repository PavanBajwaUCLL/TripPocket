import { create } from 'zustand';
import {
  createNote as createNoteService,
  deleteNote as deleteNoteService,
  getAllNotes,
  getNotes,
  updateNote as updateNoteService,
} from '../services/noteService';
import type { Note, NoteInput } from '../types/Note';
import { compareNotes } from '../utils/notes';
import { createTripItems, keepTripItems } from './tripItems';
import type { ItemsByTrip } from './tripItems';

interface NoteState {
  /** Notes per trip. A trip is missing until its notes have been loaded. */
  notesByTrip: ItemsByTrip<Note>;
  loadNotes: (tripId: string) => Promise<void>;
  /** Loads the notes of every trip, to have them without internet. */
  loadAllNotes: () => Promise<void>;
  createNote: (tripId: string, note: NoteInput) => Promise<void>;
  updateNote: (tripId: string, id: string, note: NoteInput) => Promise<void>;
  deleteNote: (tripId: string, id: string) => Promise<void>;
}

export const useNoteStore = create<NoteState>((set, get) => {
  const items = createTripItems<Note>({
    name: 'notes',
    getItems: () => get().notesByTrip,
    setItems: (notesByTrip) => set({ notesByTrip }),
    compare: compareNotes,
    fetchItems: getNotes,
    fetchAllItems: getAllNotes,
  });

  return {
    notesByTrip: {},
    loadNotes: items.load,
    loadAllNotes: items.loadAll,
    createNote: async (tripId, input) => {
      items.add(tripId, await createNoteService(tripId, input));
    },
    updateNote: async (tripId, id, input) => {
      items.replace(tripId, await updateNoteService(id, input));
    },
    deleteNote: async (tripId, id) => {
      await deleteNoteService(id);
      items.remove(tripId, id);
    },
  };
});

keepTripItems(useNoteStore, 'notes', (state) => state.notesByTrip, {
  notesByTrip: {},
});
