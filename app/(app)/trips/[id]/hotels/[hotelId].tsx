import { useRef } from 'react';
import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { DeleteButton } from '@/components/DeleteButton';
import { HotelForm } from '@/components/HotelForm';
import { useHotelStore } from '@/state/useHotelStore';
import { useTripStore } from '@/state/useTripStore';

export default function EditHotelScreen() {
  const { id, hotelId } = useLocalSearchParams<{ id: string; hotelId: string }>();
  const { hotelsByTrip, updateHotel, deleteHotel } = useHotelStore();
  const trip = useTripStore((state) => state.trips?.find((item) => item.id === id));
  const isDeleted = useRef(false);

  const hotels = hotelsByTrip[id] ?? [];
  const hotel = hotels.find((item) => item.id === hotelId);
  if (hotel === undefined || trip === undefined) {
    // Already on the way to the list after deleting the hotel.
    if (isDeleted.current) return null;
    // The list loads the trip and its hotels.
    return <Redirect href={`/trips/${id}/hotels`} />;
  }

  const goBack = () => router.dismissTo(`/trips/${id}/hotels`);

  return (
    <HotelForm
      title="Edit hotel"
      onBack={goBack}
      submitLabel="Save changes"
      trip={trip}
      otherHotels={hotels.filter((item) => item.id !== hotelId)}
      initialHotel={hotel}
      onSubmit={async (input) => {
        await updateHotel(id, hotel, input);
        goBack();
      }}
      secondaryAction={
        <DeleteButton
          label="Delete hotel"
          confirmTitle="Delete this hotel?"
          confirmDescription={`${hotel.name} and its confirmation will be removed from your trip. You cannot undo this.`}
          onDelete={async () => {
            isDeleted.current = true;
            await deleteHotel(id, hotel);
            goBack();
          }}
        />
      }
    />
  );
}
