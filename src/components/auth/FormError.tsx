import { StyleSheet, View } from 'react-native';
import { Icon, Text } from '../primitives';
import { colors, spacing } from '../../theme';

interface FormErrorProps {
  message?: string;
}

export function FormError({ message }: FormErrorProps) {
  if (message === undefined) return null;

  return (
    <View
      accessibilityRole="alert"
      accessibilityLiveRegion="polite"
      style={styles.box}
      testID="form-error"
    >
      <Icon name="alert-circle" size={20} color={colors.danger} />
      <View style={styles.text}>
        <Text size="bodyTight" weight="semibold" color={colors.danger}>
          {message}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    alignItems: 'center',
    backgroundColor: colors.dangerSoft,
    borderRadius: 14,
    flexDirection: 'row',
    gap: spacing.snug,
    paddingHorizontal: spacing.cozy,
    paddingVertical: spacing.snug,
  },
  text: { flex: 1 },
});
