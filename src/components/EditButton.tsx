import { Pressable, StyleSheet, View } from 'react-native';
import { Icon } from './primitives';
import { colors } from '../theme';

interface EditButtonProps {
  accessibilityLabel: string;
  onPress: () => void;
}

/** Round pencil button, the counterpart of the back button. */
export function EditButton({ accessibilityLabel, onPress }: EditButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      style={({ pressed }) => [styles.touchArea, pressed && styles.pressed]}
      testID="edit-button"
    >
      <View style={styles.circle}>
        <Icon name="pencil-outline" size={18} color={colors.ink} />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  // 44px touch area around the 36px circle, without moving the circle.
  touchArea: {
    alignItems: 'center',
    height: 44,
    justifyContent: 'center',
    margin: -4,
    width: 44,
  },
  pressed: { opacity: 0.6 },
  circle: {
    alignItems: 'center',
    borderColor: colors.border,
    borderRadius: 18,
    borderWidth: 1,
    height: 36,
    justifyContent: 'center',
    width: 36,
  },
});
