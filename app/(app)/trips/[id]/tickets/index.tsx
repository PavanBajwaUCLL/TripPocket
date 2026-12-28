import { Fragment } from 'react';
import { router, useLocalSearchParams } from 'expo-router';
import { ItemRow } from '@/components/ItemRow';
import { Text } from '@/components/primitives';
import { SectionListScreen } from '@/components/SectionListScreen';
import { useTripSection } from '@/hooks/useTripSection';
import { useTicketStore } from '@/state/useTicketStore';
import { getTicketGroups, getTicketRoute, getTicketSummary } from '@/utils/tickets';

export default function TicketsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { ticketsByTrip, loadTickets } = useTicketStore();
  const { trip, error, reload } = useTripSection(id, loadTickets);
  const tickets = ticketsByTrip[id];

  return (
    <SectionListScreen
      title="Transport & tickets"
      backLabel={trip?.name ?? 'Trip'}
      onBack={() => router.dismissTo(`/trips/${id}`)}
      addLabel="Add ticket"
      onAdd={() => router.push(`/trips/${id}/tickets/new`)}
      emptyTitle="No tickets yet"
      emptyDescription="Add your train tickets, museums and reservations to have them at hand."
      count={tickets?.length}
      error={error}
      onRetry={reload}
    >
      {getTicketGroups(tickets ?? []).map((group) => (
        <Fragment key={group.title}>
          <Text weight="extrabold">{group.title}</Text>
          {group.tickets.map((ticket) => (
            <ItemRow
              key={ticket.id}
              icon={ticket.type === 'transport' ? 'train-outline' : 'ticket-outline'}
              title={ticket.name}
              subtitle={getTicketSummary(ticket)}
              badge={getTicketRoute(ticket)}
              onPress={() => router.push(`/trips/${id}/tickets/${ticket.id}`)}
              testID="ticket-row"
            />
          ))}
        </Fragment>
      ))}
    </SectionListScreen>
  );
}
