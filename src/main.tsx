import '@/lib/errorReporter';
import { enableMapSet } from "immer";
enableMapSet();
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import {
  createBrowserRouter,
  RouterProvider,
  Navigate
} from "react-router-dom";
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { RouteErrorBoundary } from '@/components/RouteErrorBoundary';
import '@/index.css'
import { AuthPage } from '@/pages/AuthPage';
import { VoterDashboard } from '@/pages/voter/VoterDashboard';
import { VotingBooth } from '@/pages/voter/VotingBooth';
import { AdminDashboard } from '@/pages/admin/AdminDashboard';
import { AppLayout } from '@/components/layout/AppLayout';
import { useAuthStore } from '@/store/useAuthStore';
const queryClient = new QueryClient();
const ProtectedRoute = ({ children, role }: { children: React.ReactNode, role: 'admin' | 'voter' }) => {
  const user = useAuthStore(s => s.user);
  if (!user) return <Navigate to="/" replace />;
  if (user.role !== role) return <Navigate to="/" replace />;
  return <>{children}</>;
};
const router = createBrowserRouter([
  {
    path: "/",
    element: <AuthPage />,
    errorElement: <RouteErrorBoundary />,
  },
  {
    path: "/voter",
    element: <ProtectedRoute role="voter"><VoterDashboard /></ProtectedRoute>,
    errorElement: <RouteErrorBoundary />,
  },
  {
    path: "/voter/election/:id",
    element: <ProtectedRoute role="voter"><VotingBooth /></ProtectedRoute>,
    errorElement: <RouteErrorBoundary />,
  },
  {
    path: "/admin",
    element: <ProtectedRoute role="admin"><AppLayout><AdminDashboard /></AppLayout></ProtectedRoute>,
    errorElement: <RouteErrorBoundary />,
  }
]);
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <ErrorBoundary>
        <RouterProvider router={router} />
      </ErrorBoundary>
    </QueryClientProvider>
  </StrictMode>,
)