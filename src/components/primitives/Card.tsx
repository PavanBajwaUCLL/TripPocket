import { View, Pressable, StyleSheet } from 'react-native';
import { colors, spacing } from '../../theme';

interface CardProps {
  children: React.ReactNode;
  onPress?: () => void;
  variant?: 'plain' | 'outlined';
  accessibilityLabel?: string;
  testID?: string;
}

export function Card({
  children,
  onPress,
  variant = 'plain',
  accessibilityLabel,
  testID,
}: CardProps) {
  if (onPress !== undefined) {
    return (
      <Pressable
        accessibilityLabel={accessibilityLabel}
        accessibilityRole="button"
        onPress={onPress}
        style={({ pressed }) => [
          styles.base,
          styles[variant],
          pressed && styles.pressed,
        ]}
        testID={testID}
      >
        {children}
      </Pressable>
    );
  }

  return <View style={[styles.base, styles[variant]]}>{children}</View>;
}

const styles = StyleSheet.create({
  base: {},
  plain: {},
  pressed: { opacity: 0.85 },
  outlined: {
    backgroundColor: colors.white,
    borderColor: colors.border,
    borderRadius: 18,
    borderWidth: 1,
    paddingHorizontal: spacing.cozy,
    paddingVertical: 13,
  },
});
