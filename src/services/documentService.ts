import { supabase } from '../../lib/supabase';
import type { TripDocument, TripDocumentInput } from '../types/TripDocument';
import { removeFiles, saveWithFile } from './fileService';
import { requireInternet } from './networkService';

const DOCUMENT_COLUMNS = 'id, name, file_path, created_at';

interface DocumentRow {
  id: string;
  name: string;
  file_path: string;
  created_at: string;
}

function toDocument(row: DocumentRow): TripDocument {
  return {
    id: row.id,
    name: row.name,
    file: row.file_path,
    createdAt: row.created_at,
  };
}

export async function getDocuments(tripId: string): Promise<TripDocument[]> {
  await requireInternet();
  const { data, error } = await supabase
    .from('documents')
    .select(DOCUMENT_COLUMNS)
    .eq('trip_id', tripId)
    .returns<DocumentRow[]>();
  if (error) throw error;
  return data.map(toDocument);
}

/** The documents of every trip of the user, per trip. */
export async function getAllDocuments(): Promise<Record<string, TripDocument[]>> {
  await requireInternet();
  const { data, error } = await supabase
    .from('documents')
    .select(`trip_id, ${DOCUMENT_COLUMNS}`)
    .returns<(DocumentRow & { trip_id: string })[]>();
  if (error) throw error;
  const documentsByTrip: Record<string, TripDocument[]> = {};
  data.forEach((row) => {
    (documentsByTrip[row.trip_id] ??= []).push(toDocument(row));
  });
  return documentsByTrip;
}

export async function createDocument(
  tripId: string,
  { name, file }: TripDocumentInput,
): Promise<TripDocument> {
  await requireInternet();
  return saveWithFile(file, async (path) => {
    const { data, error } = await supabase
      .from('documents')
      .insert({ trip_id: tripId, name, file_path: path })
      .select(DOCUMENT_COLUMNS)
      .single<DocumentRow>();
    if (error) throw error;
    return toDocument(data);
  });
}

/** Changes the name or the file. A file that was replaced is removed. */
export async function updateDocument(
  previous: TripDocument,
  { name, file }: TripDocumentInput,
): Promise<TripDocument> {
  await requireInternet();
  const document = await saveWithFile(file, async (path) => {
    const { data, error } = await supabase
      .from('documents')
      .update({ name, file_path: path })
      .eq('id', previous.id)
      .select(DOCUMENT_COLUMNS)
      .single<DocumentRow>();
    if (error) throw error;
    return toDocument(data);
  });
  if (document.file !== previous.file) await removeFiles([previous.file]);
  return document;
}

export async function deleteDocument(document: TripDocument): Promise<void> {
  await requireInternet();
  const { error } = await supabase.from('documents').delete().eq('id', document.id);
  if (error) throw error;
  await removeFiles([document.file]);
}
