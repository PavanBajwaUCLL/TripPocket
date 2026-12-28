import { StyleSheet, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { DocumentRow } from '@/components/DocumentRow';
import { Text } from '@/components/primitives';
import { SectionListScreen } from '@/components/SectionListScreen';
import { useTripSection } from '@/hooks/useTripSection';
import { loadTravelFolder, useDocumentStore } from '@/state/useDocumentStore';
import { useFlightStore } from '@/state/useFlightStore';
import { useHotelStore } from '@/state/useHotelStore';
import { useTicketStore } from '@/state/useTicketStore';
import { colors, spacing } from '@/theme';
import type { BookingDocument } from '@/types';
import { getBookingDocuments, getFileKind } from '@/utils/documents';

const SECTION_ICONS = {
  Flights: 'paper-plane-outline',
  Hotels: 'bed-outline',
  Transport: 'train-outline',
  Tickets: 'ticket-outline',
} as const satisfies Record<BookingDocument['section'], string>;

export default function DocumentsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { trip, error, reload } = useTripSection(id, loadTravelFolder);
  const added = useDocumentStore((state) => state.documentsByTrip[id]);
  const flights = useFlightStore((state) => state.flightsByTrip[id]);
  const hotels = useHotelStore((state) => state.hotelsByTrip[id]);
  const tickets = useTicketStore((state) => state.ticketsByTrip[id]);

  const isLoaded = added && flights && hotels && tickets;
  const booked = isLoaded ? getBookingDocuments(flights, hotels, tickets) : [];

  return (
    <SectionListScreen
      title="Documents"
      subtitle="Your digital travel folder"
      backLabel={trip?.name ?? 'Trip'}
      onBack={() => router.dismissTo(`/trips/${id}`)}
      addLabel="Add document"
      onAdd={() => router.push(`/trips/${id}/documents/new`)}
      emptyTitle="No documents yet"
      emptyDescription="Your boarding passes, reservations and tickets show up here on their own. Travel insurance or a visa? Keep it here too."
      count={isLoaded && booked.length + added.length}
      error={error}
      onRetry={reload}
    >
      {booked.length > 0 && (
        <GroupTitle
          title="From your bookings"
          description="Always in sync with your flights, hotels and tickets"
        />
      )}
      {booked.map((document) => (
        <DocumentRow
          key={document.id}
          icon={SECTION_ICONS[document.section]}
          name={document.name}
          description={`${getFileKind(document.file)} · ${document.section}`}
          detail={document.detail}
          path={document.file}
        />
      ))}
      {isLoaded && added.length > 0 && (
        <GroupTitle
          title="Added by you"
          description="Everything else you want to keep close"
        />
      )}
      {isLoaded &&
        added.map((document) => (
          <DocumentRow
            key={document.id}
            icon="document-outline"
            name={document.name}
            description={getFileKind(document.file)}
            path={document.file}
            onEdit={() => router.push(`/trips/${id}/documents/${document.id}`)}
          />
        ))}
    </SectionListScreen>
  );
}

function GroupTitle({ title, description }: { title: string; description: string }) {
  return (
    <View style={styles.group}>
      <Text size="section" weight="extrabold">
        {title}
      </Text>
      <Text size="bodyTight" color={colors.muted}>
        {description}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  group: { gap: spacing.hairline, marginTop: spacing.xs },
});
