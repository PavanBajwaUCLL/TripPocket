import { Platform, RefreshControl, ScrollView, View, StyleSheet } from 'react-native';
import { colors, spacing } from '../../theme';

interface ScreenProps {
  children: React.ReactNode;
  padding?: 'none' | 'sm' | 'md' | 'lg';
  scrollable?: boolean;
  backgroundColor?: string;
  /** Enables pull to refresh on a scrollable screen. */
  onRefresh?: () => void;
  isRefreshing?: boolean;
}

export function Screen({
  children,
  padding = 'md',
  scrollable = true,
  backgroundColor,
  onRefresh,
  isRefreshing = false,
}: ScreenProps) {
  const background = backgroundColor !== undefined && { backgroundColor };

  if (!scrollable) {
    return (
      <View style={[styles.container, styles[padding], background]}>
        {children}
      </View>
    );
  }

  return (
    <ScrollView
      style={[styles.scroll, background]}
      contentContainerStyle={[styles.content, styles[padding]]}
      // Otherwise the first tap on a button only closes the keyboard.
      keyboardShouldPersistTaps="handled"
      // Dragging the screen closes the keyboard. A browser does this by itself.
      keyboardDismissMode={Platform.OS === 'web' ? 'none' : 'on-drag'}
      refreshControl={
        onRefresh && (
          <RefreshControl
            colors={[colors.primary]}
            onRefresh={onRefresh}
            refreshing={isRefreshing}
            tintColor={colors.primary}
          />
        )
      }
    >
      {children}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1 },
  container: { flex: 1 },
  content: { flexGrow: 1 },
  none: {},
  sm: { padding: spacing.sm },
  md: { padding: spacing.md },
  lg: { padding: spacing.lg },
});
