import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { FormError } from '@/components/auth/FormError';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { DetailScreen } from '@/components/DetailScreen';
import { EditableTabs } from '@/components/EditableTabs';
import { EditButton } from '@/components/EditButton';
import { FileSourceSheet } from '@/components/FileSourceSheet';
import { StyledButton } from '@/components/StyledButton';
import { TicketCard } from '@/components/TicketCard';
import { useAction } from '@/hooks/useAction';
import { useBackToTimeline } from '@/hooks/useBackToTimeline';
import { getDataErrorMessage } from '@/services';
import { useTicketStore } from '@/state/useTicketStore';
import { spacing } from '@/theme';
import type { PickedFile } from '@/types';
import { formatMoment } from '@/utils/date';
import { getFileLabel } from '@/utils/tickets';

export default function TicketScreen() {
  // `file` is the id of the file to show. Without it, the first one is shown.
  const { id, ticketId, file: fileId } = useLocalSearchParams<{
    id: string;
    ticketId: string;
    file?: string;
  }>();
  const { ticketsByTrip, addFile, updateFile, deleteFile } = useTicketStore();
  const { isLoading, error, run } = useAction(getDataErrorMessage);
  const { backLabel, onBack } = useBackToTimeline('Tickets', () =>
    router.dismissTo(`/trips/${id}/tickets`),
  );
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const [isConfirming, setIsConfirming] = useState(false);

  const ticket = ticketsByTrip[id]?.find((item) => item.id === ticketId);
  // The list loads the tickets.
  if (ticket === undefined) return <Redirect href={`/trips/${id}/tickets`} />;

  const { files } = ticket;
  const ticketFile = files.find((item) => item.id === fileId) ?? files.at(0);
  const changeLabel = ticketFile === undefined ? 'Upload ticket file' : 'Change file';

  const change = (pick: () => Promise<PickedFile | undefined>) =>
    run(async () => {
      const file = await pick();
      if (!file) return;
      if (ticketFile === undefined) await addFile(id, ticketId, { name: '', file });
      else await updateFile(id, ticketId, ticketFile, { name: ticketFile.name, file });
    });

  const editTicket = () => router.push(`/trips/${id}/tickets/${ticketId}/edit`);
  const openFileForm = (selected?: string) =>
    router.push({
      pathname: '/trips/[id]/tickets/[ticketId]/file',
      params: { id, ticketId, ...(selected !== undefined && { file: selected }) },
    });

  return (
    <DetailScreen
      title={ticket.name}
      subtitle={formatMoment(ticket.date, ticket.time)}
      backLabel={backLabel}
      onBack={onBack}
      action={<EditButton accessibilityLabel="Edit ticket" onPress={editTicket} />}
      footer={
        <View style={styles.footer}>
          <StyledButton
            label={changeLabel}
            icon={ticketFile === undefined ? 'push-outline' : 'swap-horizontal'}
            onPress={() => setIsSheetOpen(true)}
            isLoading={isLoading}
            testID="change-file-button"
          />
          <StyledButton
            label="Edit details"
            icon="pencil-outline"
            variant="outline"
            onPress={editTicket}
            testID="edit-details-button"
          />
        </View>
      }
    >
      {ticketFile !== undefined && (
        <EditableTabs
          tabs={files.map((item) => ({ id: item.id, label: getFileLabel(files, item) }))}
          selectedId={ticketFile.id}
          onSelect={(selected) => router.setParams({ file: selected })}
          onEdit={() => openFileForm(ticketFile.id)}
          addLabel="Add file"
          onAdd={() => openFileForm()}
          tabTestID="file-tab"
          addTestID="add-file-button"
        />
      )}
      <TicketCard ticket={ticket} file={ticketFile?.file ?? null} />
      <FormError message={error} />
      <FileSourceSheet
        title={changeLabel}
        visible={isSheetOpen}
        onClose={() => setIsSheetOpen(false)}
        onChoose={change}
        remove={
          ticketFile && {
            label: 'Remove current file',
            onPress: () => setIsConfirming(true),
          }
        }
      />
      <ConfirmDialog
        visible={isConfirming}
        title="Remove this file?"
        description="The file will be deleted. The ticket stays in your trip."
        confirmLabel="Remove file"
        onConfirm={() => {
          setIsConfirming(false);
          if (ticketFile) run(() => deleteFile(id, ticketId, ticketFile));
        }}
        onCancel={() => setIsConfirming(false)}
      />
    </DetailScreen>
  );
}

const styles = StyleSheet.create({
  footer: { gap: spacing.md },
});
