import { Image, Pressable, StyleSheet, View } from 'react-native';
import { colors } from '../theme';

interface BackButtonProps {
  onPress: () => void;
  /** White button without a border, for use on a photo. */
  onImage?: boolean;
}

export function BackButton({ onPress, onImage = false }: BackButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Go back"
      onPress={onPress}
      style={({ pressed }) => [styles.touchArea, pressed && styles.pressed]}
    >
      <View style={[styles.circle, onImage && styles.onImage]}>
        <Image
          source={require('../../assets/images/icons/back.png')}
          style={styles.icon}
        />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  // 44px touch area around the 36px circle, without moving the circle.
  touchArea: {
    alignItems: 'center',
    alignSelf: 'flex-start',
    height: 44,
    justifyContent: 'center',
    margin: -4,
    width: 44,
  },
  pressed: { opacity: 0.6 },
  circle: {
    alignItems: 'center',
    borderColor: colors.border,
    borderRadius: 18,
    borderWidth: 1,
    height: 36,
    justifyContent: 'center',
    width: 36,
  },
  onImage: { backgroundColor: colors.white, borderColor: colors.white },
  icon: { height: 18, width: 18 },
});
