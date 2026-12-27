import { Alert, Platform } from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import * as ImagePicker from 'expo-image-picker';
import type { PickedFile } from '../types/PickedFile';

async function pickPhoto(): Promise<PickedFile | undefined> {
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    quality: 0.9,
  });
  if (result.canceled) return undefined;
  const { uri, fileName, mimeType } = result.assets[0];
  return { uri, name: fileName ?? 'Photo', mimeType: mimeType ?? 'image/jpeg' };
}

async function pickDocument(): Promise<PickedFile | undefined> {
  const result = await DocumentPicker.getDocumentAsync({
    type: ['application/pdf', 'image/*'],
  });
  if (result.canceled) return undefined;
  const { uri, name, mimeType } = result.assets[0];
  return { uri, name, mimeType: mimeType ?? '' };
}

/** Lets the user choose a photo or PDF. Undefined when nothing was chosen. */
export function pickFile(title: string): Promise<PickedFile | undefined> {
  // The file window of a browser shows photos and documents together.
  if (Platform.OS === 'web') return pickDocument();

  return new Promise((resolve, reject) => {
    Alert.alert(
      title,
      'Where is your file?',
      [
        { text: 'Photos', onPress: () => pickPhoto().then(resolve, reject) },
        { text: 'Files', onPress: () => pickDocument().then(resolve, reject) },
        { text: 'Cancel', style: 'cancel', onPress: () => resolve(undefined) },
      ],
      { cancelable: true, onDismiss: () => resolve(undefined) },
    );
  });
}
