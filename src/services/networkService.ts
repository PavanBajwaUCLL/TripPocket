import { getNetworkStateAsync } from 'expo-network';

export async function isOffline(): Promise<boolean> {
  try {
    return (await getNetworkStateAsync()).isConnected === false;
  } catch {
    return false;
  }
}

/** Fails right away, because Supabase keeps trying for up to 30 seconds. */
export async function requireInternet(): Promise<void> {
  if (await isOffline()) throw new Error('No network connection');
}
