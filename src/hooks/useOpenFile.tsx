import { useState } from 'react';
import { Linking, Platform } from 'react-native';
import { FileViewer } from '../components/FileViewer';
import { openPdf } from '../utils/openPdf';

/**
 * Opens a stored file large. Render `viewer` in the component that uses it.
 * `url` is undefined while the file is loading.
 */
export function useOpenFile(url: string | undefined, isPdf: boolean) {
  const [isOpen, setIsOpen] = useState(false);
  const [openError, setOpenError] = useState<string>();

  const open = async () => {
    if (url === undefined) return;
    setOpenError(undefined);
    try {
      if (Platform.OS === 'web') await Linking.openURL(url);
      else if (Platform.OS === 'android' && isPdf) await openPdf(url);
      else setIsOpen(true);
    } catch {
      setOpenError('You need a PDF app to open this file.');
    }
  };

  const viewer = Platform.OS !== 'web' && url !== undefined && (
    <FileViewer
      uri={url}
      isPdf={isPdf}
      isOpen={isOpen}
      onClose={() => setIsOpen(false)}
    />
  );

  return { open, openError, viewer };
}
