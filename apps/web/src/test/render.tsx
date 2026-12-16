import { QueryClientProvider } from '@tanstack/react-query';
import { render } from '@testing-library/react';
import { Suspense } from 'react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { makeQueryClient, routes } from '../routes';

/** Renderiza la app completa en una ruta, con un QueryClient limpio. */
export function renderRoute(path: string) {
  const router = createMemoryRouter(routes, { initialEntries: [path] });
  const client = makeQueryClient();
  return { router, ...render(<QueryClientProvider client={client}><Suspense fallback={null}><RouterProvider router={router} /></Suspense></QueryClientProvider>) };
}
