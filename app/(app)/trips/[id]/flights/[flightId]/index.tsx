import { StyleSheet, View } from 'react-native';
import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { FormError } from '@/components/auth/FormError';
import { BoardingPassCard } from '@/components/BoardingPassCard';
import { DetailScreen } from '@/components/DetailScreen';
import { EditButton } from '@/components/EditButton';
import { StyledButton } from '@/components/StyledButton';
import { useAction } from '@/hooks/useAction';
import { getDataErrorMessage } from '@/services';
import { useFlightStore } from '@/state/useFlightStore';
import { useTripStore } from '@/state/useTripStore';
import { spacing } from '@/theme';
import { getBoardingPasses, setBoardingPass } from '@/utils/flights';
import { pickFile } from '@/utils/pickFile';

export default function BoardingPassScreen() {
  // `leg` is 0 for the first flight, 1 for the flight after the first stop.
  const { id, flightId, leg = '0' } = useLocalSearchParams<{
    id: string;
    flightId: string;
    leg?: string;
  }>();
  const trip = useTripStore((state) => state.trips?.find((item) => item.id === id));
  const { flightsByTrip, updateFlight } = useFlightStore();
  const { isLoading, error, run } = useAction(getDataErrorMessage);

  const flights = flightsByTrip[id] ?? [];
  const passes = flights.flatMap(getBoardingPasses);
  const index = passes.findIndex(
    (item) => item.flightId === flightId && item.leg === Number(leg),
  );
  const flight = flights.find((item) => item.id === flightId);
  // The list loads the flights.
  if (index === -1 || flight === undefined) {
    return <Redirect href={`/trips/${id}/flights`} />;
  }
  const pass = passes[index];
  const next = passes[index + 1];
  const uploadLabel =
    pass.boardingPass === null ? 'Upload boarding pass' : 'Replace boarding pass';

  const upload = () =>
    run(async () => {
      const file = await pickFile(uploadLabel);
      if (file) {
        await updateFlight(id, flightId, setBoardingPass(flight, pass.leg, file));
      }
    });

  return (
    <DetailScreen
      title="Boarding pass"
      backLabel={trip === undefined ? 'Flights' : `${trip.name} · Flights`}
      onBack={() => router.dismissTo(`/trips/${id}/flights`)}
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
            variant={pass.boardingPass === null ? 'primary' : 'secondary'}
            onPress={upload}
            isLoading={isLoading}
            testID="upload-button"
          />
          {next !== undefined && (
            <StyledButton
              label="Show next flight"
              variant="outline"
              onPress={() =>
                router.replace(
                  `/trips/${id}/flights/${next.flightId}?leg=${next.leg}`,
                )
              }
              testID="next-flight-button"
            />
          )}
        </View>
      }
    >
      <BoardingPassCard pass={pass} />
      <FormError message={error} />
    </DetailScreen>
  );
}

const styles = StyleSheet.create({
  footer: { gap: spacing.md },
});
