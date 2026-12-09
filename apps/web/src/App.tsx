import { QueryClientProvider } from '@tanstack/react-query';
import { Suspense } from 'react';
import { createBrowserRouter, RouterProvider } from 'react-router';
import { makeQueryClient, routes } from './routes';

const router = createBrowserRouter(routes);
const queryClient = makeQueryClient();

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <Suspense fallback={<div className="min-h-screen bg-fog" aria-busy="true" />}>
        <RouterProvider router={router} />
      </Suspense>
    </QueryClientProvider>
  );
}
