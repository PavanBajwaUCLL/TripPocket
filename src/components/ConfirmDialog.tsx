import { Modal, Pressable, StyleSheet, View } from 'react-native';
import { Icon, Text } from './primitives';
import { StyledButton } from './StyledButton';
import { colors, spacing } from '../theme';

interface ConfirmDialogProps {
  visible: boolean;
  title: string;
  description: string;
  confirmLabel: string;
  cancelLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
  /** iOS only, see useAfterDismiss. */
  onDismiss?: () => void;
}

/** Asks for confirmation before something is deleted. */
export function ConfirmDialog({
  visible,
  title,
  description,
  confirmLabel,
  cancelLabel = 'Cancel',
  onConfirm,
  onCancel,
  onDismiss,
}: ConfirmDialogProps) {
  return (
    <Modal
      animationType="fade"
      onDismiss={onDismiss}
      onRequestClose={onCancel}
      statusBarTranslucent
      transparent
      visible={visible}
    >
      <View style={styles.container}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Close"
          onPress={onCancel}
          style={styles.backdrop}
        />
        <View style={styles.dialog}>
          <View style={styles.iconCircle}>
            <Icon name="trash-outline" size={22} color={colors.danger} />
          </View>
          <Text size="dialogTitle" weight="extrabold" align="center">
            {title}
          </Text>
          <Text size="body" color={colors.muted} align="center">
            {description}
          </Text>
          <View style={styles.buttons}>
            <StyledButton
              label={confirmLabel}
              variant="danger"
              onPress={onConfirm}
              testID="confirm-button"
            />
            <StyledButton
              label={cancelLabel}
              variant="secondary"
              onPress={onCancel}
              testID="cancel-button"
            />
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
    padding: spacing.lg,
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(13,13,60,0.55)',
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
    backgroundColor: colors.dangerSoft,
    borderRadius: 28,
    height: 56,
    justifyContent: 'center',
    width: 56,
  },
  buttons: { alignSelf: 'stretch', gap: spacing.snug, marginTop: spacing.sm },
});
