import { StyleSheet, View } from 'react-native';
import { colors } from '../theme';

interface ProgressBarProps {
  label: string;
  value: number;
  max: number;
}

export function ProgressBar({ label, value, max }: ProgressBarProps) {
  return (
    <View
      accessibilityLabel={label}
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 0, max, now: value }}
      style={styles.track}
      testID="progress-bar"
    >
      <View style={[styles.fill, { width: `${(value / Math.max(max, 1)) * 100}%` }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    backgroundColor: colors.primarySoft,
    borderRadius: 9,
    height: 8,
    overflow: 'hidden',
  },
  fill: { backgroundColor: colors.primary, borderRadius: 9, height: 8 },
});
