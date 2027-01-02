import { StyleSheet } from 'react-native';
import { colors, spacing } from '../theme';
import { Icon } from './primitives/Icon';
import { Spinner } from './primitives/Spinner';
import { Text } from './primitives/Text';
import { PressableScale } from './PressableScale';

interface StyledButtonProps {
  label: string;
  onPress: () => void;
  icon?: React.ComponentProps<typeof Icon>['name'];
  variant?: 'primary' | 'secondary' | 'outline' | 'danger';
  isLoading?: boolean;
  disabled?: boolean;
  testID?: string;
}

const LABEL_COLORS = {
  primary: colors.white,
  secondary: colors.primary,
  outline: colors.ink,
  danger: colors.danger,
} as const;

export function StyledButton({
  label,
  onPress,
  icon,
  variant = 'primary',
  isLoading = false,
  disabled = false,
  testID,
}: StyledButtonProps) {
  const labelColor = LABEL_COLORS[variant];

  return (
    <PressableScale
      accessibilityRole="button"
      onPress={onPress}
      disabled={isLoading || disabled}
      style={[
        styles.base,
        styles[variant],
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
    </PressableScale>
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
  outline: {
    backgroundColor: colors.white,
    borderColor: colors.border,
    borderWidth: 1.5,
  },
  danger: {
    backgroundColor: colors.white,
    borderColor: colors.dangerBorder,
    borderWidth: 1.5,
  },
  disabled: { opacity: 0.6 },
});
