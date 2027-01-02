import { Pressable, StyleSheet, View } from 'react-native';
import { Icon, Text } from './primitives';
import { colors, spacing } from '../theme';

interface DetailProps {
  label: string;
  /** An empty value is shown as a dash. */
  value: string;
  numberOfLines?: number;
  /** What happens on a tap. Ignored when there is no value. */
  action?: {
    icon: React.ComponentProps<typeof Icon>['name'];
    accessibilityLabel: string;
    onPress: () => void;
    testID?: string;
  };
}

/** A label with its value, on a boarding pass or hotel. */
export function Detail({ label, value, numberOfLines = 1, action }: DetailProps) {
  const isEmpty = value === '';
  const content = (
    <>
      <Text size="sm" color={colors.muted}>
        {label}
      </Text>
      <View style={styles.value}>
        <View style={styles.text}>
          <Text
            size="label"
            weight="extrabold"
            color={isEmpty ? colors.muted : action ? colors.primary : colors.ink}
            numberOfLines={numberOfLines}
          >
            {isEmpty ? '–' : value}
          </Text>
        </View>
        {action && !isEmpty && (
          <Icon name={action.icon} size={16} color={colors.primary} />
        )}
      </View>
    </>
  );

  if (action === undefined || isEmpty) return <View style={styles.detail}>{content}</View>;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={action.accessibilityLabel}
      hitSlop={spacing.xs}
      onPress={action.onPress}
      style={({ pressed }) => [styles.detail, pressed && styles.pressed]}
      testID={action.testID}
    >
      {content}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  detail: { gap: spacing.hairline },
  value: { alignItems: 'center', flexDirection: 'row', gap: spacing.xs },
  text: { flexShrink: 1 },
  pressed: { opacity: 0.6 },
});
