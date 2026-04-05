import { create } from 'zustand';
import type { User } from '@shared/types';
interface AuthState {
  user: User | null;
  login: (user: User) => void;
  logout: () => void;
}
export const MOCK_VOTER: User = { id: 'voter-1', name: 'John Doe', role: 'voter', district: 'District 1' };
export const MOCK_ADMIN: User = { id: 'admin-1', name: 'Jane Admin', role: 'admin', district: 'HQ' };
export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  login: (user) => set({ user }),
  logout: () => set({ user: null }),
}));