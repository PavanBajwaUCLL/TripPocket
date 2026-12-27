import { getContentUriAsync } from 'expo-file-system';
import { startActivityAsync } from 'expo-intent-launcher';

const FLAG_GRANT_READ_URI_PERMISSION = 1;

/** Android only: opens a PDF on the device in the user's own PDF app. */
export async function openPdf(uri: string): Promise<void> {
  await startActivityAsync('android.intent.action.VIEW', {
    data: await getContentUriAsync(uri),
    flags: FLAG_GRANT_READ_URI_PERMISSION,
    type: 'application/pdf',
  });
}
