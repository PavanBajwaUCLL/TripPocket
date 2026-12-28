import { router, useLocalSearchParams } from 'expo-router';
import { DocumentForm } from '@/components/DocumentForm';
import { useDocumentStore } from '@/state/useDocumentStore';

export default function NewDocumentScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const createDocument = useDocumentStore((state) => state.createDocument);

  const goBack = () => router.dismissTo(`/trips/${id}/documents`);

  return (
    <DocumentForm
      title="Add document"
      onBack={goBack}
      submitLabel="Save document"
      onSubmit={async (document) => {
        await createDocument(id, document);
        goBack();
      }}
    />
  );
}
