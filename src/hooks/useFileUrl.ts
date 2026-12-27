import { useCallback, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import { getDataErrorMessage, getFileUrl } from '../services';

interface FileUrl {
  path: string;
  url?: string;
  error?: string;
}

/** Gets a new temporary link for a stored file every time the screen opens. */
export function useFileUrl(path: string | null) {
  const [file, setFile] = useState<FileUrl>();

  useFocusEffect(
    useCallback(() => {
      if (path === null) return undefined;
      let isActive = true;
      getFileUrl(path).then(
        (url) => isActive && setFile({ path, url }),
        (cause) => isActive && setFile({ path, error: getDataErrorMessage(cause) }),
      );
      return () => {
        isActive = false;
      };
    }, [path]),
  );

  // Never show the previous file while the next one is loading.
  return file?.path === path ? { url: file?.url, error: file?.error } : {};
}
