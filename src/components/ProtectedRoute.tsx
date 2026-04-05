import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuthStore } from '@/store/useAuthStore';
interface ProtectedRouteProps {
  children: React.ReactNode;
  role: 'admin' | 'voter';
}
export function ProtectedRoute({ children, role }: ProtectedRouteProps) {
  const user = useAuthStore(s => s.user);
  if (!user) {
    return <Navigate to="/" replace />;
  }
  if (user.role !== role) {
    return <Navigate to="/" replace />;
  }
  return <>{children}</>;
}