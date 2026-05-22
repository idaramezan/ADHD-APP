import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { AuthResult } from '@workspace/api-client-react';

interface AuthState {
  user: AuthResult | null;
  setUser: (user: AuthResult) => void;
  clearUser: () => void;
}

export const useAuth = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      setUser: (user) => set({ user }),
      clearUser: () => set({ user: null }),
    }),
    {
      name: 'focusflow-auth-storage',
    }
  )
);
