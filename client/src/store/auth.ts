import { create } from 'zustand';
import { api } from '../lib/api';

export type Role = 'admin' | 'manager' | 'cashier';

export interface User {
  id: number;
  name: string;
  email: string;
  role: Role;
}

interface AuthState {
  user: User | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

const saved = localStorage.getItem('pos_user');

export const useAuth = create<AuthState>((set) => ({
  user: saved ? (JSON.parse(saved) as User) : null,

  login: async (email, password) => {
    const { data } = await api.post('/login', { email, password });
    localStorage.setItem('pos_token', data.token);
    localStorage.setItem('pos_user', JSON.stringify(data.user));
    set({ user: data.user });
  },

  logout: async () => {
    try {
      await api.post('/logout');
    } catch {
      /* token may already be invalid */
    }
    localStorage.removeItem('pos_token');
    localStorage.removeItem('pos_user');
    set({ user: null });
  },
}));
