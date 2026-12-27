import { useRef } from 'react';
import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { DeleteButton } from '@/components/DeleteButton';
import { FlightForm } from '@/components/FlightForm';
import { useFlightStore } from '@/state/useFlightStore';
import { getFlightTitle } from '@/utils/flights';

export default function EditFlightScreen() {
  const { id, flightId } = useLocalSearchParams<{ id: string; flightId: string }>();
  const { flightsByTrip, updateFlight, deleteFlight } = useFlightStore();
  const isDeleted = useRef(false);

  const flight = flightsByTrip[id]?.find((item) => item.id === flightId);
  if (flight === undefined) {
    // Already on the way to the list after deleting the flight.
    if (isDeleted.current) return null;
    // The list loads the flights.
    return <Redirect href={`/trips/${id}/flights`} />;
  }

  const goBack = () => router.dismissTo(`/trips/${id}/flights/${flightId}`);

  return (
    <FlightForm
      title="Edit flight"
      backLabel="Boarding pass"
      onBack={goBack}
      initialFlight={flight}
      submitLabel="Save changes"
      onSubmit={async (input) => {
        await updateFlight(id, flightId, input);
        goBack();
      }}
      secondaryAction={
        <DeleteButton
          label="Delete flight"
          confirmTitle="Delete this flight?"
          confirmDescription={`${getFlightTitle(flight)} will be removed from your trip. You cannot undo this.`}
          onDelete={async () => {
            isDeleted.current = true;
            await deleteFlight(id, flightId);
            router.dismissTo(`/trips/${id}/flights`);
          }}
        />
      }
    />
  );
}
