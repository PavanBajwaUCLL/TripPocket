import { supabase } from '../../lib/supabase';
import type { PickedFile } from '../types/PickedFile';

const BUCKET = 'documents';
const MAX_BYTES = 10 * 1024 * 1024;
const LINK_SECONDS = 60 * 60;

const EXTENSIONS: Record<string, string> = {
  'application/pdf': 'pdf',
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/heic': 'heic',
};

/** An error with a message that can be shown to the user. */
export class FileError extends Error {}

/** Uploads to the user's own folder and returns the path of the file. */
export async function uploadFile(file: PickedFile): Promise<string> {
  const extension = EXTENSIONS[file.mimeType];
  if (extension === undefined) {
    throw new FileError('Choose a PDF or an image (JPG, PNG, WebP or HEIC).');
  }
  const content = await (await fetch(file.uri)).arrayBuffer();
  if (content.byteLength > MAX_BYTES) {
    throw new FileError('This file is too big. The maximum is 10 MB.');
  }

  const { data: auth } = await supabase.auth.getSession();
  if (auth.session === null) throw new Error('Not signed in');
  const name = `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
  const { data, error } = await supabase.storage
    .from(BUCKET)
    .upload(`${auth.session.user.id}/${name}.${extension}`, content, {
      contentType: file.mimeType,
    });
  if (error) throw error;
  return data.path;
}

/** A link that works for one hour. */
export async function getFileUrl(path: string): Promise<string> {
  const { data, error } = await supabase.storage
    .from(BUCKET)
    .createSignedUrl(path, LINK_SECONDS);
  if (error) throw error;
  return data.signedUrl;
}

/** Cleans up files that are no longer used. A failure must not stop the user. */
export async function removeFiles(paths: string[]): Promise<void> {
  if (paths.length === 0) return;
  const { error } = await supabase.storage.from(BUCKET).remove(paths);
  if (error && __DEV__) console.warn('Files not removed:', error);
}
