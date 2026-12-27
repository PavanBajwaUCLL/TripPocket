import { create } from 'zustand';
import {
  login as loginService,
  logout as logoutService,
  onUserChange,
} from '../services/authService';
import type { User } from '../types/User';

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  /** False until the saved session has been read. */
  isReady: boolean;
  /** True between entering a recovery code and saving the new password. */
  isRecovering: boolean;
  /** Address the recovery code was sent to. */
  recoveryEmail: string | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  setRecovering: (isRecovering: boolean) => void;
  setRecoveryEmail: (email: string | null) => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isAuthenticated: false,
  isLoading: false,
  isReady: false,
  isRecovering: false,
  recoveryEmail: null,
  login: async (email, password) => {
    set({ isLoading: true });
    try {
      const user = await loginService(email, password);
      set({ user, isAuthenticated: true, isLoading: false });
    } catch (error) {
      set({ isLoading: false });
      throw error;
    }
  },
  logout: async () => {
    await logoutService();
    set({ user: null, isAuthenticated: false });
  },
  setRecovering: (isRecovering) => set({ isRecovering }),
  setRecoveryEmail: (recoveryEmail) => set({ recoveryEmail }),
}));

/** Keeps the store equal to the Supabase session. Returns the unsubscribe function. */
export function startAuthListener(): () => void {
  return onUserChange((user) =>
    useAuthStore.setState({
      user,
      isAuthenticated: user !== null,
      isReady: true,
    }),
  );
}
