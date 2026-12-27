import { useRef, useState } from 'react';
import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { StyledButton } from '@/components/StyledButton';
import { FormError } from '@/components/auth/FormError';
import { TripForm } from '@/components/TripForm';
import { useAction } from '@/hooks/useAction';
import { getDataErrorMessage } from '@/services';
import { useTripStore } from '@/state/useTripStore';

export default function EditTripScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { trips, updateTrip, deleteTrip } = useTripStore();
  const [isConfirming, setIsConfirming] = useState(false);
  const isDeleted = useRef(false);
  const { isLoading, error, run } = useAction(getDataErrorMessage);

  const trip = trips?.find((item) => item.id === id);
  if (trip === undefined) {
    // Already on the way to Home after deleting the trip.
    if (isDeleted.current) return null;
    // The overview loads the trips, or tells that this trip does not exist.
    return <Redirect href={`/trips/${id}`} />;
  }

  const goBack = () => router.dismissTo(`/trips/${id}`);

  const handleDelete = () => {
    setIsConfirming(false);
    run(async () => {
      isDeleted.current = true;
      await deleteTrip(id);
      router.dismissTo('/home');
    });
  };

  return (
    <>
      <TripForm
        title="Edit trip"
        subtitle="Change the destination or dates"
        backLabel={trip.name}
        onBack={goBack}
        initialTrip={trip}
        submitLabel="Save changes"
        onSubmit={async (input) => {
          await updateTrip(id, input);
          goBack();
        }}
        secondaryAction={
          <>
            <StyledButton
              label="Delete trip"
              icon="trash-outline"
              variant="danger"
              onPress={() => setIsConfirming(true)}
              isLoading={isLoading}
              testID="delete-trip-button"
            />
            <FormError message={error} />
          </>
        }
      />
      <ConfirmDialog
        visible={isConfirming}
        title={`Delete ${trip.name}?`}
        description="All flights, hotels, tickets, documents and notes of this trip will be deleted too. You cannot undo this."
        confirmLabel="Delete trip"
        onConfirm={handleDelete}
        onCancel={() => setIsConfirming(false)}
      />
    </>
  );
}
