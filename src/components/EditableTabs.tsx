import { Pressable, StyleSheet, View } from 'react-native';
import { Icon, Text } from './primitives';
import { colors, spacing } from '../theme';

interface EditableTabsProps {
  tabs: { id: string; label: string }[];
  selectedId: string;
  onSelect: (id: string) => void;
  /** Called when the selected tab is tapped again. */
  onEdit: () => void;
  addLabel: string;
  onAdd: () => void;
  tabTestID: string;
  addTestID: string;
}

/** Tabs that you can switch between, edit and add to. */
export function EditableTabs({
  tabs,
  selectedId,
  onSelect,
  onEdit,
  addLabel,
  onAdd,
  tabTestID,
  addTestID,
}: EditableTabsProps) {
  return (
    <View style={styles.tabs}>
      {tabs.map(({ id, label }) => {
        const isSelected = id === selectedId;
        const color = isSelected ? colors.white : colors.primary;
        return (
          <Pressable
            key={id}
            accessibilityRole="button"
            accessibilityLabel={isSelected ? `Edit ${label}` : `Show ${label}`}
            accessibilityState={{ selected: isSelected }}
            onPress={isSelected ? onEdit : () => onSelect(id)}
            style={({ pressed }) => [
              styles.tab,
              isSelected && styles.selected,
              pressed && styles.pressed,
            ]}
            testID={tabTestID}
          >
            <View style={styles.label}>
              <Text size="bodyTight" weight="bold" color={color} numberOfLines={1}>
                {label}
              </Text>
            </View>
            {isSelected && <Icon name="pencil-outline" size={14} color={color} />}
          </Pressable>
        );
      })}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={addLabel}
        onPress={onAdd}
        style={({ pressed }) => [styles.tab, styles.add, pressed && styles.pressed]}
        testID={addTestID}
      >
        <Icon name="add" size={16} color={colors.primary} />
        <Text size="bodyTight" weight="bold" color={colors.primary}>
          {addLabel}
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  tabs: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  tab: {
    alignItems: 'center',
    backgroundColor: colors.primarySoft,
    borderColor: colors.primarySoft,
    borderRadius: 20,
    borderWidth: 1.5,
    flexDirection: 'row',
    gap: spacing.xs,
    height: 40,
    maxWidth: '100%',
    paddingHorizontal: spacing.cozy,
  },
  label: { flexShrink: 1 },
  selected: { backgroundColor: colors.primary, borderColor: colors.primary },
  add: { backgroundColor: colors.white, borderColor: colors.primaryBorder },
  pressed: { opacity: 0.6 },
});
