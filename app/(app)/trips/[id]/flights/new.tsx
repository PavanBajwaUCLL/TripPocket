import { router, useLocalSearchParams } from 'expo-router';
import { FlightForm } from '@/components/FlightForm';
import { useAuthStore } from '@/state/useAuthStore';
import { useFlightStore } from '@/state/useFlightStore';
import { useTripStore } from '@/state/useTripStore';

export default function NewFlightScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const createFlight = useFlightStore((state) => state.createFlight);
  const trip = useTripStore((state) => state.trips?.find((item) => item.id === id));

  // The account owner is the first traveler. Others are added on the flight itself.
  const name = useAuthStore((state) => state.user?.name) || 'Me';

  const goBack = () => router.dismissTo(`/trips/${id}/flights`);

  return (
    <FlightForm
      title="Add flight"
      onBack={goBack}
      submitLabel="Save flight"
      tripStartDate={trip?.startDate}
      onSubmit={async (flight, passes) => {
        await createFlight(id, flight, { name, passes });
        goBack();
      }}
    />
  );
}
