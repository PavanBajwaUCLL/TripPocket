import { useEffect, useRef, useState } from 'react';
import { Animated, Platform, StyleSheet } from 'react-native';
import { colors, spacing } from '../../theme';
import { Text } from './Text';

interface ToastProps {
  message: string;
  variant?: 'default' | 'success' | 'error';
  visible: boolean;
}

/** Slides in from below, and fades out again. */
export function Toast({ message, variant = 'default', visible }: ToastProps) {
  const progress = useRef(new Animated.Value(0)).current;
  // Keeps the message on the screen while it fades out.
  const [shown, setShown] = useState<string>();
  if (visible && shown !== message) setShown(message);

  useEffect(() => {
    const animation = Animated.timing(progress, {
      toValue: visible ? 1 : 0,
      duration: 220,
      useNativeDriver: Platform.OS !== 'web',
    });
    animation.start(({ finished }) => {
      if (finished && !visible) setShown(undefined);
    });
    return () => animation.stop();
  }, [progress, visible]);

  if (shown === undefined) return null;

  const translateY = progress.interpolate({ inputRange: [0, 1], outputRange: [24, 0] });
  return (
    <Animated.View
      accessibilityLiveRegion="polite"
      accessibilityRole="alert"
      pointerEvents="none"
      style={[
        styles.base,
        styles[variant],
        { opacity: progress, transform: [{ translateY }] },
      ]}
      testID="toast"
    >
      <Text size="bodyTight" weight="semibold" color={colors.white}>
        {shown}
      </Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  // Lies over the screen, so nothing moves when it appears.
  base: {
    borderRadius: 14,
    bottom: spacing.xl,
    left: spacing.lg,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.cozy,
    position: 'absolute',
    right: spacing.lg,
  },
  default: { backgroundColor: colors.ink },
  success: { backgroundColor: colors.primary },
  error: { backgroundColor: colors.danger },
});
