import { router, useLocalSearchParams } from 'expo-router';
import { NoteForm } from '@/components/NoteForm';
import { useNoteStore } from '@/state/useNoteStore';

export default function NewNoteScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const createNote = useNoteStore((state) => state.createNote);

  return (
    <NoteForm
      title="Add note"
      submitLabel="Save note"
      onBack={() => router.dismissTo(`/trips/${id}/notes`)}
      onSubmit={(note) => createNote(id, note)}
    />
  );
}
