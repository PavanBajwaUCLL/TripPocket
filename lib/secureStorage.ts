import * as SecureStore from 'expo-secure-store';

// SecureStore (iOS Keychain / Android Keystore) is meant for values up to about 2 KB.
// A Supabase session can be larger, so it is stored in several chunks.
const CHUNK_SIZE = 1800;

const countKey = (key: string) => `${key}.count`;
const chunkKey = (key: string, index: number) => `${key}.${index}`;

async function getChunkCount(key: string): Promise<number> {
  const count = await SecureStore.getItemAsync(countKey(key));
  return count === null ? 0 : Number(count);
}

export const secureStorage = {
  async getItem(key: string): Promise<string | null> {
    const count = await getChunkCount(key);
    if (count === 0) return null;

    const chunks = await Promise.all(
      Array.from({ length: count }, (_, index) =>
        SecureStore.getItemAsync(chunkKey(key, index)),
      ),
    );
    if (chunks.includes(null)) return null;

    try {
      return decodeURIComponent(chunks.join(''));
    } catch {
      return null;
    }
  },

  async setItem(key: string, value: string): Promise<void> {
    await secureStorage.removeItem(key);

    // Encoding first keeps every character one byte, so a chunk never exceeds the limit.
    const encoded = encodeURIComponent(value);
    const count = Math.ceil(encoded.length / CHUNK_SIZE);
    for (let index = 0; index < count; index += 1) {
      const start = index * CHUNK_SIZE;
      await SecureStore.setItemAsync(
        chunkKey(key, index),
        encoded.slice(start, start + CHUNK_SIZE),
      );
    }
    await SecureStore.setItemAsync(countKey(key), String(count));
  },

  async removeItem(key: string): Promise<void> {
    const count = await getChunkCount(key);
    await SecureStore.deleteItemAsync(countKey(key));
    for (let index = 0; index < count; index += 1) {
      await SecureStore.deleteItemAsync(chunkKey(key, index));
    }
  },
};
