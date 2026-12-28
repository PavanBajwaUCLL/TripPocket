import { StyleSheet, View } from 'react-native';
import { Icon, Text } from './primitives';
import { colors, spacing } from '../theme';

/** Tells that something is saved, on a screen that stays open. */
export function SavedNotice({ message }: { message: string }) {
  return (
    <View accessibilityLiveRegion="polite" style={styles.notice} testID="saved-notice">
      <Icon name="checkmark-circle" size={20} color={colors.primary} />
      <View style={styles.text}>
        <Text size="bodyTight" weight="semibold">
          {message}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  notice: {
    alignItems: 'center',
    backgroundColor: colors.primarySoft,
    borderRadius: 12,
    flexDirection: 'row',
    gap: spacing.snug,
    paddingHorizontal: spacing.cozy,
    paddingVertical: spacing.snug,
  },
  text: { flex: 1 },
});
