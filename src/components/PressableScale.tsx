import { useRef } from 'react';
import { Animated, Platform, Pressable } from 'react-native';
import type { PressableProps, StyleProp, ViewStyle } from 'react-native';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

interface PressableScaleProps extends Omit<PressableProps, 'style'> {
  style?: StyleProp<ViewStyle>;
}

/** Becomes a little smaller while it is pressed, and springs back. */
export function PressableScale({ style, ...props }: PressableScaleProps) {
  const scale = useRef(new Animated.Value(1)).current;

  const scaleTo = (toValue: number) =>
    Animated.spring(scale, {
      toValue,
      speed: 40,
      bounciness: toValue === 1 ? 6 : 0,
      useNativeDriver: Platform.OS !== 'web',
    }).start();

  return (
    <AnimatedPressable
      {...props}
      onPressIn={() => scaleTo(0.97)}
      onPressOut={() => scaleTo(1)}
      style={[style, { transform: [{ scale }] }]}
    />
  );
}
