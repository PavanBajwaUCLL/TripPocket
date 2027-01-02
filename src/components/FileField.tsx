import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { FormError } from './auth/FormError';
import { FileSourceSheet } from './FileSourceSheet';
import { Icon, Text } from './primitives';
import { FileError } from '../services';
import { colors, spacing } from '../theme';
import type { PickedFile } from '../types';
import { pickFile } from '../utils/pickFile';

interface FileFieldProps {
  /** For example "boarding pass". */
  name: string;
  /** Shown below the label when there is no file yet. */
  hint?: string;
  icon?: React.ComponentProps<typeof Icon>['name'];
  /** Also offers to take a picture. */
  withCamera?: boolean;
  /** The path of a saved file, or a file that is uploaded when the form is saved. */
  value: string | PickedFile | null;
  onChange: (value: PickedFile | null) => void;
  testID?: string;
}

/** Box to add, replace or remove an optional file in a form. */
export function FileField({
  name,
  hint = 'PDF or image · optional',
  icon = 'push-outline',
  withCamera = false,
  value,
  onChange,
  testID,
}: FileFieldProps) {
  const [error, setError] = useState<string>();
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const label = value === null ? `Upload ${name}` : `Replace ${name}`;

  const choose = async (pick: () => Promise<PickedFile | undefined>) => {
    setError(undefined);
    try {
      const file = await pick();
      if (file) onChange(file);
    } catch (cause) {
      setError(
        cause instanceof FileError
          ? cause.message
          : 'We couldn’t open this file. Try again or choose another one.',
      );
    }
  };

  const getDescription = () => {
    if (value === null) return hint;
    return typeof value === 'string' ? 'Added' : value.name;
  };

  return (
    <>
      <View style={styles.box}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${label}, ${getDescription()}`}
          onPress={() =>
            withCamera ? setIsSheetOpen(true) : choose(() => pickFile(label))
          }
          style={({ pressed }) => [styles.choose, pressed && styles.pressed]}
          testID={testID}
        >
          <View style={styles.icon}>
            <Icon
              name={value === null ? icon : 'checkmark'}
              size={22}
              color={colors.primary}
            />
          </View>
          <View style={styles.text}>
            <Text weight="extrabold" numberOfLines={1}>
              {label}
            </Text>
            <Text size="sm" color={colors.muted} numberOfLines={1}>
              {getDescription()}
            </Text>
          </View>
        </Pressable>
        {value !== null && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Remove ${name}`}
            hitSlop={12}
            onPress={() => onChange(null)}
            testID={testID && `${testID}-remove`}
          >
            <Text size="bodyTight" weight="bold" color={colors.danger}>
              Remove
            </Text>
          </Pressable>
        )}
      </View>
      <FormError message={error} />
      {withCamera && (
        <FileSourceSheet
          title={label}
          visible={isSheetOpen}
          onClose={() => setIsSheetOpen(false)}
          onChoose={choose}
        />
      )}
    </>
  );
}

const styles = StyleSheet.create({
  box: {
    alignItems: 'center',
    backgroundColor: colors.primarySoft,
    borderColor: colors.primaryBorder,
    borderRadius: 16,
    borderStyle: 'dashed',
    borderWidth: 1.5,
    flexDirection: 'row',
    gap: spacing.cozy,
    paddingRight: spacing.md,
  },
  choose: {
    alignItems: 'center',
    flex: 1,
    flexDirection: 'row',
    gap: spacing.cozy,
    paddingLeft: spacing.md,
    paddingVertical: spacing.cozy,
  },
  pressed: { opacity: 0.6 },
  icon: {
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: 12,
    height: 42,
    justifyContent: 'center',
    width: 42,
  },
  text: { flex: 1, gap: spacing.hairline },
});
