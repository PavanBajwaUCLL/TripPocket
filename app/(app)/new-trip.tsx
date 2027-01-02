import { router } from 'expo-router';
import { TripForm } from '@/components/TripForm';
import { useTripStore } from '@/state/useTripStore';

const goHome = () => router.dismissTo('/home');

export default function NewTripScreen() {
  const createTrip = useTripStore((state) => state.createTrip);

  return (
    <TripForm
      title="Create a new trip"
      subtitle="One digital folder for your whole journey"
      backLabel="Your trips"
      onBack={goHome}
      submitLabel="Create trip"
      onSubmit={async (trip) => {
        await createTrip(trip);
        goHome();
      }}
    />
  );
}
