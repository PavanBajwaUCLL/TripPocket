import { StyleSheet, View } from 'react-native';
import { BackButton } from '../BackButton';
import { PaddedScreen } from '../PaddedScreen';
import { Text } from '../primitives';
import { colors, spacing } from '../../theme';

interface AuthScreenProps {
  title: string;
  subtitle: string;
  /** Leave out on a screen without a previous step. */
  onBack?: () => void;
  children: React.ReactNode;
  /** Stays at the bottom of the screen. */
  footer?: React.ReactNode;
}

export function AuthScreen({
  title,
  subtitle,
  onBack,
  children,
  footer,
}: AuthScreenProps) {
  return (
    <PaddedScreen footer={footer}>
      {onBack !== undefined ? (
        <BackButton onPress={onBack} />
      ) : (
        <View style={styles.backPlaceholder} />
      )}
      <View style={styles.heading}>
        <Text size="screenTitle" weight="extrabold" align="center">
          {title}
        </Text>
        <Text size="body" color={colors.muted} align="center">
          {subtitle}
        </Text>
      </View>
      {children}
    </PaddedScreen>
  );
}

const styles = StyleSheet.create({
  // Keeps the title at the same height as on screens with a back button.
  backPlaceholder: { height: 36 },
  heading: { gap: spacing.sm, paddingTop: spacing.sm },
});
