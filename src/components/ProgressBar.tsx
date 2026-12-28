import { useEffect, useRef } from 'react';
import { Animated, StyleSheet, View } from 'react-native';
import { colors } from '../theme';

interface ProgressBarProps {
  label: string;
  value: number;
  max: number;
}

export function ProgressBar({ label, value, max }: ProgressBarProps) {
  const part = value / Math.max(max, 1);
  const fill = useRef(new Animated.Value(part)).current;

  useEffect(() => {
    // The native driver cannot change a width.
    const animation = Animated.timing(fill, {
      toValue: part,
      duration: 250,
      useNativeDriver: false,
    });
    animation.start();
    return () => animation.stop();
  }, [fill, part]);

  const width = fill.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] });

  return (
    <View
      accessibilityLabel={label}
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 0, max, now: value }}
      style={styles.track}
      testID="progress-bar"
    >
      <Animated.View style={[styles.fill, { width }]} />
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
