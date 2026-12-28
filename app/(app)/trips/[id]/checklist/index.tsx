import { router, useLocalSearchParams } from 'expo-router';
import { AddItemField } from '@/components/AddItemField';
import { FormError } from '@/components/auth/FormError';
import { DetailScreen } from '@/components/DetailScreen';
import { EditButton } from '@/components/EditButton';
import { Checkbox, EmptyState, Skeleton } from '@/components/primitives';
import { ProgressBar } from '@/components/ProgressBar';
import { SwipeToDelete } from '@/components/SwipeToDelete';
import { StyledButton } from '@/components/StyledButton';
import { useAction } from '@/hooks/useAction';
import { useToast } from '@/hooks/useToast';
import { useTripSection } from '@/hooks/useTripSection';
import { getDataErrorMessage } from '@/services';
import { useChecklistStore } from '@/state/useChecklistStore';
import { countDone, getChecklistSummary, SUGGESTED_ITEMS } from '@/utils/checklist';
import { tap } from '@/utils/haptics';

export default function ChecklistScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { checklistsByTrip, loadChecklist, addItems, toggleItem, deleteItem } =
    useChecklistStore();
  const { trip, error, reload } = useTripSection(id, loadChecklist);
  const { toast, showToast } = useToast();
  const showError = (cause: unknown) => showToast(getDataErrorMessage(cause));
  const suggest = useAction(getDataErrorMessage);

  const items = checklistsByTrip[id];
  const summary = getChecklistSummary(items ?? []);

  return (
    <DetailScreen
      title="Checklist"
      subtitle={summary}
      backLabel={trip?.name ?? 'Trip'}
      onBack={() => router.dismissTo(`/trips/${id}`)}
      toast={toast}
      action={
        items !== undefined &&
        items.length > 0 && (
          <EditButton
            accessibilityLabel="Edit checklist"
            onPress={() => router.push(`/trips/${id}/checklist/edit`)}
          />
        )
      }
    >
      <FormError message={error ?? suggest.error} />
      {items === undefined && error === undefined && (
        <>
          <Skeleton height={56} borderRadius={18} />
          <Skeleton height={56} borderRadius={18} />
        </>
      )}
      {items === undefined && error !== undefined && (
        <StyledButton label="Try again" variant="secondary" onPress={reload} />
      )}
      {items !== undefined && (
        <>
          {items.length > 0 && (
            <ProgressBar label={summary} value={countDone(items)} max={items.length} />
          )}
          {items.length === 0 && (
            <EmptyState
              title="Nothing on your list yet"
              description="Add what you want to pack or arrange, or start with our suggestions."
              action={
                <StyledButton
                  label="Add suggestions"
                  variant="secondary"
                  onPress={() => suggest.run(() => addItems(id, SUGGESTED_ITEMS))}
                  isLoading={suggest.isLoading}
                  testID="suggestions-button"
                />
              }
            />
          )}
          {items.map((item) => (
            <SwipeToDelete
              key={item.id}
              name={item.name}
              onDelete={() => {
                tap();
                deleteItem(id, item).catch(showError);
              }}
            >
              <Checkbox
                label={item.name}
                checked={item.isDone}
                onChange={() => {
                  tap();
                  toggleItem(id, item).catch(showError);
                }}
                testID="checklist-item"
              />
            </SwipeToDelete>
          ))}
          <AddItemField
            names={items.map((item) => item.name)}
            onAdd={(name) => addItems(id, [name])}
          />
        </>
      )}
    </DetailScreen>
  );
}
