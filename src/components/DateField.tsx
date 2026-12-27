import { useState } from 'react';
import { Modal, Platform, Pressable, StyleSheet, View } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import type { DateFieldProps } from '../types/DateField';
import { formatDate, parseDate, toDateString } from '../utils/date';
import { Field, Text } from './primitives';
import { StyledButton } from './StyledButton';
import { colors, spacing } from '../theme';

/** Opens the date picker of the device. The web version is in DateField.web.tsx. */
export function DateField({
  label,
  value,
  onChange,
  minimumDate,
  error,
  testID,
}: DateFieldProps) {
  const [isOpen, setIsOpen] = useState(false);
  // iOS only: the choice is saved when the user taps Done.
  const [draft, setDraft] = useState(new Date());

  const open = () => {
    setDraft(parseDate(value ?? minimumDate ?? toDateString(new Date())));
    setIsOpen(true);
  };

  const pickerProps = {
    mode: 'date',
    value: draft,
    minimumDate: minimumDate === undefined ? undefined : parseDate(minimumDate),
  } as const;

  return (
    <>
      <Field label={label} error={error} isFocused={isOpen}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${label}, ${value === undefined ? 'no date' : formatDate(value)}`}
          onPress={open}
          style={styles.button}
          testID={testID}
        >
          <Text
            weight="semibold"
            color={value === undefined ? colors.muted : colors.ink}
            numberOfLines={1}
          >
            {value === undefined ? 'Select date' : formatDate(value)}
          </Text>
        </Pressable>
      </Field>

      {isOpen && Platform.OS === 'android' && (
        <DateTimePicker
          {...pickerProps}
          onChange={(event, date) => {
            setIsOpen(false);
            if (event.type === 'set' && date) onChange(toDateString(date));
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
                display="inline"
                onChange={(_event, date) => {
                  if (date) setDraft(date);
                }}
                themeVariant="light"
              />
              <StyledButton
                label="Done"
                onPress={() => {
                  setIsOpen(false);
                  onChange(toDateString(draft));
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
