import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router';
import { useSession } from '../lib/session';

/** Pantallas internas: sin sesión, manda a iniciar sesión y luego regresa. */
export function RequireAuth({ children }: { children: ReactNode }) {
  const session = useSession();
  const { pathname } = useLocation();
  if (!session) return <Navigate to={`/acceso?volver=${encodeURIComponent(pathname)}`} replace />;
  return <>{children}</>;
}
