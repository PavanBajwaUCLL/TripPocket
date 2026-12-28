import { Pressable, StyleSheet, View } from 'react-native';
import { Icon, Text } from './primitives';
import { colors, spacing } from '../theme';
import type { TimelineItem } from '../types';

const ICONS = {
  flight: 'paper-plane-outline',
  hotel: 'bed-outline',
  transport: 'train-outline',
  ticket: 'ticket-outline',
  plan: 'calendar-outline',
} as const satisfies Record<TimelineItem['kind'], string>;

interface TimelineRowProps {
  kind: TimelineItem['kind'];
  /** The time or date on the left. Empty when it is the same as above. */
  label: string;
  title: string;
  subtitle: string;
  onPress: () => void;
}

/** A booking opens with a tap, a plan of the traveler can be edited. */
export function TimelineRow({
  kind,
  label,
  title,
  subtitle,
  onPress,
}: TimelineRowProps) {
  const isPlan = kind === 'plan';

  return (
    <View style={styles.row}>
      <View style={styles.label}>
        <Text size="bodyTight" weight="extrabold">
          {label}
        </Text>
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={[isPlan ? 'Edit' : 'Open', label, title, subtitle]
          .filter((part) => part !== '')
          .join(', ')}
        onPress={onPress}
        style={({ pressed }) => [styles.card, pressed && styles.pressed]}
        testID={isPlan ? 'timeline-plan' : 'timeline-booking'}
      >
        <View style={styles.icon}>
          <Icon name={ICONS[kind]} size={22} color={colors.primary} />
        </View>
        <View style={styles.text}>
          <Text weight="extrabold">{title}</Text>
          {subtitle !== '' && (
            <Text size="bodyTight" color={colors.muted}>
              {subtitle}
            </Text>
          )}
        </View>
        {isPlan ? (
          <View style={styles.pencil}>
            <Icon name="pencil-outline" size={18} color={colors.muted} />
          </View>
        ) : (
          <Icon name="chevron-forward" size={18} color={colors.muted} />
        )}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 12 },
  label: { paddingTop: spacing.md, width: 48 },
  card: {
    alignItems: 'center',
    backgroundColor: colors.white,
    borderColor: colors.border,
    borderRadius: 18,
    borderWidth: 1,
    flex: 1,
    flexDirection: 'row',
    gap: 12,
    padding: 12,
  },
  pressed: { opacity: 0.6 },
  icon: {
    alignItems: 'center',
    backgroundColor: colors.primarySoft,
    borderRadius: 12,
    height: 40,
    justifyContent: 'center',
    width: 40,
  },
  text: { flex: 1, gap: spacing.hairline },
  pencil: {
    alignItems: 'center',
    backgroundColor: colors.field,
    borderRadius: 12,
    height: 40,
    justifyContent: 'center',
    width: 40,
  },
});
