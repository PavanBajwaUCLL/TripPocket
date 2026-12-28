import { Fragment, useCallback, useState } from 'react';
import { Image, InteractionManager, Pressable, StyleSheet } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { FormError } from '@/components/auth/FormError';
import { OfflineNotice } from '@/components/OfflineNotice';
import { EmptyState, Row, Skeleton, Stack, Text } from '@/components/primitives';
import { StyledButton } from '@/components/StyledButton';
import { TabScreen } from '@/components/TabScreen';
import { TripCard } from '@/components/TripCard';
import { useAction } from '@/hooks/useAction';
import { useIsOffline } from '@/hooks/useIsOffline';
import { getDataErrorMessage } from '@/services';
import { saveForOffline } from '@/state/saveForOffline';
import { useAuthStore } from '@/state/useAuthStore';
import { useTripStore } from '@/state/useTripStore';
import { colors } from '@/theme';
import type { Trip } from '@/types';
import { formatDateRange } from '@/utils/date';
import { getIllustration } from '@/utils/illustrations';
import { formatCount, getTripChips, getTripPhase } from '@/utils/trips';
import type { TripPhase } from '@/utils/trips';

const SECTIONS: { phase: TripPhase; title: string; status: string }[] = [
  { phase: 'active', title: 'Active', status: 'Active' },
  { phase: 'upcoming', title: 'Upcoming', status: 'Planned' },
  { phase: 'past', title: 'Past', status: 'Completed' },
];

function TripList({ trips }: { trips: Trip[] }) {
  if (trips.length === 0) {
    return (
      <EmptyState
        title="No trips yet"
        description="Create your first trip to keep all your tickets, hotels and documents together."
        action={
          <StyledButton
            label="Create a trip"
            onPress={() => router.push('/new-trip')}
            testID="first-trip-button"
          />
        }
      />
    );
  }

  return SECTIONS.map(({ phase, title, status }) => {
    const sectionTrips = trips.filter((trip) => getTripPhase(trip) === phase);
    if (sectionTrips.length === 0) return null;
    // Trips are sorted by start date. The most recent past trip comes first.
    if (phase === 'past') sectionTrips.reverse();

    return (
      <Fragment key={phase}>
        <Row justify="space-between">
          <Text size="section" weight="extrabold">
            {title}
          </Text>
          <Text size="sm" color={colors.muted}>
            {formatCount(sectionTrips.length, 'trip')}
          </Text>
        </Row>
        {sectionTrips.map((trip) => {
          const card = {
            name: trip.name,
            dates: formatDateRange(trip.startDate, trip.endDate),
            illustration: getIllustration(trip.id),
            onPress: () => router.push(`/trips/${trip.id}`),
          };
          return phase === 'active' ? (
            <TripCard
              key={trip.id}
              variant="featured"
              chips={getTripChips(trip)}
              {...card}
            />
          ) : (
            <TripCard key={trip.id} variant="compact" status={status} {...card} />
          );
        })}
      </Fragment>
    );
  });
}

export default function HomeScreen() {
  const name = useAuthStore((state) => state.user?.name);
  const { trips, loadTrips } = useTripStore();
  const isOffline = useIsOffline();
  const { isLoading, error, run } = useAction(getDataErrorMessage);
  const [isRefreshing, setIsRefreshing] = useState(false);

  useFocusEffect(
    useCallback(() => {
      run(loadTrips).then(() => {
        if (isOffline) return;
        // Waits for the animation between the screens.
        InteractionManager.runAfterInteractions(() => {
          saveForOffline();
        });
      });
    }, [isOffline, loadTrips, run]),
  );

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await run(loadTrips);
    setIsRefreshing(false);
  };

  return (
    <TabScreen active="trips" isRefreshing={isRefreshing} onRefresh={handleRefresh}>
      <Row justify="space-between">
        <Stack gap="hairline">
          <Text size="bodyTight" color={colors.muted}>
            {name ? `Hello, ${name}` : 'Hello'}
          </Text>
          <Text size="title" weight="extrabold">
            Your trips
          </Text>
        </Stack>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Profile"
          onPress={() => router.navigate('/profile')}
          style={({ pressed }) => [
            styles.profileButton,
            pressed && styles.pressed,
          ]}
        >
          <Image
            source={require('../../assets/images/icons/user-active.png')}
            style={styles.profileIcon}
          />
        </Pressable>
      </Row>

      <OfflineNotice />
      <FormError message={error} />
      {trips !== null && <TripList trips={trips} />}
      {trips === null && isLoading && (
        <>
          <Skeleton height={210} borderRadius={24} />
          <Skeleton height={104} borderRadius={20} />
        </>
      )}
      {trips === null && error !== undefined && (
        <StyledButton
          label="Try again"
          variant="secondary"
          onPress={() => run(loadTrips)}
        />
      )}
    </TabScreen>
  );
}

const styles = StyleSheet.create({
  profileButton: {
    alignItems: 'center',
    backgroundColor: colors.primarySoft,
    borderRadius: 22,
    height: 44,
    justifyContent: 'center',
    width: 44,
  },
  pressed: { opacity: 0.6 },
  profileIcon: { height: 22, width: 22 },
});
