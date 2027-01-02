import { StyleSheet, View } from 'react-native';
import { BackButton } from './BackButton';
import { OfflineNotice } from './OfflineNotice';
import { PaddedScreen } from './PaddedScreen';
import { Text } from './primitives';
import { colors, spacing } from '../theme';

interface DetailScreenProps {
  title: string;
  subtitle?: string;
  /** Name of the previous screen, next to the back button. */
  backLabel: string;
  onBack: () => void;
  /** Button at the top right. */
  action?: React.ReactNode;
  children: React.ReactNode;
  footer?: React.ReactNode;
  /** Short message over the screen. */
  toast?: string;
}

/** Layout of every screen below the tabs: back button, title, content and button. */
export function DetailScreen({
  title,
  subtitle,
  backLabel,
  onBack,
  action,
  children,
  footer,
  toast,
}: DetailScreenProps) {
  return (
    <PaddedScreen footer={footer} toast={toast}>
      <View style={styles.back}>
        <BackButton onPress={onBack} />
        <View style={styles.backLabel}>
          <Text weight="semibold" numberOfLines={1}>
            {backLabel}
          </Text>
        </View>
        {action}
      </View>
      <View style={styles.heading}>
        <Text size="pageTitle" weight="extrabold">
          {title}
        </Text>
        {subtitle !== undefined && (
          <Text size="bodyTight" color={colors.muted}>
            {subtitle}
          </Text>
        )}
      </View>
      <OfflineNotice />
      {children}
    </PaddedScreen>
  );
}

const styles = StyleSheet.create({
  back: { alignItems: 'center', flexDirection: 'row', gap: spacing.snug },
  backLabel: { flex: 1 },
  heading: { gap: spacing.tight },
});
