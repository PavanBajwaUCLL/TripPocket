import AsyncStorage from '@react-native-async-storage/async-storage';

// Raise the version when the shape of the saved data changes.
const PREFIX = 'trippocket.saved.v3.';

/** Reads data that was saved on the device for use without internet. */
export async function readSaved<T>(key: string): Promise<T | null> {
  try {
    const value = await AsyncStorage.getItem(PREFIX + key);
    return value === null ? null : (JSON.parse(value) as T);
  } catch {
    return null;
  }
}

/** The app also works when saving fails, for example because storage is full. */
export async function save(key: string, value: unknown): Promise<void> {
  try {
    await AsyncStorage.setItem(PREFIX + key, JSON.stringify(value));
  } catch (error) {
    if (__DEV__) console.warn('Not saved on this device:', error);
  }
}

export async function clearSaved(): Promise<void> {
  try {
    const keys = await AsyncStorage.getAllKeys();
    await AsyncStorage.multiRemove(
      keys.filter((key) => key.startsWith('trippocket.saved.')),
    );
  } catch (error) {
    if (__DEV__) console.warn('Saved data not removed:', error);
  }
}
