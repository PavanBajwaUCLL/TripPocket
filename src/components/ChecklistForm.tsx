import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { FormError } from './auth/FormError';
import { DetailScreen } from './DetailScreen';
import { Icon, InputField, Text } from './primitives';
import { StyledButton } from './StyledButton';
import { useAction } from '../hooks/useAction';
import { getDataErrorMessage } from '../services';
import { colors, spacing } from '../theme';
import type { ChecklistItem } from '../types';
import { getItemNameError } from '../utils/checklist';

type EditedItem = Pick<ChecklistItem, 'id' | 'name'>;

interface ChecklistFormProps {
  initialItems: EditedItem[];
  onCancel: () => void;
  /** Saves the items that are left and leaves the screen. */
  onSubmit: (items: EditedItem[]) => Promise<void>;
}

/** Changes the names of all items at once, and removes items. */
export function ChecklistForm({ initialItems, onCancel, onSubmit }: ChecklistFormProps) {
  const [items, setItems] = useState(initialItems);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const { isLoading, error, run } = useAction(getDataErrorMessage);

  const getError = (item: EditedItem) =>
    getItemNameError(
      item.name,
      items.filter(({ id }) => id !== item.id).map(({ name }) => name),
    );

  const handleSubmit = () => {
    setIsSubmitted(true);
    if (isLoading || items.some((item) => getError(item) !== undefined)) return;
    run(() => onSubmit(items.map(({ id, name }) => ({ id, name: name.trim() }))));
  };

  return (
    <DetailScreen
      title="Edit checklist"
      backLabel="Checklist"
      onBack={onCancel}
      footer={
        <View style={styles.footer}>
          <StyledButton
            label="Save changes"
            icon="checkmark"
            onPress={handleSubmit}
            isLoading={isLoading}
            testID="save-button"
          />
          <StyledButton
            label="Cancel"
            variant="outline"
            onPress={onCancel}
            testID="cancel-edit-button"
          />
        </View>
      }
    >
      {items.length === 0 && (
        <Text color={colors.muted}>All items will be deleted when you save.</Text>
      )}
      {items.map((item) => (
        <View key={item.id} style={styles.row}>
          <View style={styles.field}>
            <InputField
              label={`Name of ${item.name}`}
              isLabelHidden
              value={item.name}
              onChangeText={(name) =>
                setItems((current) =>
                  current.map((other) =>
                    other.id === item.id ? { ...other, name } : other,
                  ),
                )
              }
              autoCapitalize="sentences"
              error={isSubmitted ? getError(item) : undefined}
              testID="item-name-input"
            />
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Delete ${item.name}`}
            onPress={() =>
              setItems((current) => current.filter(({ id }) => id !== item.id))
            }
            style={({ pressed }) => [styles.delete, pressed && styles.pressed]}
            testID="delete-item-button"
          >
            <Icon name="trash-outline" size={20} color={colors.danger} />
          </Pressable>
        </View>
      ))}
      <FormError message={error} />
    </DetailScreen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: spacing.snug },
  field: { flex: 1 },
  delete: {
    alignItems: 'center',
    backgroundColor: colors.dangerSoft,
    borderRadius: 12,
    height: 50,
    justifyContent: 'center',
    width: 50,
  },
  pressed: { opacity: 0.6 },
  footer: { gap: spacing.md },
});
