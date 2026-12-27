import { getAuthErrorMessage } from '../services/authService';
import { useAction } from './useAction';

export function useAuthAction() {
  return useAction(getAuthErrorMessage);
}
