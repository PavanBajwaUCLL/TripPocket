import { useCallback } from 'react';
import { StyleSheet, View } from 'react-native';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FormError } from '@/components/auth/FormError';
import { DetailScreen } from '@/components/DetailScreen';
import { LoadingScreen } from '@/components/LoadingScreen';
import { OfflineNotice } from '@/components/OfflineNotice';
import { Screen, Stack } from '@/components/primitives';
import { StyledButton } from '@/components/StyledButton';
import { TripHeader } from '@/components/TripHeader';
import { TripSectionCard } from '@/components/TripSectionCard';
import { useAction } from '@/hooks/useAction';
import { useIsOffline } from '@/hooks/useIsOffline';
import { getDataErrorMessage } from '@/services';
import { useTripStore } from '@/state/useTripStore';
import { colors, spacing } from '@/theme';
import type { TripItemType } from '@/types';
import { formatCount } from '@/utils/trips';

const goHome = () => router.dismissTo('/home');

export default function TripScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { trips, loadTrips } = useTripStore();
  const { error, run } = useAction(getDataErrorMessage);
  const isOffline = useIsOffline();
  const insets = useSafeAreaInsets();

  useFocusEffect(
    useCallback(() => {
      run(loadTrips);
      // Also loads the latest version when the internet is back.
    }, [isOffline, loadTrips, run]),
  );

  const trip = trips?.find((item) => item.id === id);

  if (trip === undefined) {
    if (trips === null && error === undefined) return <LoadingScreen />;
    return (
      <DetailScreen
        backLabel="Your trips"
        title={trips === null ? 'We couldn’t load your trip' : 'This trip is gone'}
        subtitle={trips === null ? error : 'It may have been deleted on another device.'}
        onBack={goHome}
      >
        {trips === null && (
          <StyledButton
            label="Try again"
            variant="secondary"
            onPress={() => run(loadTrips)}
          />
        )}
      </DetailScreen>
    );
  }

  const describe = (type: TripItemType, singular: string) => {
    const count = trip.itemCounts[type] ?? 0;
    return count === 0 ? `No ${singular}s yet` : formatCount(count, singular);
  };

  // Both tiles are on the same screen in the design.
  const openTickets = () => router.push(`/trips/${id}/tickets`);

  return (
    <Screen padding="none" backgroundColor={colors.white}>
      <StatusBar style="light" />
      <TripHeader
        trip={trip}
        onBack={goHome}
        onEdit={() => router.push(`/trips/${id}/edit`)}
      />
      <View
        style={[
          styles.content,
          { paddingBottom: Math.max(spacing.lg, insets.bottom) },
        ]}
      >
        <Stack gap="md">
          <OfflineNotice />
          <FormError message={error} />
          <View style={styles.tiles}>
            <TripSectionCard
              variant="tile"
              icon="paper-plane-outline"
              title="Flights"
              subtitle={describe('flight', 'flight')}
              onPress={() => router.push(`/trips/${id}/flights`)}
            />
            <TripSectionCard
              variant="tile"
              icon="bed-outline"
              title="Hotels"
              subtitle={describe('hotel', 'hotel')}
              onPress={() => router.push(`/trips/${id}/hotels`)}
            />
          </View>
          <View style={styles.tiles}>
            <TripSectionCard
              variant="tile"
              icon="train-outline"
              title="Transport"
              subtitle={describe('transport', 'ride')}
              onPress={openTickets}
            />
            <TripSectionCard
              variant="tile"
              icon="ticket-outline"
              title="Tickets"
              subtitle={describe('ticket', 'ticket')}
              onPress={openTickets}
            />
          </View>
          <View style={styles.tiles}>
            <TripSectionCard
              variant="tile"
              icon="checkmark"
              title="Checklist"
              subtitle={describe('checklist', 'item')}
              onPress={() => router.push(`/trips/${id}/checklist`)}
            />
            <TripSectionCard
              variant="tile"
              icon="document-text-outline"
              title="Notes"
              subtitle={describe('note', 'note')}
              onPress={() => router.push(`/trips/${id}/notes`)}
            />
          </View>
          <TripSectionCard
            variant="row"
            icon="document-outline"
            title="Documents"
            subtitle="Passes, reservations, tickets"
            count={trip.itemCounts.document}
            onPress={() => router.push(`/trips/${id}/documents`)}
          />
          <TripSectionCard
            variant="row"
            icon="calendar-outline"
            title="Timeline"
            subtitle="Your trip day by day"
            onPress={() => router.push(`/trips/${id}/timeline`)}
          />
        </Stack>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: spacing.lg, paddingTop: spacing.md },
  tiles: { flexDirection: 'row', gap: 12 },
});
