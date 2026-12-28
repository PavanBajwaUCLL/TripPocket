import { useRef } from 'react';
import { Modal, Platform, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon, Text } from './primitives';
import { colors, spacing } from '../theme';
import type { PickedFile } from '../types';
import { pickDocument, pickPhoto, takePicture } from '../utils/pickFile';

interface FileSourceSheetProps {
  title: string;
  visible: boolean;
  onClose: () => void;
  /** Called with the function that opens the photos, camera or files. */
  onChoose: (pick: () => Promise<PickedFile | undefined>) => void;
  /** Without it, the file cannot be removed from here. */
  remove?: { label: string; onPress: () => void };
}

/** Sheet at the bottom of the screen to choose where a file comes from. */
export function FileSourceSheet({
  title,
  visible,
  onClose,
  onChoose,
  remove,
}: FileSourceSheetProps) {
  const insets = useSafeAreaInsets();
  const nextStep = useRef<() => void>();

  const runNextStep = () => {
    const step = nextStep.current;
    nextStep.current = undefined;
    step?.();
  };

  const closeAndThen = (step: () => void) => {
    nextStep.current = step;
    onClose();
    // iOS cannot open the photos or camera until this sheet is gone. See onDismiss.
    if (Platform.OS !== 'ios') runNextStep();
  };

  return (
    <Modal
      animationType="slide"
      onDismiss={Platform.OS === 'ios' ? runNextStep : undefined}
      onRequestClose={onClose}
      statusBarTranslucent
      transparent
      visible={visible}
    >
      <View style={styles.container}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Close"
          onPress={onClose}
          style={styles.backdrop}
          testID="sheet-backdrop"
        />
        <View
          style={[
            styles.sheet,
            { paddingBottom: Math.max(spacing.xl, insets.bottom + spacing.sm) },
          ]}
        >
          <View style={styles.handle} />
          <Text size="dialogTitle" weight="extrabold">
            {title}
          </Text>
          <View>
            <SheetRow
              icon="image-outline"
              label="Upload from photos"
              onPress={() => closeAndThen(() => onChoose(pickPhoto))}
              testID="source-photos"
            />
            <SheetRow
              icon="camera-outline"
              label="Scan with camera"
              onPress={() => closeAndThen(() => onChoose(takePicture))}
              testID="source-camera"
            />
            <SheetRow
              icon="document-outline"
              label="Choose a file"
              onPress={() => closeAndThen(() => onChoose(pickDocument))}
              testID="source-file"
            />
            {remove !== undefined && (
              <SheetRow
                icon="trash-outline"
                label={remove.label}
                isDanger
                onPress={() => closeAndThen(remove.onPress)}
                testID="source-remove"
              />
            )}
          </View>
        </View>
      </View>
    </Modal>
  );
}

interface SheetRowProps {
  icon: React.ComponentProps<typeof Icon>['name'];
  label: string;
  isDanger?: boolean;
  onPress: () => void;
  testID: string;
}

function SheetRow({ icon, label, isDanger = false, onPress, testID }: SheetRowProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
      testID={testID}
    >
      <View style={[styles.icon, isDanger && styles.dangerIcon]}>
        <Icon name={icon} size={22} color={isDanger ? colors.danger : colors.primary} />
      </View>
      <View style={styles.label}>
        <Text
          size="label"
          weight="semibold"
          color={isDanger ? colors.danger : colors.ink}
        >
          {label}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'flex-end' },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(13,13,60,0.55)',
  },
  sheet: {
    alignSelf: 'center',
    backgroundColor: colors.white,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    maxWidth: 520,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.cozy,
    width: '100%',
  },
  handle: {
    alignSelf: 'center',
    backgroundColor: colors.border,
    borderRadius: 3,
    height: 5,
    marginBottom: spacing.cozy,
    width: 44,
  },
  row: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.cozy,
    paddingVertical: 12,
  },
  pressed: { opacity: 0.6 },
  icon: {
    alignItems: 'center',
    backgroundColor: colors.primarySoft,
    borderRadius: 12,
    height: 40,
    justifyContent: 'center',
    width: 40,
  },
  dangerIcon: { backgroundColor: colors.dangerSoft },
  label: { flex: 1 },
});
