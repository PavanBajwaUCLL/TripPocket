import { StyleSheet, View } from 'react-native';
import { Icon, Text } from './primitives';
import { useIsOffline } from '../hooks/useIsOffline';
import { colors, spacing } from '../theme';

/** Tells that the screen shows saved data. Nothing while there is internet. */
export function OfflineNotice() {
  if (!useIsOffline()) return null;

  return (
    <View
      accessibilityRole="alert"
      accessibilityLiveRegion="polite"
      style={styles.notice}
      testID="offline-notice"
    >
      <Icon name="cloud-offline-outline" size={20} color={colors.muted} />
      <View style={styles.text}>
        <Text size="bodyTight" color={colors.muted}>
          You are offline. You can view your trips, but not change them.
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  notice: {
    alignItems: 'center',
    backgroundColor: colors.field,
    borderRadius: 14,
    flexDirection: 'row',
    gap: spacing.snug,
    paddingHorizontal: spacing.cozy,
    paddingVertical: spacing.snug,
  },
  text: { flex: 1 },
});
