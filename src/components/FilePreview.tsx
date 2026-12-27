import { useState } from 'react';
import { Image, Linking, Platform, Pressable, StyleSheet, View } from 'react-native';
import { FormError } from './auth/FormError';
import { FileViewer } from './FileViewer';
import { Icon, Spinner, Text } from './primitives';
import { useFileUrl } from '../hooks/useFileUrl';
import { colors, spacing } from '../theme';
import { openPdf } from '../utils/openPdf';

interface FilePreviewProps {
  /** Path of the stored file, null when there is none yet. */
  path: string | null;
  emptyLabel: string;
  openLabel: string;
}

/** Shows a stored image or PDF. Tap to open it large. */
export function FilePreview({ path, emptyLabel, openLabel }: FilePreviewProps) {
  const { url, error } = useFileUrl(path);
  const [isOpen, setIsOpen] = useState(false);
  const [openError, setOpenError] = useState<string>();

  if (path === null || error !== undefined) {
    return (
      <View style={[styles.box, styles.empty]}>
        <Icon name="qr-code-outline" size={28} color={colors.muted} />
        <Text size="bodyTight" color={colors.muted} align="center">
          {error ?? emptyLabel}
        </Text>
      </View>
    );
  }
  if (url === undefined) {
    return (
      <View style={styles.box}>
        <Spinner color={colors.primary} />
      </View>
    );
  }

  const isPdf = path.endsWith('.pdf');

  const open = async () => {
    setOpenError(undefined);
    try {
      if (Platform.OS === 'web') await Linking.openURL(url);
      else if (Platform.OS === 'android' && isPdf) await openPdf(url);
      else setIsOpen(true);
    } catch {
      setOpenError('No app found to open this PDF.');
    }
  };

  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={openLabel}
        onPress={open}
        style={({ pressed }) => [styles.box, pressed && styles.pressed]}
        testID="file-preview"
      >
        {isPdf ? (
          <Icon name="document-text-outline" size={28} color={colors.primary} />
        ) : (
          <Image source={{ uri: url }} resizeMode="contain" style={styles.image} />
        )}
        <Text size="bodyTight" weight="bold" color={colors.primary}>
          {openLabel}
        </Text>
      </Pressable>
      <FormError message={openError} />
      {Platform.OS !== 'web' && (
        <FileViewer
          uri={url}
          isPdf={isPdf}
          isOpen={isOpen}
          onClose={() => setIsOpen(false)}
        />
      )}
    </>
  );
}

const styles = StyleSheet.create({
  box: {
    alignItems: 'center',
    backgroundColor: colors.field,
    borderRadius: 16,
    gap: spacing.xs,
    justifyContent: 'center',
    minHeight: 140,
    padding: spacing.cozy,
  },
  empty: { borderColor: colors.dashed, borderStyle: 'dashed', borderWidth: 1.5 },
  pressed: { opacity: 0.6 },
  image: { alignSelf: 'stretch', height: 220 },
});
