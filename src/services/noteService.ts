import { supabase } from '../../lib/supabase';
import type { Note, NoteInput } from '../types/Note';
import { requireInternet } from './networkService';

const NOTE_COLUMNS = 'id, title, content, created_at';

interface NoteRow {
  id: string;
  title: string;
  content: string;
  created_at: string;
}

function toNote(row: NoteRow): Note {
  return {
    id: row.id,
    title: row.title,
    content: row.content,
    createdAt: row.created_at,
  };
}

export async function getNotes(tripId: string): Promise<Note[]> {
  await requireInternet();
  const { data, error } = await supabase
    .from('notes')
    .select(NOTE_COLUMNS)
    .eq('trip_id', tripId)
    .returns<NoteRow[]>();
  if (error) throw error;
  return data.map(toNote);
}

/** The notes of every trip of the user, per trip. */
export async function getAllNotes(): Promise<Record<string, Note[]>> {
  await requireInternet();
  const { data, error } = await supabase
    .from('notes')
    .select(`trip_id, ${NOTE_COLUMNS}`)
    .returns<(NoteRow & { trip_id: string })[]>();
  if (error) throw error;
  const notesByTrip: Record<string, Note[]> = {};
  data.forEach((row) => {
    (notesByTrip[row.trip_id] ??= []).push(toNote(row));
  });
  return notesByTrip;
}

export async function createNote(
  tripId: string,
  { title, content }: NoteInput,
): Promise<Note> {
  await requireInternet();
  const { data, error } = await supabase
    .from('notes')
    .insert({ trip_id: tripId, title, content })
    .select(NOTE_COLUMNS)
    .single<NoteRow>();
  if (error) throw error;
  return toNote(data);
}

export async function updateNote(
  id: string,
  { title, content }: NoteInput,
): Promise<Note> {
  await requireInternet();
  const { data, error } = await supabase
    .from('notes')
    .update({ title, content })
    .eq('id', id)
    .select(NOTE_COLUMNS)
    .single<NoteRow>();
  if (error) throw error;
  return toNote(data);
}

export async function deleteNote(id: string): Promise<void> {
  await requireInternet();
  const { error } = await supabase.from('notes').delete().eq('id', id);
  if (error) throw error;
}
