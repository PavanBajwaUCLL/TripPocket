import { useState } from 'react';
import { Platform, Pressable, StyleSheet } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import type { DateFieldProps } from '../types/DateField';
import {
  formatDate,
  parseDate,
  parseTime,
  toDateString,
  toTimeString,
} from '../utils/date';
import { Field, Icon, Text } from './primitives';
import { PickerDialog } from './PickerDialog';
import { colors } from '../theme';

const MODES = {
  date: { parse: parseDate, toValue: toDateString, format: formatDate },
  time: {
    parse: parseTime,
    toValue: toTimeString,
    format: (time: string) => time,
  },
};

/**
 * Opens the picker of the device on Android. The one of iOS hides the days after
 * choosing a month, and forgets a time that is still turning, so iOS has our own.
 * The web version is in DateField.web.tsx.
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
  const { parse, toValue, format } = MODES[mode];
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

      {isOpen && Platform.OS === 'android' && (
        <DateTimePicker
          mode={mode}
          value={parse(start)}
          minimumDate={minimumDate === undefined ? undefined : parseDate(minimumDate)}
          maximumDate={maximumDate === undefined ? undefined : parseDate(maximumDate)}
          is24Hour
          onChange={(event, date) => {
            setIsOpen(false);
            if (event.type === 'set' && date) onChange(toValue(date));
          }}
        />
      )}

      {isOpen && Platform.OS === 'ios' && (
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
