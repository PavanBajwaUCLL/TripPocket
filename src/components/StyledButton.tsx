import { Pressable, StyleSheet } from 'react-native';
import { colors, spacing } from '../theme';
import { Icon } from './primitives/Icon';
import { Spinner } from './primitives/Spinner';
import { Text } from './primitives/Text';

interface StyledButtonProps {
  label: string;
  onPress: () => void;
  icon?: React.ComponentProps<typeof Icon>['name'];
  variant?: 'primary' | 'secondary';
  isLoading?: boolean;
  disabled?: boolean;
  testID?: string;
}

export function StyledButton({
  label,
  onPress,
  icon,
  variant = 'primary',
  isLoading = false,
  disabled = false,
  testID,
}: StyledButtonProps) {
  const labelColor = variant === 'primary' ? colors.white : colors.primary;

  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      disabled={isLoading || disabled}
      style={({ pressed }) => [
        styles.base,
        styles[variant],
        pressed && styles.pressed,
        (isLoading || disabled) && styles.disabled,
      ]}
      testID={testID}
    >
      {isLoading ? (
        <Spinner size="small" color={labelColor} />
      ) : (
        <>
          {icon !== undefined && <Icon name={icon} size={20} color={labelColor} />}
          <Text size="label" weight="extrabold" color={labelColor}>
            {label}
          </Text>
        </>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    alignItems: 'center',
    alignSelf: 'stretch',
    borderRadius: 14,
    flexDirection: 'row',
    gap: spacing.sm,
    height: 52,
    justifyContent: 'center',
  },
  primary: { backgroundColor: colors.primary },
  secondary: { backgroundColor: colors.primarySoft },
  pressed: { opacity: 0.85 },
  disabled: { opacity: 0.6 },
});
