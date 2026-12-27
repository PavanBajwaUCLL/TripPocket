import * as FileSystem from 'expo-file-system';

// Null on web, where files are only available online.
const FOLDER =
  FileSystem.documentDirectory && `${FileSystem.documentDirectory}travel-files/`;

const toUri = (path: string) => `${FOLDER}${path.replace(/\//g, '_')}`;

/** Location of the copy on this device, or null when there is none. */
export async function getLocalFile(path: string): Promise<string | null> {
  if (!FOLDER) return null;
  const { exists } = await FileSystem.getInfoAsync(toUri(path));
  return exists ? toUri(path) : null;
}

export async function copyToLocal(path: string, from: string): Promise<void> {
  if (!FOLDER) return;
  await FileSystem.makeDirectoryAsync(FOLDER, { intermediates: true });
  await FileSystem.copyAsync({ from, to: toUri(path) });
}

export async function downloadToLocal(path: string, url: string): Promise<string> {
  await FileSystem.makeDirectoryAsync(FOLDER ?? '', { intermediates: true });
  // A download that stops halfway must not look like a complete file.
  const part = `${toUri(path)}.part`;
  const { status } = await FileSystem.downloadAsync(url, part);
  if (status !== 200) throw new Error(`Download failed with status ${status}`);
  await FileSystem.moveAsync({ from: part, to: toUri(path) });
  return toUri(path);
}

export async function removeLocalFiles(paths: string[]): Promise<void> {
  if (!FOLDER) return;
  await Promise.all(
    paths.map((path) => FileSystem.deleteAsync(toUri(path), { idempotent: true })),
  );
}

export async function clearLocalFiles(): Promise<void> {
  if (FOLDER) await FileSystem.deleteAsync(FOLDER, { idempotent: true });
}
