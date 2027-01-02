import { useState } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import type { DateFieldProps } from '../types/DateField';
import { formatFullDate, toDateString, toTimeString } from '../utils/date';
import { Field, Icon, Text } from './primitives';
import { PickerDialog } from './PickerDialog';
import { colors } from '../theme';

const MODES = {
  date: { toValue: toDateString, format: formatFullDate },
  time: { toValue: toTimeString, format: (time: string) => time },
};

/**
 * Opens our own calendar or time wheels, which look and work the same on Android and
 * iOS. The web version is in DateField.web.tsx.
 */
export function DateField({
  label,
  mode = 'date',
  value,
  onChange,
  onClear,
  minimumDate,
  maximumDate,
  initialValue,
  error,
  testID,
}: DateFieldProps) {
  const { toValue, format } = MODES[mode];
  const [isOpen, setIsOpen] = useState(false);
  const start = value ?? initialValue ?? minimumDate ?? toValue(new Date());

  return (
    <>
      <Field label={label} error={error} isFocused={isOpen}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${label}, ${value === undefined ? 'not set' : format(value)}`}
          onPress={() => setIsOpen(true)}
          style={styles.button}
          testID={testID}
        >
          <Text
            weight="semibold"
            color={value === undefined ? colors.muted : colors.ink}
            numberOfLines={1}
          >
            {value === undefined ? `Select ${mode}` : format(value)}
          </Text>
        </Pressable>
        {onClear !== undefined && value !== undefined && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Clear ${label}`}
            onPress={onClear}
            style={styles.clear}
          >
            <Icon name="close" size={18} color={colors.muted} />
          </Pressable>
        )}
      </Field>

      {isOpen && (
        <PickerDialog
          mode={mode}
          initialValue={start}
          minimumDate={minimumDate}
          maximumDate={maximumDate}
          onClose={() => setIsOpen(false)}
          onDone={(selected) => {
            setIsOpen(false);
            onChange(selected);
          }}
        />
      )}
    </>
  );
}

const styles = StyleSheet.create({
  button: { flex: 1, height: '100%', justifyContent: 'center', paddingHorizontal: 14.5 },
  clear: { alignItems: 'center', height: '100%', justifyContent: 'center', width: 44 },
});
