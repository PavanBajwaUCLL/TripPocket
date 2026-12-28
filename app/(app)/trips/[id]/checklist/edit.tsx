import { useRef } from 'react';
import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { ChecklistForm } from '@/components/ChecklistForm';
import { useChecklistStore } from '@/state/useChecklistStore';

export default function EditChecklistScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { checklistsByTrip, saveItems } = useChecklistStore();
  const isLeaving = useRef(false);

  const items = checklistsByTrip[id] ?? [];
  if (items.length === 0) {
    // Already on the way back after deleting every item.
    if (isLeaving.current) return null;
    // The list loads the items.
    return <Redirect href={`/trips/${id}/checklist`} />;
  }

  const goBack = () => router.dismissTo(`/trips/${id}/checklist`);

  return (
    <ChecklistForm
      initialItems={items}
      onCancel={goBack}
      onSubmit={async (edited) => {
        isLeaving.current = true;
        await saveItems(id, edited);
        goBack();
      }}
    />
  );
}
