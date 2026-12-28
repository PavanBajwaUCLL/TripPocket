import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from './primitives';
import { colors, spacing } from '../theme';

interface ChoiceChipsProps<Value extends string> {
  label: string;
  options: { value: Value; label: string }[];
  value: Value;
  onChange: (value: Value) => void;
}

/** A small set of options of which one is always chosen. */
export function ChoiceChips<Value extends string>({
  label,
  options,
  value,
  onChange,
}: ChoiceChipsProps<Value>) {
  return (
    <View accessibilityLabel={label} accessibilityRole="radiogroup" style={styles.chips}>
      {options.map((option) => {
        const isSelected = option.value === value;
        return (
          <Pressable
            key={option.value}
            accessibilityRole="radio"
            accessibilityState={{ checked: isSelected }}
            accessibilityLabel={option.label}
            // Makes the touch area 44 high.
            hitSlop={{ top: 6, bottom: 6 }}
            onPress={() => onChange(option.value)}
            style={({ pressed }) => [
              styles.chip,
              isSelected && styles.selected,
              pressed && styles.pressed,
            ]}
            testID={`type-${option.value}`}
          >
            <Text
              size="sm"
              weight="extrabold"
              color={isSelected ? colors.white : colors.ink}
            >
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  chip: {
    alignItems: 'center',
    backgroundColor: colors.field,
    borderRadius: 99,
    height: 32,
    justifyContent: 'center',
    paddingHorizontal: 12,
  },
  selected: { backgroundColor: colors.primary },
  pressed: { opacity: 0.6 },
});
