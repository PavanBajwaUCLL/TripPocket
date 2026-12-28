import { useState } from 'react';
import { Keyboard, Pressable, StyleSheet, View } from 'react-native';
import { FormError } from './auth/FormError';
import { Icon, InputField, Spinner } from './primitives';
import { useAction } from '../hooks/useAction';
import { getDataErrorMessage } from '../services';
import { colors, spacing } from '../theme';
import { getItemNameError } from '../utils/checklist';

interface AddItemFieldProps {
  /** Names that are on the list already. */
  names: string[];
  onAdd: (name: string) => Promise<void>;
}

/** Field with a plus button, to add one item after another to a list. */
export function AddItemField({ names, onAdd }: AddItemFieldProps) {
  const [name, setName] = useState('');
  const [nameError, setNameError] = useState<string>();
  const { isLoading, error, run } = useAction(getDataErrorMessage);

  const handleAdd = () => {
    const trimmed = name.trim();
    if (isLoading) return;
    // Done on an empty field means that the list is ready.
    if (trimmed === '') {
      Keyboard.dismiss();
      return;
    }
    const problem = getItemNameError(trimmed, names);
    setNameError(problem);
    if (problem !== undefined) return;

    run(async () => {
      await onAdd(trimmed);
      setName('');
    });
  };

  return (
    <>
      <View style={styles.row}>
        <View style={styles.field}>
          <InputField
            label="Add an item"
            isLabelHidden
            value={name}
            onChangeText={(text) => {
              setName(text);
              setNameError(undefined);
            }}
            placeholder="Add an item"
            autoCapitalize="sentences"
            // Keeps the keyboard open for the next item.
            blurOnSubmit={false}
            onSubmitEditing={handleAdd}
            returnKeyType="done"
            error={nameError}
            testID="item-input"
          />
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Add item"
          disabled={isLoading}
          onPress={handleAdd}
          style={({ pressed }) => [styles.button, pressed && styles.pressed]}
          testID="add-item-button"
        >
          {isLoading ? (
            <Spinner size="small" color={colors.white} />
          ) : (
            <Icon name="add" size={24} color={colors.white} />
          )}
        </Pressable>
      </View>
      <FormError message={error} />
    </>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: spacing.snug },
  field: { flex: 1 },
  button: {
    alignItems: 'center',
    backgroundColor: colors.primary,
    borderRadius: 12,
    height: 50,
    justifyContent: 'center',
    width: 50,
  },
  pressed: { opacity: 0.85 },
});
