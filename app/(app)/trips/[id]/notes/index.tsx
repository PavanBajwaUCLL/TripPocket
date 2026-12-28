import { router, useLocalSearchParams } from 'expo-router';
import { NoteCard } from '@/components/NoteCard';
import { SectionListScreen } from '@/components/SectionListScreen';
import { useTripSection } from '@/hooks/useTripSection';
import { useNoteStore } from '@/state/useNoteStore';

export default function NotesScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { notesByTrip, loadNotes } = useNoteStore();
  const { trip, error, reload } = useTripSection(id, loadNotes);
  const notes = notesByTrip[id];

  return (
    <SectionListScreen
      title="Notes"
      subtitle={notes?.length ? 'Little things worth remembering' : undefined}
      backLabel={trip?.name ?? 'Trip'}
      onBack={() => router.dismissTo(`/trips/${id}`)}
      addLabel="Add note"
      onAdd={() => router.push(`/trips/${id}/notes/new`)}
      emptyTitle="No notes yet"
      emptyDescription="Write down an address, a door code or a tip, to have it at hand during your trip."
      count={notes?.length}
      error={error}
      onRetry={reload}
    >
      {notes?.map((note) => (
        <NoteCard
          key={note.id}
          note={note}
          onEdit={() => router.push(`/trips/${id}/notes/${note.id}`)}
        />
      ))}
    </SectionListScreen>
  );
}
