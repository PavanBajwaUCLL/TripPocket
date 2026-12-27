import { useRef } from 'react';
import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { DeleteButton } from '@/components/DeleteButton';
import { TravelerForm } from '@/components/TravelerForm';
import { useFlightStore } from '@/state/useFlightStore';
import { getJourneyLegs, getPass, getTravelerNames } from '@/utils/flights';

/** Adds a traveler, or edits the one in `name`. */
export default function TravelerScreen() {
  const { id, flightId, name } = useLocalSearchParams<{
    id: string;
    flightId: string;
    name?: string;
  }>();
  const { flightsByTrip, addTraveler, updateTraveler, deleteTraveler } =
    useFlightStore();
  const isLeaving = useRef(false);

  const flight = flightsByTrip[id]?.find((item) => item.id === flightId);
  const names = flight === undefined ? [] : getTravelerNames(flight);
  const isUnknown = name !== undefined && !names.includes(name);
  if (flight === undefined || isUnknown) {
    // Already on the way back after changing the name or removing the traveler.
    if (isLeaving.current) return null;
    // The list loads the flights.
    return <Redirect href={`/trips/${id}/flights`} />;
  }

  const legs = getJourneyLegs(flight);
  const goBack = (traveler?: string) =>
    router.dismissTo({
      pathname: '/trips/[id]/flights/[flightId]',
      params: { id, flightId, ...(traveler !== undefined && { traveler }) },
    });

  return (
    <TravelerForm
      title={name === undefined ? 'Add traveler' : 'Edit traveler'}
      onBack={() => goBack(name)}
      submitLabel={name === undefined ? 'Save traveler' : 'Save changes'}
      legs={legs}
      initialTraveler={{
        name: name ?? '',
        passes: legs.map(({ leg }) => getPass(flight, name, leg)),
      }}
      otherNames={names.filter((other) => other !== name)}
      onSubmit={async (traveler) => {
        if (name === undefined) {
          await addTraveler(id, flightId, traveler);
        } else {
          isLeaving.current = true;
          await updateTraveler(id, flightId, name, traveler);
        }
        goBack(traveler.name);
      }}
      secondaryAction={
        // A flight always has at least one traveler.
        name !== undefined &&
        names.length > 1 && (
          <DeleteButton
            label="Remove traveler"
            confirmTitle={`Remove ${name}?`}
            confirmDescription="The seat and boarding pass on this flight will be deleted. You cannot undo this."
            onDelete={async () => {
              isLeaving.current = true;
              await deleteTraveler(id, flightId, name);
              goBack();
            }}
          />
        )
      }
    />
  );
}
