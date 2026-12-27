import { Image, Pressable, StyleSheet, View } from 'react-native';
import { openBrowserAsync } from 'expo-web-browser';
import { Icon, Spinner, Text } from './primitives';
import { useFileUrl } from '../hooks/useFileUrl';
import { colors, spacing } from '../theme';

interface FilePreviewProps {
  /** Path of the stored file, null when there is none yet. */
  path: string | null;
  emptyLabel: string;
  openLabel: string;
}

/** Shows a stored image or PDF. Tap to open it large, with zoom. */
export function FilePreview({ path, emptyLabel, openLabel }: FilePreviewProps) {
  const { url, error } = useFileUrl(path);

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

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={openLabel}
      onPress={() => openBrowserAsync(url)}
      style={({ pressed }) => [styles.box, pressed && styles.pressed]}
      testID="file-preview"
    >
      {path.endsWith('.pdf') ? (
        <Icon name="document-text-outline" size={28} color={colors.primary} />
      ) : (
        <Image source={{ uri: url }} resizeMode="contain" style={styles.image} />
      )}
      <Text size="bodyTight" weight="bold" color={colors.primary}>
        {openLabel}
      </Text>
    </Pressable>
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
