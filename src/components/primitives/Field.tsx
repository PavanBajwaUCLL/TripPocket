import { StyleSheet, View } from 'react-native';
import { colors, spacing } from '../../theme';
import { Text } from './Text';

interface FieldProps {
  label: string;
  /** For a field that explains itself. Screen readers still read the label. */
  isLabelHidden?: boolean;
  children: React.ReactNode;
  error?: string;
  isFocused?: boolean;
  /** Box with room for several lines. */
  isTall?: boolean;
}

/** Label, box and error message shared by every form field. */
export function Field({
  label,
  isLabelHidden = false,
  children,
  error,
  isFocused = false,
  isTall = false,
}: FieldProps) {
  return (
    <View style={styles.container}>
      {!isLabelHidden && (
        <Text size="bodyTight" weight="semibold" color={colors.muted}>
          {label}
        </Text>
      )}
      <View
        style={[
          styles.box,
          isTall && styles.boxTall,
          isFocused && styles.boxFocused,
          error !== undefined && styles.boxError,
        ]}
      >
        {children}
      </View>
      {error !== undefined && (
        <Text size="sm" color={colors.danger}>
          {error}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { alignSelf: 'stretch', gap: spacing.sm },
  box: {
    alignItems: 'center',
    backgroundColor: colors.field,
    borderColor: colors.field,
    borderRadius: 12,
    borderWidth: 1.5,
    flexDirection: 'row',
    height: 50,
  },
  boxTall: { alignItems: 'flex-start', height: 200 },
  boxFocused: { borderColor: colors.primary },
  boxError: { borderColor: colors.danger },
});
