import { Pressable, View, StyleSheet } from 'react-native';
import { colors, spacing } from '../../theme';
import { Icon } from './Icon';
import { Text } from './Text';

interface CheckboxProps {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  testID?: string;
}

/** The whole row can be tapped, not only the box. */
export function Checkbox({ label, checked, onChange, testID }: CheckboxProps) {
  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="checkbox"
      accessibilityState={{ checked }}
      onPress={() => onChange(!checked)}
      style={({ pressed }) => [styles.container, pressed && styles.pressed]}
      testID={testID}
    >
      <View style={[styles.box, checked && styles.boxChecked]}>
        {checked && <Icon name="checkmark" size={18} color={colors.white} />}
      </View>
      <View style={styles.label}>
        <Text
          size="label"
          weight="semibold"
          color={checked ? colors.muted : colors.ink}
        >
          {label}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    backgroundColor: colors.white,
    borderColor: colors.border,
    borderRadius: 18,
    borderWidth: 1,
    flexDirection: 'row',
    gap: spacing.cozy,
    padding: spacing.cozy,
  },
  pressed: { opacity: 0.85 },
  box: {
    alignItems: 'center',
    borderColor: colors.checkbox,
    borderRadius: 8,
    borderWidth: 2,
    height: 26,
    justifyContent: 'center',
    width: 26,
  },
  boxChecked: { backgroundColor: colors.primary, borderColor: colors.primary },
  label: { flex: 1 },
});
