import { useNetworkState } from 'expo-network';

export function useIsOffline(): boolean {
  return useNetworkState().isConnected === false;
}
