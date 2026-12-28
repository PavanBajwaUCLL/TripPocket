import { useRef } from 'react';
import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { NoteForm } from '@/components/NoteForm';
import { useNoteStore } from '@/state/useNoteStore';

export default function EditNoteScreen() {
  const { id, noteId } = useLocalSearchParams<{ id: string; noteId: string }>();
  const { notesByTrip, updateNote, deleteNote } = useNoteStore();
  const isDeleted = useRef(false);

  const note = notesByTrip[id]?.find((item) => item.id === noteId);
  if (note === undefined) {
    // Already on the way to the list after deleting the note.
    if (isDeleted.current) return null;
    // The list loads the notes.
    return <Redirect href={`/trips/${id}/notes`} />;
  }

  return (
    <NoteForm
      title="Edit note"
      submitLabel="Save changes"
      initialNote={note}
      onBack={() => router.dismissTo(`/trips/${id}/notes`)}
      onSubmit={(input) => updateNote(id, noteId, input)}
      onDelete={async () => {
        isDeleted.current = true;
        await deleteNote(id, noteId);
      }}
    />
  );
}
