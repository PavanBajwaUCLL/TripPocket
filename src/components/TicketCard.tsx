import { StyleSheet, View } from 'react-native';
import { Detail } from './Detail';
import { FilePreview } from './FilePreview';
import { FormRow } from './FormRow';
import { colors, spacing } from '../theme';
import type { Ticket } from '../types';
import { formatDate } from '../utils/date';
import { getTypeLabel } from '../utils/tickets';

interface TicketCardProps {
  ticket: Ticket;
  /** Path of the file to show, null when there is none yet. */
  file: string | null;
}

/** A ticket with one of its files. */
export function TicketCard({ ticket, file }: TicketCardProps) {
  return (
    <View style={styles.card} testID="ticket-card">
      <FilePreview
        path={file}
        emptyIcon="ticket-outline"
        emptyLabel="Your ticket appears here"
        openLabel={
          file?.endsWith('.pdf') ? 'Open ticket' : 'Show this at the entrance'
        }
      />
      <View style={styles.line} />
      <FormRow>
        <Detail label="Reservation no." value={ticket.reservationNumber} />
        <Detail label="Type" value={getTypeLabel(ticket.type)} />
      </FormRow>
      {ticket.from !== '' && (
        <FormRow>
          <Detail label="From" value={ticket.from} numberOfLines={2} />
          <Detail label="To" value={ticket.to} numberOfLines={2} />
        </FormRow>
      )}
      <FormRow>
        <Detail label="Date" value={formatDate(ticket.date)} />
        <Detail label="Time" value={ticket.time ?? ''} />
      </FormRow>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.white,
    borderColor: colors.border,
    borderRadius: 24,
    borderWidth: 1,
    gap: spacing.cozy,
    padding: 20,
  },
  line: { backgroundColor: colors.border, height: 2 },
});
