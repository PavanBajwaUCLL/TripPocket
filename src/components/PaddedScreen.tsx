import { KeyboardAvoidingView, Platform, StyleSheet, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Screen, Stack, Toast } from './primitives';
import { colors, spacing } from '../theme';

const TOP_PADDING = 56;

interface PaddedScreenProps {
  children: React.ReactNode;
  /** Stays at the bottom of the screen. */
  footer?: React.ReactNode;
  /** Short message over the screen. */
  toast?: string;
}

/** White scrolling screen that keeps clear of the notch and the keyboard. */
export function PaddedScreen({ children, footer, toast }: PaddedScreenProps) {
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
            {children}
          </Stack>
          {footer}
        </View>
      </Screen>
      <Toast message={toast ?? ''} visible={toast !== undefined} />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { backgroundColor: colors.white, flex: 1 },
  content: { flexGrow: 1, gap: spacing.md, paddingHorizontal: spacing.lg },
});
