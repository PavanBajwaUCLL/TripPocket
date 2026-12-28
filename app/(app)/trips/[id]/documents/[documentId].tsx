import { useRef } from 'react';
import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { DeleteButton } from '@/components/DeleteButton';
import { DocumentForm } from '@/components/DocumentForm';
import { useDocumentStore } from '@/state/useDocumentStore';

export default function EditDocumentScreen() {
  const { id, documentId } = useLocalSearchParams<{ id: string; documentId: string }>();
  const { documentsByTrip, updateDocument, deleteDocument } = useDocumentStore();
  const isDeleted = useRef(false);

  const document = documentsByTrip[id]?.find((item) => item.id === documentId);
  if (document === undefined) {
    // Already on the way to the list after deleting the document.
    if (isDeleted.current) return null;
    // The list loads the documents.
    return <Redirect href={`/trips/${id}/documents`} />;
  }

  const goBack = () => router.dismissTo(`/trips/${id}/documents`);

  return (
    <DocumentForm
      title="Edit document"
      onBack={goBack}
      submitLabel="Save changes"
      initialDocument={document}
      onSubmit={async (input) => {
        await updateDocument(id, document, input);
        goBack();
      }}
      secondaryAction={
        <DeleteButton
          label="Delete document"
          confirmTitle="Delete this document?"
          confirmDescription={`${document.name} will be removed from your trip. You cannot undo this.`}
          onDelete={async () => {
            isDeleted.current = true;
            await deleteDocument(id, document);
            goBack();
          }}
        />
      }
    />
  );
}
