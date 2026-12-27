import { router, useLocalSearchParams } from 'expo-router';
import { ItemRow } from '@/components/ItemRow';
import { SectionListScreen } from '@/components/SectionListScreen';
import { useTripSection } from '@/hooks/useTripSection';
import { useFlightStore } from '@/state/useFlightStore';
import {
  getFlightSummary,
  getFlightTitle,
  getRoute,
  getPassLabel,
  getStopsSummary,
} from '@/utils/flights';

export default function FlightsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { flightsByTrip, loadFlights } = useFlightStore();
  const { trip, error, reload } = useTripSection(id, loadFlights);
  const flights = flightsByTrip[id];

  return (
    <SectionListScreen
      title="Flights"
      subtitle={flights && getRoute(flights)}
      backLabel={trip?.name ?? 'Trip'}
      onBack={() => router.dismissTo(`/trips/${id}`)}
      addLabel="Add flight"
      onAdd={() => router.push(`/trips/${id}/flights/new`)}
      emptyTitle="No flights yet"
      emptyDescription="Add your flights to have the times, seat and booking reference at hand."
      count={flights?.length}
      error={error}
      onRetry={reload}
    >
      {flights?.map((flight) => (
        <ItemRow
          key={flight.id}
          icon="paper-plane-outline"
          title={getFlightTitle(flight)}
          subtitle={getFlightSummary(flight)}
          detail={getStopsSummary(flight)}
          badge={getPassLabel(flight)}
          onPress={() => router.push(`/trips/${id}/flights/${flight.id}`)}
          testID="flight-row"
        />
      ))}
    </SectionListScreen>
  );
}
