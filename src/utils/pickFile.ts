import { Alert, Platform } from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import * as ImagePicker from 'expo-image-picker';
import { FileError } from '../services/fileService';
import type { PickedFile } from '../types/PickedFile';

export async function pickPhoto(): Promise<PickedFile | undefined> {
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    quality: 0.9,
  });
  if (result.canceled) return undefined;
  const { uri, fileName, mimeType } = result.assets[0];
  return { uri, name: fileName ?? 'Photo', mimeType: mimeType ?? 'image/jpeg' };
}

export async function pickDocument(): Promise<PickedFile | undefined> {
  const result = await DocumentPicker.getDocumentAsync({
    type: ['application/pdf', 'image/*'],
  });
  if (result.canceled) return undefined;
  const { uri, name, mimeType } = result.assets[0];
  return { uri, name, mimeType: mimeType ?? '' };
}

/** Takes a picture with the camera. Undefined when the user goes back. */
export async function takePicture(): Promise<PickedFile | undefined> {
  const { granted } = await ImagePicker.requestCameraPermissionsAsync();
  if (!granted) {
    throw new FileError(
      'TripPocket cannot use the camera. Allow it in the settings of your phone, or choose a file.',
    );
  }
  let result: ImagePicker.ImagePickerResult;
  try {
    result = await ImagePicker.launchCameraAsync({ mediaTypes: ['images'], quality: 0.9 });
  } catch {
    // For example in the iOS simulator, which has no camera.
    throw new FileError('The camera does not work on this device. Choose a file instead.');
  }
  if (result.canceled) return undefined;
  const { uri, fileName, mimeType } = result.assets[0];
  return { uri, name: fileName ?? 'Picture', mimeType: mimeType ?? 'image/jpeg' };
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
