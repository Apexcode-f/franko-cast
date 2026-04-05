import { create } from 'zustand';
import type { User } from '@shared/types';
interface AuthState {
  user: User | null;
  login: (role: 'admin' | 'voter') => void;
  logout: () => void;
}
const MOCK_VOTER: User = { id: 'voter-1', name: 'John Doe', role: 'voter', district: 'District 1' };
const MOCK_ADMIN: User = { id: 'admin-1', name: 'Jane Admin', role: 'admin', district: 'HQ' };
export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  login: (role) => set({ user: role === 'admin' ? MOCK_ADMIN : MOCK_VOTER }),
  logout: () => set({ user: null }),
}));