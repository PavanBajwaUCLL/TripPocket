import { Pressable, StyleSheet, View } from 'react-native';
import { Icon, Text } from './primitives';
import { colors, spacing } from '../theme';

interface TravelerTabsProps {
  names: string[];
  selected: string;
  onSelect: (name: string) => void;
  /** Called when the selected traveler is tapped again. */
  onEdit: () => void;
  onAdd: () => void;
}

/** Switches between the travelers of a flight. */
export function TravelerTabs({
  names,
  selected,
  onSelect,
  onEdit,
  onAdd,
}: TravelerTabsProps) {
  return (
    <View style={styles.tabs}>
      {names.map((name) => {
        const isSelected = name === selected;
        const color = isSelected ? colors.white : colors.primary;
        return (
          <Pressable
            key={name}
            accessibilityRole="button"
            accessibilityLabel={isSelected ? `Edit ${name}` : `Show ${name}`}
            accessibilityState={{ selected: isSelected }}
            onPress={isSelected ? onEdit : () => onSelect(name)}
            style={({ pressed }) => [
              styles.tab,
              isSelected && styles.selected,
              pressed && styles.pressed,
            ]}
            testID="traveler-tab"
          >
            <View style={styles.name}>
              <Text size="bodyTight" weight="bold" color={color} numberOfLines={1}>
                {name}
              </Text>
            </View>
            {isSelected && <Icon name="pencil-outline" size={14} color={color} />}
          </Pressable>
        );
      })}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Add traveler"
        onPress={onAdd}
        style={({ pressed }) => [styles.tab, styles.add, pressed && styles.pressed]}
        testID="add-traveler-button"
      >
        <Icon name="add" size={16} color={colors.primary} />
        <Text size="bodyTight" weight="bold" color={colors.primary}>
          Add traveler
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
  name: { flexShrink: 1 },
  selected: { backgroundColor: colors.primary, borderColor: colors.primary },
  add: { backgroundColor: colors.white, borderColor: colors.primaryBorder },
  pressed: { opacity: 0.6 },
});
