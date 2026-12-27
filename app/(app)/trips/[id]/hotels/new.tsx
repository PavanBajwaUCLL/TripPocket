import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { HotelForm } from '@/components/HotelForm';
import { useHotelStore } from '@/state/useHotelStore';
import { useTripStore } from '@/state/useTripStore';

export default function NewHotelScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { hotelsByTrip, createHotel } = useHotelStore();
  const trip = useTripStore((state) => state.trips?.find((item) => item.id === id));

  // The list loads the trip, and its dates are needed here.
  if (trip === undefined) return <Redirect href={`/trips/${id}/hotels`} />;

  const goBack = () => router.dismissTo(`/trips/${id}/hotels`);

  return (
    <HotelForm
      title="Add hotel"
      onBack={goBack}
      submitLabel="Save hotel"
      trip={trip}
      otherHotels={hotelsByTrip[id] ?? []}
      onSubmit={async (hotel) => {
        await createHotel(id, hotel);
        goBack();
      }}
    />
  );
}
