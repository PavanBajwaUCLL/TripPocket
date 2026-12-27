import { Fragment, useState } from 'react';
import { router, useLocalSearchParams } from 'expo-router';
import { FileRow } from '@/components/FileRow';
import { HotelCard } from '@/components/HotelCard';
import { ItemRow } from '@/components/ItemRow';
import { SectionListScreen } from '@/components/SectionListScreen';
import { useAction } from '@/hooks/useAction';
import { useTripSection } from '@/hooks/useTripSection';
import { getDataErrorMessage } from '@/services';
import { useHotelStore } from '@/state/useHotelStore';
import type { Hotel } from '@/types';
import { getCurrentHotel, getHotelSummary } from '@/utils/hotels';
import { pickFile } from '@/utils/pickFile';
import { formatCount } from '@/utils/trips';

export default function HotelsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { hotelsByTrip, loadHotels, updateHotel } = useHotelStore();
  const { trip, error, reload } = useTripSection(id, loadHotels);
  const upload = useAction(getDataErrorMessage);
  const [selectedId, setSelectedId] = useState<string>();

  const hotels = hotelsByTrip[id];
  const openHotel =
    hotels?.find((hotel) => hotel.id === selectedId) ?? getCurrentHotel(hotels ?? []);

  const uploadConfirmation = (hotel: Hotel) =>
    upload.run(async () => {
      const isNew = hotel.confirmation === null;
      const confirmation = await pickFile(`${isNew ? 'Upload' : 'Replace'} confirmation`);
      if (confirmation) await updateHotel(id, hotel, { ...hotel, confirmation });
    });

  return (
    <SectionListScreen
      title="Hotels"
      subtitle={hotels?.length ? formatCount(hotels.length, 'reservation') : undefined}
      backLabel={trip?.name ?? 'Trip'}
      onBack={() => router.dismissTo(`/trips/${id}`)}
      addLabel="Add hotel"
      onAdd={() => router.push(`/trips/${id}/hotels/new`)}
      emptyTitle="No hotels yet"
      emptyDescription="Add your hotels to have the address, check-in time and reservation number at hand."
      count={hotels?.length}
      error={error}
      onRetry={reload}
    >
      {hotels?.map((hotel) =>
        hotel.id === openHotel?.id ? (
          <Fragment key={hotel.id}>
            <HotelCard
              hotel={hotel}
              onEdit={() => router.push(`/trips/${id}/hotels/${hotel.id}`)}
            />
            <FileRow
              title="Booking confirmation"
              path={hotel.confirmation}
              onUpload={() => uploadConfirmation(hotel)}
              isUploading={upload.isLoading}
              uploadError={upload.error}
            />
          </Fragment>
        ) : (
          <ItemRow
            key={hotel.id}
            icon="bed-outline"
            title={hotel.name}
            subtitle={getHotelSummary(hotel)}
            onPress={() => setSelectedId(hotel.id)}
            testID="hotel-row"
          />
        ),
      )}
    </SectionListScreen>
  );
}
