import { Platform } from 'react-native';
import { supabase } from '../../lib/supabase';
import type { PickedFile } from '../types/PickedFile';
import {
  copyToLocal,
  downloadToLocal,
  getLocalFile,
  removeLocalFiles,
} from './localFileService';
import { requireInternet } from './networkService';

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
  // Without this copy the file is downloaded the first time it opens.
  await copyToLocal(data.path, file.uri).catch(() => undefined);
  return data.path;
}

/**
 * Where to show a file from. On a phone that is a copy on the device, which is
 * downloaded the first time. On web it is a link that works for one hour.
 */
export async function getFileUrl(path: string): Promise<string> {
  const localFile = await getLocalFile(path);
  if (localFile !== null) return localFile;

  await requireInternet();
  const { data, error } = await supabase.storage
    .from(BUCKET)
    .createSignedUrl(path, LINK_SECONDS);
  if (error) throw error;
  return Platform.OS === 'web'
    ? data.signedUrl
    : downloadToLocal(path, data.signedUrl);
}

/** Downloads the files that are not on this device yet. */
export async function saveFilesOnDevice(paths: string[]): Promise<void> {
  if (Platform.OS === 'web') return;
  for (const path of paths) await getFileUrl(path);
}

/** Cleans up files that are no longer used. A failure must not stop the user. */
export async function removeFiles(paths: string[]): Promise<void> {
  if (paths.length === 0) return;
  await removeLocalFiles(paths).catch(() => undefined);
  const { error } = await supabase.storage.from(BUCKET).remove(paths);
  if (error && __DEV__) console.warn('Files not removed:', error);
}

/** Uploads a new file before saving, and removes it again when saving fails. */
export async function saveWithFile<Result>(
  file: string | PickedFile,
  save: (path: string) => Promise<Result>,
): Promise<Result> {
  if (typeof file === 'string') return save(file);
  const path = await uploadFile(file);
  try {
    return await save(path);
  } catch (error) {
    await removeFiles([path]);
    throw error;
  }
}

const LIST_SIZE = 100;

/** Paths of all files in the user's own folder. */
export async function getOwnFiles(userId: string): Promise<string[]> {
  const paths: string[] = [];
  for (;;) {
    const { data, error } = await supabase.storage
      .from(BUCKET)
      .list(userId, { limit: LIST_SIZE, offset: paths.length });
    if (error) throw error;
    paths.push(...data.map((file) => `${userId}/${file.name}`));
    if (data.length < LIST_SIZE) return paths;
  }
}
