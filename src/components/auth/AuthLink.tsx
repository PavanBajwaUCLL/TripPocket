import { Pressable, StyleSheet } from 'react-native';
import { Text } from '../primitives';
import { colors } from '../../theme';

interface AuthLinkProps {
  /** Plain text in front of the link. */
  prefix?: string;
  label: string;
  onPress: () => void;
  align?: 'center' | 'flex-end';
  disabled?: boolean;
  testID?: string;
}

export function AuthLink({
  prefix,
  label,
  onPress,
  align = 'center',
  disabled = false,
  testID,
}: AuthLinkProps) {
  return (
    <Pressable
      accessibilityRole="link"
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.touchArea,
        { alignSelf: align },
        pressed && styles.pressed,
      ]}
      testID={testID}
    >
      <Text size="bodyTight" color={colors.muted}>
        {prefix !== undefined && `${prefix} `}
        <Text size="bodyTight" weight="semibold" color={colors.primary}>
          {label}
        </Text>
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  // Larger touch area that does not change the spacing.
  touchArea: { marginVertical: -14, paddingVertical: 14 },
  pressed: { opacity: 0.6 },
});
