import { Pressable, StyleSheet, View } from 'react-native';
import { Icon, Text } from './primitives';
import { colors, spacing } from '../theme';

interface TripSectionCardProps {
  icon: React.ComponentProps<typeof Icon>['name'];
  title: string;
  subtitle: string;
  /** A tile stands next to another one, a row uses the full width. */
  variant: 'tile' | 'row';
  count?: number;
  /** Without it the section has no screen yet and cannot be tapped. */
  onPress?: () => void;
}

/** One section of a trip. */
export function TripSectionCard({
  icon,
  title,
  subtitle,
  variant,
  count,
  onPress,
}: TripSectionCardProps) {
  return (
    <Pressable
      accessibilityLabel={`${title}, ${subtitle}`}
      accessibilityRole={onPress && 'button'}
      disabled={onPress === undefined}
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        styles[variant],
        pressed && styles.pressed,
      ]}
      testID={`section-${title.toLowerCase()}`}
    >
      <View style={styles.iconTile}>
        <Icon name={icon} size={22} color={colors.primary} />
      </View>
      <View style={variant === 'row' && styles.rowText}>
        <Text size="label" weight="extrabold">
          {title}
        </Text>
        <Text size="body" color={colors.muted} numberOfLines={1}>
          {subtitle}
        </Text>
      </View>
      {count !== undefined && count > 0 && (
        <View style={styles.count}>
          <Text size="sm" weight="extrabold" color={colors.primary}>
            {count}
          </Text>
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.white,
    borderColor: colors.border,
    borderRadius: 18,
    borderWidth: 1,
  },
  pressed: { opacity: 0.6 },
  tile: { flex: 1, gap: spacing.snug, padding: spacing.md },
  row: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.cozy,
    padding: spacing.cozy,
  },
  iconTile: {
    alignItems: 'center',
    backgroundColor: colors.primarySoft,
    borderRadius: 12,
    height: 40,
    justifyContent: 'center',
    width: 40,
  },
  rowText: { flex: 1 },
  count: {
    backgroundColor: colors.primarySoft,
    borderRadius: 99,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
});
