import { useSyncExternalStore } from 'react';

/**
 * Sesión del navegador. Mientras no exista el login con Supabase (#8), la
 * sesión vive en este navegador: Google entrega nombre, correo y foto, y con
 * correo se usa la parte antes de la @ como nombre.
 */
export interface SessionUser {
  name: string;
  email: string;
  picture?: string;
  provider: 'google' | 'email';
}

const KEY = 'mm.session';
const listeners = new Set<() => void>();
let cache: SessionUser | null | undefined;

function read(): SessionUser | null {
  if (cache !== undefined) return cache;
  try {
    const raw = localStorage.getItem(KEY);
    cache = raw ? (JSON.parse(raw) as SessionUser) : null;
  } catch {
    cache = null;
  }
  return cache;
}

function emit() {
  listeners.forEach((l) => l());
}

export function getSession(): SessionUser | null {
  return read();
}

export function signIn(user: SessionUser) {
  cache = user;
  try {
    localStorage.setItem(KEY, JSON.stringify(user));
  } catch {
    // Sin almacenamiento: la sesión dura hasta recargar.
  }
  emit();
}

export function signOut() {
  cache = null;
  try {
    localStorage.removeItem(KEY);
  } catch {
    // nada que borrar
  }
  emit();
}

export function useSession(): SessionUser | null {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    read,
    () => null,
  );
}

/** "maria.castillo@correo.com" → "Maria Castillo" */
export function nameFromEmail(email: string): string {
  return email
    .split('@')[0]!
    .split(/[._-]+/)
    .filter(Boolean)
    .map((w) => w[0]!.toUpperCase() + w.slice(1))
    .join(' ');
}

/** Lee el token de Google (JWT) sin verificarlo: solo para mostrar el perfil en este navegador. */
export function userFromGoogleCredential(credential: string): SessionUser | null {
  try {
    const payload = credential.split('.')[1]!.replace(/-/g, '+').replace(/_/g, '/');
    const json = JSON.parse(decodeURIComponent(escape(atob(payload)))) as { name?: string; email?: string; picture?: string };
    if (!json.email) return null;
    return { name: json.name ?? nameFromEmail(json.email), email: json.email, picture: json.picture, provider: 'google' };
  } catch {
    return null;
  }
}
