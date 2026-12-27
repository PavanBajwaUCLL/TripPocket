import { useState } from 'react';
import { Modal, Platform, Pressable, StyleSheet, View } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import type { DateFieldProps } from '../types/DateField';
import {
  formatDate,
  parseDate,
  parseTime,
  toDateString,
  toTimeString,
} from '../utils/date';
import { Field, Text } from './primitives';
import { StyledButton } from './StyledButton';
import { colors, spacing } from '../theme';

const MODES = {
  date: { parse: parseDate, toValue: toDateString, format: formatDate },
  time: {
    parse: parseTime,
    toValue: toTimeString,
    format: (time: string) => time,
  },
};

/** Opens the date or time picker of the device. The web version is in DateField.web.tsx. */
export function DateField({
  label,
  mode = 'date',
  value,
  onChange,
  minimumDate,
  initialValue,
  error,
  testID,
}: DateFieldProps) {
  const { parse, toValue, format } = MODES[mode];
  const [isOpen, setIsOpen] = useState(false);
  // iOS only: the choice is saved when the user taps Done.
  const [draft, setDraft] = useState(new Date());

  const open = () => {
    setDraft(parse(value ?? initialValue ?? minimumDate ?? toValue(new Date())));
    setIsOpen(true);
  };

  const pickerProps = {
    mode,
    value: draft,
    minimumDate: minimumDate === undefined ? undefined : parseDate(minimumDate),
  } as const;

  return (
    <>
      <Field label={label} error={error} isFocused={isOpen}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${label}, ${value === undefined ? 'not set' : format(value)}`}
          onPress={open}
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
      </Field>

      {isOpen && Platform.OS === 'android' && (
        <DateTimePicker
          {...pickerProps}
          is24Hour
          onChange={(event, date) => {
            setIsOpen(false);
            if (event.type === 'set' && date) onChange(toValue(date));
          }}
        />
      )}

      {Platform.OS === 'ios' && (
        <Modal
          animationType="fade"
          onRequestClose={() => setIsOpen(false)}
          transparent
          visible={isOpen}
        >
          <View style={styles.modal}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Close"
              onPress={() => setIsOpen(false)}
              style={styles.backdrop}
            />
            <View style={styles.dialog}>
              <DateTimePicker
                {...pickerProps}
                accentColor={colors.primary}
                display={mode === 'date' ? 'inline' : 'spinner'}
                // British English shows the time in 24 hours.
                locale="en-GB"
                onChange={(_event, date) => {
                  if (date) setDraft(date);
                }}
                themeVariant="light"
              />
              <StyledButton
                label="Done"
                onPress={() => {
                  setIsOpen(false);
                  onChange(toValue(draft));
                }}
              />
            </View>
          </View>
        </Modal>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  button: { flex: 1, height: '100%', justifyContent: 'center', paddingHorizontal: 14.5 },
  modal: { flex: 1, justifyContent: 'center', padding: spacing.lg },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(13,13,60,0.55)',
  },
  dialog: {
    backgroundColor: colors.white,
    borderRadius: 22,
    gap: spacing.md,
    padding: spacing.md,
  },
});
