import { StyleSheet, View } from 'react-native';
import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { FormError } from '@/components/auth/FormError';
import { BoardingPassCard } from '@/components/BoardingPassCard';
import { DetailScreen } from '@/components/DetailScreen';
import { EditButton } from '@/components/EditButton';
import { StyledButton } from '@/components/StyledButton';
import { TravelerTabs } from '@/components/TravelerTabs';
import { useAction } from '@/hooks/useAction';
import { useBackToTimeline } from '@/hooks/useBackToTimeline';
import { getDataErrorMessage } from '@/services';
import { useFlightStore } from '@/state/useFlightStore';
import { useTripStore } from '@/state/useTripStore';
import { spacing } from '@/theme';
import { getJourneyLegs, getPass, getTravelerNames } from '@/utils/flights';
import { pickFile } from '@/utils/pickFile';

export default function BoardingPassScreen() {
  // `leg` is 0 for the first flight, 1 for the flight after the first stop.
  const { id, flightId, leg = '0', traveler } = useLocalSearchParams<{
    id: string;
    flightId: string;
    leg?: string;
    traveler?: string;
  }>();
  const trip = useTripStore((state) => state.trips?.find((item) => item.id === id));
  const { flightsByTrip, updateTraveler } = useFlightStore();
  const { isLoading, error, run } = useAction(getDataErrorMessage);
  const { backLabel, onBack } = useBackToTimeline(
    trip === undefined ? 'Flights' : `${trip.name} · Flights`,
    () => router.dismissTo(`/trips/${id}/flights`),
  );

  const flights = flightsByTrip[id] ?? [];
  const legs = flights.flatMap(getJourneyLegs);
  const index = legs.findIndex(
    (item) => item.flightId === flightId && item.leg === Number(leg),
  );
  const flight = flights.find((item) => item.id === flightId);
  // The list loads the flights.
  if (index === -1 || flight === undefined) {
    return <Redirect href={`/trips/${id}/flights`} />;
  }
  const current = legs[index];
  const next = legs[index + 1];
  const names = getTravelerNames(flight);
  const name = names.find((item) => item === traveler) ?? names[0];
  const pass = getPass(flight, name, current.leg);
  const uploadLabel =
    pass.file === null ? 'Upload boarding pass' : 'Replace boarding pass';

  const upload = () =>
    run(async () => {
      const file = await pickFile(uploadLabel);
      if (!file) return;
      const passes = getJourneyLegs(flight).map((item) => {
        const saved = getPass(flight, name, item.leg);
        return item.leg === current.leg ? { ...saved, file } : saved;
      });
      await updateTraveler(id, flightId, name, { name, passes });
    });

  const openTraveler = (selected?: string) =>
    router.push({
      pathname: '/trips/[id]/flights/[flightId]/traveler',
      params: { id, flightId, ...(selected !== undefined && { name: selected }) },
    });

  return (
    <DetailScreen
      title="Boarding pass"
      backLabel={backLabel}
      onBack={onBack}
      action={
        <EditButton
          accessibilityLabel="Edit flight"
          onPress={() => router.push(`/trips/${id}/flights/${flightId}/edit`)}
        />
      }
      footer={
        <View style={styles.footer}>
          <StyledButton
            label={uploadLabel}
            icon="push-outline"
            variant={pass.file === null ? 'primary' : 'secondary'}
            onPress={upload}
            isLoading={isLoading}
            testID="upload-button"
          />
          {next !== undefined && (
            <StyledButton
              label="Show next flight"
              variant="outline"
              onPress={() =>
                router.replace({
                  pathname: '/trips/[id]/flights/[flightId]',
                  params: {
                    id,
                    flightId: next.flightId,
                    leg: next.leg,
                    traveler: name,
                  },
                })
              }
              testID="next-flight-button"
            />
          )}
        </View>
      }
    >
      <TravelerTabs
        names={names}
        selected={name}
        onSelect={(selected) => router.setParams({ traveler: selected })}
        onEdit={() => openTraveler(name)}
        onAdd={() => openTraveler()}
      />
      <BoardingPassCard leg={current} seat={pass.seat} file={pass.file} />
      <FormError message={error} />
    </DetailScreen>
  );
}

const styles = StyleSheet.create({
  footer: { gap: spacing.md },
});
