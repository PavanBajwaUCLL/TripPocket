import { KeyboardAvoidingView, Platform, StyleSheet, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BackButton } from '../BackButton';
import { Screen, Stack, Text } from '../primitives';
import { colors, spacing } from '../../theme';

const TOP_PADDING = 56;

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
  const insets = useSafeAreaInsets();

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={styles.screen}
    >
      <StatusBar style="dark" />
      <Screen padding="none" backgroundColor={colors.white}>
        <View
          style={[
            styles.content,
            {
              paddingBottom: Math.max(spacing.lg, insets.bottom),
              paddingTop: Math.max(TOP_PADDING, insets.top + spacing.md),
            },
          ]}
        >
          <Stack gap="md" flex={1}>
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
          </Stack>
          {footer}
        </View>
      </Screen>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { backgroundColor: colors.white, flex: 1 },
  content: { flexGrow: 1, gap: spacing.md, paddingHorizontal: spacing.lg },
  // Keeps the title at the same height as on screens with a back button.
  backPlaceholder: { height: 36 },
  heading: { gap: spacing.sm, paddingTop: spacing.sm },
});
