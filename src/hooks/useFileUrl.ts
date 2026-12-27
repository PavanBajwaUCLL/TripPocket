import { useCallback, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import { getDataErrorMessage, getFileUrl } from '../services';
import { useIsOffline } from './useIsOffline';

interface FileUrl {
  path: string;
  url?: string;
  error?: string;
}

/** Finds out where to show a stored file from, every time the screen opens. */
export function useFileUrl(path: string | null) {
  const [file, setFile] = useState<FileUrl>();
  const isOffline = useIsOffline();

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
    }, [isOffline, path]),
  );

  // Never show the previous file while the next one is loading.
  return file?.path === path ? { url: file?.url, error: file?.error } : {};
}
