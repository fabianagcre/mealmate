import { useEffect, useRef, useState } from 'react';
import { signIn, userFromGoogleCredential } from '../lib/session';

interface GoogleId {
  accounts: {
    id: {
      initialize: (o: { client_id: string; callback: (r: { credential: string }) => void; ux_mode?: string }) => void;
      renderButton: (el: HTMLElement, o: Record<string, unknown>) => void;
    };
  };
}

declare global {
  interface Window {
    google?: GoogleId;
  }
}

const CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID;
const SCRIPT = 'https://accounts.google.com/gsi/client';

function loadScript(): Promise<void> {
  if (window.google?.accounts) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(`script[src="${SCRIPT}"]`);
    const s = existing ?? Object.assign(document.createElement('script'), { src: SCRIPT, async: true, defer: true });
    s.addEventListener('load', () => resolve());
    s.addEventListener('error', () => reject(new Error('No se pudo cargar Google.')));
    if (!existing) document.head.appendChild(s);
  });
}

/** Botón oficial de Google (Google Identity Services). */
export function GoogleSignIn({ onSignedIn, text = 'continue_with' }: { onSignedIn: () => void; text?: 'continue_with' | 'signup_with' }) {
  const ref = useRef<HTMLDivElement>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!CLIENT_ID) return;
    let cancelled = false;
    loadScript()
      .then(() => {
        if (cancelled || !ref.current || !window.google) return;
        window.google.accounts.id.initialize({
          client_id: CLIENT_ID,
          callback: ({ credential }) => {
            const user = userFromGoogleCredential(credential);
            if (!user) return setError('Google no devolvió un correo. Intenta con otra cuenta.');
            signIn(user);
            onSignedIn();
          },
        });
        window.google.accounts.id.renderButton(ref.current, {
          theme: 'outline',
          size: 'large',
          shape: 'rectangular',
          text,
          locale: 'es-419',
          width: Math.min(400, ref.current.offsetWidth || 400),
        });
      })
      .catch((e: Error) => setError(e.message));
    return () => {
      cancelled = true;
    };
  }, [onSignedIn, text]);

  if (!CLIENT_ID) {
    return (
      <div className="rounded-[10px] border border-dashed border-line-2 bg-white px-4 py-3 text-sm text-ink-2" role="note">
        <b className="font-semibold text-ink">Iniciar con Google no está configurado.</b> Agrega <code>VITE_GOOGLE_CLIENT_ID</code> en{' '}
        <code>apps/web/.env.local</code> y reinicia el servidor.
      </div>
    );
  }
  return (
    <div>
      <div ref={ref} className="flex min-h-[44px] justify-center" />
      {error && (
        <p role="alert" className="mt-2 mb-0 text-sm text-mm-raspberry-ink">
          {error}
        </p>
      )}
    </div>
  );
}
