import { create } from 'zustand';
import api, { setToken, clearToken } from '../lib/api';

export type UserRole = 'candidate' | 'interviewer' | 'admin';

export interface User {
  email: string;
  role: UserRole;
  name: string;
  picture?: string;
  isGoogle?: boolean;
}

interface AuthState {
  user: User | null;
  isLoading: boolean;
  error: string | null;
  login: (email: string, password: string) => Promise<void>;
  loginWithGoogle: (email: string, name: string, picture?: string) => void;
  logout: () => void;
  clearError: () => void;
}

function assignRole(email: string): UserRole {
  const lower = email.toLowerCase();
  if (lower.includes('admin'))       return 'admin';
  if (lower.includes('interviewer')) return 'interviewer';
  return 'candidate';
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isLoading: false,
  error: null,

  login: async (email, password) => {
    set({ isLoading: true, error: null });
    try {
      const res = await api.post('/api/v1/auth/login', { email, password });
      setToken(res.data.access_token);
      set({
        user: {
          email,
          role: res.data.role,
          name: res.data.name,
        },
        isLoading: false,
      });
    } catch (err: any) {
      const msg = err.response?.data?.detail || 'Invalid credentials.';
      set({ error: msg, isLoading: false });
      throw err;
    }
  },

  loginWithGoogle: (email, name, picture) => {
    const role = assignRole(email);
    set({ user: { email, name, picture, role, isGoogle: true } });
  },

  logout: () => {
    clearToken();
    set({ user: null, error: null });
  },

  clearError: () => set({ error: null }),
}));