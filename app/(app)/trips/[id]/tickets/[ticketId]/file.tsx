import { useRef } from 'react';
import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { DeleteButton } from '@/components/DeleteButton';
import { TicketFileForm } from '@/components/TicketFileForm';
import { useTicketStore } from '@/state/useTicketStore';
import { getFileLabel } from '@/utils/tickets';

/** Adds a file to a ticket, or edits the one with the id in `file`. */
export default function TicketFileScreen() {
  const { id, ticketId, file: fileId } = useLocalSearchParams<{
    id: string;
    ticketId: string;
    file?: string;
  }>();
  const { ticketsByTrip, addFile, updateFile, deleteFile } = useTicketStore();
  const isDeleted = useRef(false);

  const ticket = ticketsByTrip[id]?.find((item) => item.id === ticketId);
  const ticketFile = ticket?.files.find((item) => item.id === fileId);
  if (ticket === undefined || (fileId !== undefined && ticketFile === undefined)) {
    // Already on the way back after removing the file.
    if (isDeleted.current) return null;
    // The list loads the tickets.
    return <Redirect href={`/trips/${id}/tickets`} />;
  }

  const goBack = (selected?: string) =>
    router.dismissTo({
      pathname: '/trips/[id]/tickets/[ticketId]',
      params: { id, ticketId, ...(selected !== undefined && { file: selected }) },
    });

  return (
    <TicketFileForm
      title={ticketFile === undefined ? 'Add file' : 'Edit file'}
      backLabel={ticket.name}
      onBack={() => goBack(fileId)}
      submitLabel={ticketFile === undefined ? 'Save file' : 'Save changes'}
      initialFile={ticketFile}
      otherNames={ticket.files
        .filter((item) => item !== ticketFile)
        .map((item) => item.name)}
      onSubmit={async (input) => {
        if (ticketFile === undefined) {
          const { files } = await addFile(id, ticketId, input);
          goBack(files.at(-1)?.id);
        } else {
          await updateFile(id, ticketId, ticketFile, input);
          goBack(ticketFile.id);
        }
      }}
      secondaryAction={
        ticketFile && (
          <DeleteButton
            label="Remove file"
            confirmTitle={`Remove ${getFileLabel(ticket.files, ticketFile)}?`}
            confirmDescription="The file will be deleted. The ticket stays in your trip."
            onDelete={async () => {
              isDeleted.current = true;
              await deleteFile(id, ticketId, ticketFile);
              goBack();
            }}
          />
        )
      }
    />
  );
}
