import { Image, Modal, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { WebView } from 'react-native-webview';
import { BackButton } from './BackButton';
import { colors, spacing } from '../theme';

interface FileViewerProps {
  /** Location of the file on this device. */
  uri: string;
  isPdf: boolean;
  isOpen: boolean;
  onClose: () => void;
}

/** Shows a file on the whole screen, also without internet. Pinch to zoom on iOS. */
export function FileViewer({ uri, isPdf, isOpen, onClose }: FileViewerProps) {
  const insets = useSafeAreaInsets();

  return (
    <Modal animationType="slide" onRequestClose={onClose} visible={isOpen}>
      <View
        style={[
          styles.screen,
          { paddingBottom: insets.bottom, paddingTop: insets.top + spacing.sm },
        ]}
      >
        <View style={styles.header}>
          <BackButton onPress={onClose} />
        </View>
        {isPdf ? (
          <WebView
            allowingReadAccessToURL={uri}
            originWhitelist={['file://*']}
            source={{ uri }}
            style={styles.file}
          />
        ) : (
          <ScrollView
            centerContent
            contentContainerStyle={styles.file}
            maximumZoomScale={4}
          >
            <Image source={{ uri }} resizeMode="contain" style={styles.file} />
          </ScrollView>
        )}
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  screen: { backgroundColor: colors.white, flex: 1 },
  header: { paddingBottom: spacing.sm, paddingHorizontal: spacing.lg },
  file: { flex: 1 },
});
