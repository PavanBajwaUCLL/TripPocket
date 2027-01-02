import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { FormError } from './auth/FormError';
import { Icon, Spinner, Text } from './primitives';
import { useFileUrl } from '../hooks/useFileUrl';
import { useOpenFile } from '../hooks/useOpenFile';
import { colors, spacing } from '../theme';

interface DocumentRowProps {
  icon: React.ComponentProps<typeof Icon>['name'];
  name: string;
  /** Kind of file and section, such as "PDF · Flights". */
  description: string;
  /** Extra line, such as the name of a traveler. */
  detail?: string;
  /** Path of the stored file. */
  path: string;
  /** Without it the document cannot be changed here. */
  onEdit?: () => void;
}

/** A document in the travel folder. Tap to open it large. */
export function DocumentRow({
  icon,
  name,
  description,
  detail,
  path,
  onEdit,
}: DocumentRowProps) {
  const { url, error } = useFileUrl(path);
  const { open, openError, viewer } = useOpenFile(url, path.endsWith('.pdf'));
  const [isTapped, setIsTapped] = useState(false);
  const isLoading = url === undefined && error === undefined;

  return (
    <>
      <View style={styles.row}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={['Open', name, detail, description]
            .filter(Boolean)
            .join(', ')}
          disabled={isLoading}
          onPress={() => {
            setIsTapped(true);
            open();
          }}
          style={({ pressed }) => [styles.open, pressed && styles.pressed]}
          testID="document-row"
        >
          <View style={styles.icon}>
            {isLoading ? (
              <Spinner size="small" color={colors.primary} />
            ) : (
              <Icon name={icon} size={22} color={colors.primary} />
            )}
          </View>
          <View style={styles.text}>
            <Text size="label" weight="extrabold" numberOfLines={2}>
              {name}
            </Text>
            {detail !== undefined && (
              <Text size="bodyTight" numberOfLines={1}>
                {detail}
              </Text>
            )}
            <Text size="bodyTight" color={colors.muted} numberOfLines={1}>
              {description}
            </Text>
          </View>
        </Pressable>
        {onEdit && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Edit ${name}`}
            hitSlop={spacing.tight}
            onPress={onEdit}
            style={({ pressed }) => [styles.edit, pressed && styles.pressed]}
            testID="edit-document-button"
          >
            <Icon name="pencil-outline" size={18} color={colors.muted} />
          </Pressable>
        )}
      </View>
      {/* Without internet, every row would show the same error. */}
      <FormError message={isTapped ? (openError ?? error) : undefined} />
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
    gap: spacing.snug,
    paddingRight: spacing.cozy,
  },
  open: {
    alignItems: 'center',
    flex: 1,
    flexDirection: 'row',
    gap: spacing.cozy,
    paddingLeft: spacing.cozy,
    paddingVertical: 13,
  },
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
  edit: {
    alignItems: 'center',
    backgroundColor: colors.field,
    borderRadius: 12,
    height: 40,
    justifyContent: 'center',
    width: 40,
  },
});
