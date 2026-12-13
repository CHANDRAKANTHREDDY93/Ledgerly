// src/main.tsx
import { ViteReactSSG } from 'vite-react-ssg';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { routes } from './routes';
import './styles/tailwind.css';
import './styles/index.scss';

export const createRoot = ViteReactSSG(
  { routes }, ({ app }) => {
    const queryClient = new QueryClient();
    return (
      <QueryClientProvider client={queryClient}>
        {app}
      </QueryClientProvider>
    );
  }
);
