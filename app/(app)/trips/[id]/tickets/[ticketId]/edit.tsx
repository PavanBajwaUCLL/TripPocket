import { useRef } from 'react';
import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { DeleteButton } from '@/components/DeleteButton';
import { TicketForm } from '@/components/TicketForm';
import { useTicketStore } from '@/state/useTicketStore';
import { useTripStore } from '@/state/useTripStore';

export default function EditTicketScreen() {
  const { id, ticketId } = useLocalSearchParams<{ id: string; ticketId: string }>();
  const { ticketsByTrip, updateTicket, deleteTicket } = useTicketStore();
  const trip = useTripStore((state) => state.trips?.find((item) => item.id === id));
  const isDeleted = useRef(false);

  const ticket = ticketsByTrip[id]?.find((item) => item.id === ticketId);
  if (ticket === undefined || trip === undefined) {
    // Already on the way to the list after deleting the ticket.
    if (isDeleted.current) return null;
    // The list loads the trip and its tickets.
    return <Redirect href={`/trips/${id}/tickets`} />;
  }

  const goBack = () => router.dismissTo(`/trips/${id}/tickets/${ticketId}`);

  return (
    <TicketForm
      title="Edit ticket"
      backLabel={ticket.name}
      onBack={goBack}
      submitLabel="Save changes"
      trip={trip}
      initialTicket={ticket}
      onSubmit={async (input) => {
        await updateTicket(id, ticketId, input);
        goBack();
      }}
      secondaryAction={
        <DeleteButton
          label="Delete ticket"
          confirmTitle="Delete this ticket?"
          confirmDescription={`${ticket.name} and its files will be removed from your trip. You cannot undo this.`}
          onDelete={async () => {
            isDeleted.current = true;
            await deleteTicket(id, ticketId);
            router.dismissTo(`/trips/${id}/tickets`);
          }}
        />
      }
    />
  );
}
