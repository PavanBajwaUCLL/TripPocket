import { useEffect, useRef } from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';
import { Icon, Text } from '../primitives';
import { colors, spacing } from '../../theme';

const VISIBLE_MS = 2500;

interface CheckEmailDialogProps {
  visible: boolean;
  /** Called after a short delay, or as soon as the user taps. */
  onContinue: () => void;
}

export function CheckEmailDialog({ visible, onContinue }: CheckEmailDialogProps) {
  const continueRef = useRef(onContinue);
  continueRef.current = onContinue;

  useEffect(() => {
    if (!visible) return;
    const timer = setTimeout(() => continueRef.current(), VISIBLE_MS);
    return () => clearTimeout(timer);
  }, [visible]);

  return (
    <Modal
      animationType="fade"
      onRequestClose={onContinue}
      statusBarTranslucent
      transparent
      visible={visible}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Continue"
        onPress={onContinue}
        style={styles.backdrop}
      >
        <View style={styles.dialog} accessibilityLiveRegion="polite">
          <View style={styles.iconCircle}>
            <Icon name="mail-outline" size={22} color={colors.primary} />
          </View>
          <Text size="dialogTitle" weight="extrabold">
            Check your email
          </Text>
          <Text size="body" color={colors.muted} align="center">
            We have sent password recovery instructions to your email.
          </Text>
        </View>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    alignItems: 'center',
    backgroundColor: 'rgba(13,13,60,0.55)',
    flex: 1,
    justifyContent: 'center',
    padding: spacing.lg,
  },
  dialog: {
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: 22,
    gap: spacing.snug,
    maxWidth: 420,
    paddingHorizontal: 22,
    paddingVertical: spacing.xl,
    width: '100%',
  },
  iconCircle: {
    alignItems: 'center',
    backgroundColor: colors.primarySoft,
    borderRadius: 28,
    height: 56,
    justifyContent: 'center',
    width: 56,
  },
});
