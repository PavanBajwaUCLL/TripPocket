import { Image, Pressable, StyleSheet, View } from 'react-native';
import { FormError } from './auth/FormError';
import { Icon, Spinner, Text } from './primitives';
import { useFileUrl } from '../hooks/useFileUrl';
import { useOpenFile } from '../hooks/useOpenFile';
import { colors, spacing } from '../theme';

interface FilePreviewProps {
  /** Path of the stored file, null when there is none yet. */
  path: string | null;
  emptyIcon?: React.ComponentProps<typeof Icon>['name'];
  emptyLabel: string;
  openLabel: string;
}

/** Shows a stored image or PDF. Tap to open it large. */
export function FilePreview({
  path,
  emptyIcon = 'qr-code-outline',
  emptyLabel,
  openLabel,
}: FilePreviewProps) {
  const { url, error } = useFileUrl(path);
  const isPdf = path?.endsWith('.pdf') ?? false;
  const { open, openError, viewer } = useOpenFile(url, isPdf);

  if (path === null || error !== undefined) {
    return (
      <View style={[styles.box, styles.empty]}>
        <Icon name={emptyIcon} size={28} color={colors.muted} />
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
      {viewer}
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
