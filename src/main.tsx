import '@/lib/errorReporter';
import { enableMapSet } from "immer";
enableMapSet();

import { createRoot } from 'react-dom/client'
import {
  createBrowserRouter,
  RouterProvider
} from "react-router-dom";
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { HelmetProvider } from 'react-helmet-async';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { RouteErrorBoundary } from '@/components/RouteErrorBoundary';
import '@/index.css'
import { AuthPage } from '@/pages/AuthPage';
import { VoterDashboard } from '@/pages/voter/VoterDashboard';
import { VotingBooth } from '@/pages/voter/VotingBooth';
import { ElectionResults } from '@/pages/voter/ElectionResults';
import { PublicElectionLanding } from '@/pages/voter/PublicElectionLanding';
import { AdminDashboard } from '@/pages/admin/AdminDashboard';
import { AdminElections } from '@/pages/admin/AdminElections';
import { AdminVoters } from '@/pages/admin/AdminVoters';
import { AppLayout } from '@/components/layout/AppLayout';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { ThemeProvider } from 'next-themes';
import { Toaster } from '@/components/ui/sonner';
const queryClient = new QueryClient();
const router = createBrowserRouter([
  {
    path: "/",
    element: <AuthPage />,
    errorElement: <RouteErrorBoundary />,
  },
  {
    path: "/public/election/:id",
    element: <PublicElectionLanding />,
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
    path: "/voter/results/:id",
    element: <ProtectedRoute role="voter"><ElectionResults /></ProtectedRoute>,
    errorElement: <RouteErrorBoundary />,
  },
  {
    path: "/admin",
    element: <ProtectedRoute role="admin"><AppLayout><AdminDashboard /></AppLayout></ProtectedRoute>,
    errorElement: <RouteErrorBoundary />,
  },
  {
    path: "/admin/elections",
    element: <ProtectedRoute role="admin"><AppLayout><AdminElections /></AppLayout></ProtectedRoute>,
    errorElement: <RouteErrorBoundary />,
  },
  {
    path: "/admin/voters",
    element: <ProtectedRoute role="admin"><AppLayout><AdminVoters /></AppLayout></ProtectedRoute>,
    errorElement: <RouteErrorBoundary />,
  }
]);
createRoot(document.getElementById('root')!).render(
  <HelmetProvider>
    <QueryClientProvider client={queryClient}>
      <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
        <ErrorBoundary>
          <RouterProvider router={router} />
          <Toaster richColors closeButton />
        </ErrorBoundary>
      </ThemeProvider>
    </QueryClientProvider>
  </HelmetProvider>,
)