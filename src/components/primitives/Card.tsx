import { View, StyleSheet } from 'react-native';
import { colors, spacing } from '../../theme';
import { PressableScale } from '../PressableScale';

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
      <PressableScale
        accessibilityLabel={accessibilityLabel}
        accessibilityRole="button"
        onPress={onPress}
        style={[styles.base, styles[variant]]}
        testID={testID}
      >
        {children}
      </PressableScale>
    );
  }

  return <View style={[styles.base, styles[variant]]}>{children}</View>;
}

const styles = StyleSheet.create({
  base: {},
  plain: {},
  outlined: {
    backgroundColor: colors.white,
    borderColor: colors.border,
    borderRadius: 18,
    borderWidth: 1,
    paddingHorizontal: spacing.cozy,
    paddingVertical: 13,
  },
});
