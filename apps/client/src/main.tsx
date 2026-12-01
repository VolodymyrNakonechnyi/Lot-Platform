import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import './index.css';
import './Client.css';
import { Layout } from './Layout.tsx';
import { Routes } from './Routes.tsx';

const queryClient = new QueryClient({
  defaultOptions: { queries: { staleTime: 15_000 } },
});

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <Layout>
        <Routes />
      </Layout>
    </QueryClientProvider>
  </StrictMode>,
);
