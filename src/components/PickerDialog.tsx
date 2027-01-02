import { useRef } from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';
import { Calendar } from './Calendar';
import { StyledButton } from './StyledButton';
import { TimeWheels } from './TimeWheels';
import { colors, spacing } from '../theme';

interface PickerDialogProps {
  mode: 'date' | 'time';
  /** Where the picker opens: YYYY-MM-DD for a date, HH:MM for a time. */
  initialValue: string;
  minimumDate?: string;
  maximumDate?: string;
  onClose: () => void;
  onDone: (value: string) => void;
}

/** Dialog to choose a date or time. Nothing changes until the user taps Done. */
export function PickerDialog({
  mode,
  initialValue,
  minimumDate,
  maximumDate,
  onClose,
  onDone,
}: PickerDialogProps) {
  // Not a state, because only Done needs it. The dialog stays fast while a wheel turns.
  const value = useRef(initialValue);
  const change = (selected: string) => {
    value.current = selected;
  };

  return (
    <Modal
      animationType="fade"
      onRequestClose={onClose}
      statusBarTranslucent
      transparent
      visible
    >
      <View style={styles.modal}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Close"
          onPress={onClose}
          style={styles.backdrop}
        />
        <View style={styles.dialog}>
          {mode === 'date' ? (
            <Calendar
              initialValue={initialValue}
              onChange={change}
              minimumDate={minimumDate}
              maximumDate={maximumDate}
            />
          ) : (
            <TimeWheels initialValue={initialValue} onChange={change} />
          )}
          <StyledButton
            label="Done"
            onPress={() => onDone(value.current)}
            testID="picker-done"
          />
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modal: { flex: 1, justifyContent: 'center', padding: spacing.lg },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(13,13,60,0.55)',
  },
  dialog: {
    alignSelf: 'center',
    backgroundColor: colors.white,
    borderRadius: 22,
    gap: spacing.md,
    maxWidth: 400,
    padding: spacing.md,
    width: '100%',
  },
});
