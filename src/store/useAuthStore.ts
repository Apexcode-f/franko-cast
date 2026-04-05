import { create } from 'zustand';
import type { User } from '@shared/types';
interface AuthState {
  user: User | null;
  login: (user: User) => void;
  logout: () => void;
  updateUser: (updates: Partial<User>) => void;
}
export const MOCK_VOTER: User = {
  id: '+233201234567',
  name: 'John Doe',
  role: 'voter',
  district: 'Accra Central',
  phone: '+233201234567'
};
export const MOCK_GUEST_VOTER: User = {
  id: 'guest_voter',
  name: 'New Voter',
  role: 'voter',
  district: '',
  phone: ''
};
export const MOCK_ADMIN: User = {
  id: '+233509876543',
  name: 'Jane Admin',
  role: 'admin',
  district: 'National HQ',
  phone: '+233509876543'
};
export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  login: (user) => set({ user }),
  logout: () => set({ user: null }),
  updateUser: (updates) => set((state) => ({
    user: state.user ? { ...state.user, ...updates } : null
  })),
}));