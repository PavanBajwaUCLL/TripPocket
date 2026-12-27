import { router, useLocalSearchParams } from 'expo-router';
import { FlightForm } from '@/components/FlightForm';
import { useFlightStore } from '@/state/useFlightStore';
import { useTripStore } from '@/state/useTripStore';

export default function NewFlightScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const createFlight = useFlightStore((state) => state.createFlight);
  const trip = useTripStore((state) => state.trips?.find((item) => item.id === id));

  const goBack = () => router.dismissTo(`/trips/${id}/flights`);

  return (
    <FlightForm
      title="Add flight"
      onBack={goBack}
      submitLabel="Save flight"
      tripStartDate={trip?.startDate}
      onSubmit={async (flight) => {
        await createFlight(id, flight);
        goBack();
      }}
    />
  );
}
