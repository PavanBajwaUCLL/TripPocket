import { StyleSheet, View } from 'react-native';
import { BackButton } from './BackButton';
import { PaddedScreen } from './PaddedScreen';
import { Text } from './primitives';
import { colors, spacing } from '../theme';

interface DetailScreenProps {
  title: string;
  subtitle?: string;
  /** Name of the previous screen, next to the back button. */
  backLabel: string;
  onBack: () => void;
  children: React.ReactNode;
  footer?: React.ReactNode;
}

/** Layout of every screen below the tabs: back button, title, content and button. */
export function DetailScreen({
  title,
  subtitle,
  backLabel,
  onBack,
  children,
  footer,
}: DetailScreenProps) {
  return (
    <PaddedScreen footer={footer}>
      <View style={styles.back}>
        <BackButton onPress={onBack} />
        <Text weight="semibold">{backLabel}</Text>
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
      {children}
    </PaddedScreen>
  );
}

const styles = StyleSheet.create({
  back: { alignItems: 'center', flexDirection: 'row', gap: spacing.snug },
  heading: { gap: spacing.tight },
});
