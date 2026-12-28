import { useState } from 'react';
import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { FileField } from '@/components/FileField';
import { TicketForm } from '@/components/TicketForm';
import { useTicketStore } from '@/state/useTicketStore';
import { useTripStore } from '@/state/useTripStore';
import type { PickedFile } from '@/types';

export default function NewTicketScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const createTicket = useTicketStore((state) => state.createTicket);
  const trip = useTripStore((state) => state.trips?.find((item) => item.id === id));
  const [file, setFile] = useState<PickedFile | null>(null);

  // The list loads the trip, and its dates are needed here.
  if (trip === undefined) return <Redirect href={`/trips/${id}/tickets`} />;

  const goBack = () => router.dismissTo(`/trips/${id}/tickets`);

  return (
    <TicketForm
      title="Add ticket"
      backLabel="Transport & tickets"
      onBack={goBack}
      submitLabel="Save ticket"
      trip={trip}
      onSubmit={async (ticket) => {
        await createTicket(id, ticket, file);
        goBack();
      }}
    >
      <FileField
        name="ticket file"
        hint="Photo or PDF of your ticket"
        icon="ticket-outline"
        withCamera
        value={file}
        onChange={setFile}
        testID="file"
      />
    </TicketForm>
  );
}
