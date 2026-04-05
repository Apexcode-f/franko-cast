import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuthStore } from '@/store/useAuthStore';
interface ProtectedRouteProps {
  children: React.ReactNode;
  role: 'admin' | 'voter';
}
export function ProtectedRoute({ children, role }: ProtectedRouteProps) {
  // Strict selector pattern: primitive fields only
  const userId = useAuthStore(s => s.user?.id);
  const userRole = useAuthStore(s => s.user?.role);
  if (!userId) {
    return <Navigate to="/" replace />;
  }
  if (userRole !== role) {
    return <Navigate to="/" replace />;
  }
  return <>{children}</>;
}