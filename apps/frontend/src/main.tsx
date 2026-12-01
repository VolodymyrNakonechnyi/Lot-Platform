import { StrictMode, type ReactElement } from 'react';
import { createRoot } from 'react-dom/client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import './index.css';
import App from './App.tsx';
import VerifyEmail from './VerifyEmail.tsx';
import SignIn from './SignIn.tsx';
import ResetPassword from './ResetPassword.tsx';
import AdminApp from './admin/AdminApp.tsx';

const ROUTES: Record<string, ReactElement> = {
  '/verify-email': <VerifyEmail />,
  '/sign-in': <SignIn />,
  '/reset-password': <ResetPassword />,
  '/admin': <AdminApp />,
};

const page = ROUTES[window.location.pathname] ?? <App />;

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { staleTime: 15_000, refetchOnWindowFocus: true },
  },
});

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>{page}</QueryClientProvider>
  </StrictMode>,
);
