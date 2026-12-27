import { Pressable, StyleSheet, View } from 'react-native';
import { FormError } from './auth/FormError';
import { Icon, Spinner, Text } from './primitives';
import { useFileUrl } from '../hooks/useFileUrl';
import { useOpenFile } from '../hooks/useOpenFile';
import { colors, spacing } from '../theme';

interface FileRowProps {
  title: string;
  /** Path of the stored file, null when there is none yet. */
  path: string | null;
  onUpload: () => void;
  isUploading: boolean;
  uploadError?: string;
}

/** A stored file in a list. Tap to open it, or use the button to upload one. */
export function FileRow({
  title,
  path,
  onUpload,
  isUploading,
  uploadError,
}: FileRowProps) {
  const { url, error } = useFileUrl(path);
  const isPdf = path?.endsWith('.pdf') ?? false;
  const { open, openError, viewer } = useOpenFile(url, isPdf);
  const description =
    path === null ? 'PDF or image' : `${isPdf ? 'PDF' : 'Image'} · tap to open`;

  return (
    <>
      <View style={styles.row}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${title}, ${description}`}
          disabled={path === null}
          onPress={open}
          style={({ pressed }) => [styles.open, pressed && styles.pressed]}
          testID="file-row"
        >
          <View style={styles.icon}>
            <Icon name="document-outline" size={22} color={colors.primary} />
          </View>
          <View style={styles.text}>
            <Text weight="extrabold" numberOfLines={2}>
              {title}
            </Text>
            <Text size="sm" color={colors.muted} numberOfLines={1}>
              {description}
            </Text>
          </View>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${path === null ? 'Upload' : 'Replace'} ${title}`}
          disabled={isUploading}
          hitSlop={spacing.hairline}
          onPress={onUpload}
          style={({ pressed }) => [styles.upload, pressed && styles.pressed]}
          testID="upload-button"
        >
          {isUploading ? (
            <Spinner size="small" color={colors.primary} />
          ) : (
            <>
              <Icon name="push-outline" size={16} color={colors.primary} />
              <Text size="bodyTight" weight="extrabold" color={colors.primary}>
                {path === null ? 'Upload' : 'Replace'}
              </Text>
            </>
          )}
        </Pressable>
      </View>
      <FormError message={uploadError ?? openError ?? error} />
      {viewer}
    </>
  );
}

const styles = StyleSheet.create({
  row: {
    alignItems: 'center',
    backgroundColor: colors.white,
    borderColor: colors.border,
    borderRadius: 18,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: spacing.cozy,
    paddingVertical: 12,
  },
  open: { alignItems: 'center', flex: 1, flexDirection: 'row', gap: 12 },
  pressed: { opacity: 0.6 },
  icon: {
    alignItems: 'center',
    backgroundColor: colors.primarySoft,
    borderRadius: 12,
    height: 42,
    justifyContent: 'center',
    width: 42,
  },
  text: { flex: 1, gap: spacing.hairline },
  upload: {
    alignItems: 'center',
    borderColor: colors.border,
    borderRadius: 12,
    borderWidth: 1.5,
    flexDirection: 'row',
    gap: spacing.xs,
    height: 40,
    justifyContent: 'center',
    minWidth: 96,
    paddingHorizontal: 12,
  },
});
