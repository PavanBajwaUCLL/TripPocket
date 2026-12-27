import { View } from 'react-native';
import { Text } from '../primitives';
import { colors } from '../../theme';

interface FormErrorProps {
  message?: string;
}

export function FormError({ message }: FormErrorProps) {
  if (message === undefined) return null;

  return (
    <View accessibilityRole="alert" accessibilityLiveRegion="polite" testID="form-error">
      <Text size="bodyTight" color={colors.danger}>
        {message}
      </Text>
    </View>
  );
}
