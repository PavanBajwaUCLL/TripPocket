import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { FormError } from './auth/FormError';
import { Icon, Text } from './primitives';
import { colors, spacing } from '../theme';
import type { PickedFile } from '../types';
import { pickFile } from '../utils/pickFile';

interface FileFieldProps {
  /** For example "boarding pass". */
  name: string;
  /** Shown below the label when there is no file yet. */
  hint?: string;
  /** The path of a saved file, or a file that is uploaded when the form is saved. */
  value: string | PickedFile | null;
  onChange: (value: PickedFile | null) => void;
  testID?: string;
}

/** Box to add, replace or remove an optional file in a form. */
export function FileField({
  name,
  hint = 'PDF or image · optional',
  value,
  onChange,
  testID,
}: FileFieldProps) {
  const [error, setError] = useState<string>();
  const label = value === null ? `Upload ${name}` : `Replace ${name}`;

  const choose = async () => {
    setError(undefined);
    try {
      const file = await pickFile(label);
      if (file) onChange(file);
    } catch {
      setError('This file could not be opened. Please try again.');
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
          onPress={choose}
          style={({ pressed }) => [styles.choose, pressed && styles.pressed]}
          testID={testID}
        >
          <View style={styles.icon}>
            <Icon
              name={value === null ? 'push-outline' : 'checkmark'}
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
