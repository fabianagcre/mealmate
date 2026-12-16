import { QueryClient } from '@tanstack/react-query';
import { lazy } from 'react';
import { Link, type RouteObject } from 'react-router';
import { AppLayout } from './components/AppLayout';
import { RequireAuth } from './components/RequireAuth';

const Landing = lazy(() => import('./pages/Landing'));
const Auth = lazy(() => import('./pages/Auth'));
const Dashboard = lazy(() => import('./pages/Dashboard'));
const Configurar = lazy(() => import('./pages/Configurar'));
const Generando = lazy(() => import('./pages/Generando'));
const Resultado = lazy(() => import('./pages/Resultado'));
const Lista = lazy(() => import('./pages/Lista'));
const Comparador = lazy(() => import('./pages/Comparador'));

function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 p-6 text-center">
      <h1 className="m-0 text-4xl font-bold tracking-display">Esta página no existe.</h1>
      <Link to="/" className="text-mm-link no-underline">Volver al inicio ›</Link>
    </div>
  );
}

/** Rutas de las 8 pantallas del diseño (docs/design/README.md). */
export const routes: RouteObject[] = [
  { path: '/', element: <Landing /> },
  { path: '/acceso', element: <Auth /> },
  { path: '/generando/:planId', element: <RequireAuth><Generando /></RequireAuth> },
  {
    path: '/app',
    element: (
      <RequireAuth>
        <AppLayout />
      </RequireAuth>
    ),
    children: [
      { index: true, element: <Dashboard /> },
      { path: 'nuevo-plan', element: <Configurar /> },
      { path: 'menu', element: <Resultado /> },
      { path: 'lista', element: <Lista /> },
      { path: 'comparador', element: <Comparador /> },
    ],
  },
  { path: '*', element: <NotFound /> },
];

export function makeQueryClient() {
  return new QueryClient({ defaultOptions: { queries: { retry: 1, refetchOnWindowFocus: false } } });
}

