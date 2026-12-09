import { useState, type FormEvent } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import { Logo } from '../components/Logo';
import { Plate } from '../components/Plate';
import { Button } from '../components/ui';

type Mode = 'login' | 'signup';

/**
 * Acceso (HU-01). Por ahora es solo la interfaz: la sesión real llega con
 * Supabase Auth en el issue #8.
 */
export default function Auth() {
  const [params] = useSearchParams();
  const [mode, setMode] = useState<Mode>(params.get('modo') === 'registro' ? 'signup' : 'login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();
  const signup = mode === 'signup';

  function submit(e: FormEvent) {
    e.preventDefault();
    if (signup && name.trim().length < 2) return setError('Escribe tu nombre.');
    if (!/^\S+@\S+\.\S+$/.test(email)) return setError('Escribe un correo válido.');
    if (password.length < 8) return setError('La contraseña debe tener al menos 8 caracteres.');
    setError(null);
    navigate('/app');
  }

  const field = 'w-full border-0 bg-transparent pt-0.5 text-[17px] text-ink outline-none';
  return (
    <div className="flex min-h-screen flex-wrap bg-white">
      <aside className="relative flex min-w-0 flex-[1_1_520px] flex-col justify-between gap-12 overflow-hidden bg-black p-8 text-fog sm:p-12">
        <div
          aria-hidden="true"
          className="absolute -top-[120px] -right-[200px] size-[640px] blur-[20px]"
          style={{ background: 'radial-gradient(closest-side, rgba(48,209,88,0.40), rgba(10,132,255,0.15) 60%, rgba(0,0,0,0))' }}
        />
        <div className="relative">
          <Logo dark size={32} />
        </div>
        <div className="relative hidden max-w-[480px] grid-cols-3 gap-4 sm:grid">
          <Plate recipeId="arroz-con-pollo" label="Arroz con pollo" radius={26} palette={{ bg: '#1C1C1E' }} />
          <Plate recipeId="sancocho" label="Sancocho" radius={26} palette={{ bg: '#1C1C1E' }} />
          <Plate recipeId="ensalada-garbanzos" label="Ensalada" radius={26} palette={{ bg: '#1C1C1E' }} />
        </div>
        <div className="relative max-w-[500px]">
          <h2 className="m-0 text-[40px] leading-[1.02] font-bold tracking-display sm:text-5xl">
            Tu semana de comidas, <span className="text-gradient-green">al centavo.</span>
          </h2>
          <p className="mt-4 mb-0 text-[19px] leading-[1.45] text-ink-dark-2">
            Guarda tus planes, repite los menús favoritos y sigue cuánto gastas cada semana.
          </p>
        </div>
      </aside>

      <main className="flex min-w-0 flex-[1_1_480px] items-center justify-center bg-fog px-6 py-14">
        <div className="w-full max-w-[400px]">
          <div role="tablist" aria-label="Acceso" className="flex rounded-[11px] bg-[#E3E3E8] p-[3px]">
            {(
              [
                ['login', 'Iniciar sesión'],
                ['signup', 'Crear cuenta'],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={mode === id}
                onClick={() => {
                  setMode(id);
                  setError(null);
                }}
                className={`h-9 flex-1 cursor-pointer rounded-[9px] border-0 text-sm font-semibold text-ink ${
                  mode === id ? 'bg-white shadow-[0_2px_6px_rgba(0,0,0,0.12)]' : 'bg-transparent'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <h1 className="mt-9 mb-0 text-[40px] leading-[1.05] font-bold tracking-display">
            {signup ? 'Crea tu cuenta.' : 'Hola de nuevo.'}
          </h1>
          <p className="mt-2 mb-0 text-[17px] text-ink-2">
            {signup ? 'Tu primer plan está a un minuto.' : 'Entra para ver tu plan de esta semana.'}
          </p>

          <div className="mt-7 flex flex-col gap-2.5">
            <button type="button" className="flex h-[50px] items-center justify-center gap-2 rounded-xl border-0 bg-black text-base font-semibold text-white">
              <svg width="17" height="20" viewBox="0 0 17 20" aria-hidden="true">
                <path
                  d="M14.1 10.6c0-2.4 2-3.6 2.1-3.7-1.2-1.7-3-1.9-3.6-2-1.5-.2-3 .9-3.8.9-.8 0-2-.9-3.3-.9C3.8 5 2.2 6 1.3 7.6c-1.8 3.2-.5 7.9 1.3 10.4.9 1.2 1.9 2.6 3.2 2.6 1.3-.1 1.8-.8 3.3-.8 1.6 0 2 .8 3.3.8 1.4 0 2.3-1.3 3.1-2.5 1-1.4 1.4-2.8 1.4-2.9 0 0-2.8-1.1-2.8-4.6zM11.6 3.3c.7-.9 1.2-2 1-3.3-1 .1-2.2.7-2.9 1.5-.6.7-1.2 1.9-1.1 3.1 1.2.1 2.3-.5 3-1.3z"
                  fill="#FFFFFF"
                />
              </svg>
              Continuar con Apple
            </button>
            <button
              type="button"
              className="flex h-[50px] items-center justify-center gap-2.5 rounded-xl border-0 bg-white text-base font-semibold text-ink shadow-[inset_0_0_0_1px_#D2D2D7]"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M21.6 12.2c0-.7-.1-1.4-.2-2H12v3.8h5.4a4.6 4.6 0 0 1-2 3v2.5h3.2c1.9-1.7 3-4.3 3-7.3z" fill="#4285F4" />
                <path d="M12 22c2.7 0 5-.9 6.6-2.4l-3.2-2.5c-.9.6-2 1-3.4 1-2.6 0-4.8-1.8-5.6-4.1H3.1v2.6A10 10 0 0 0 12 22z" fill="#34A853" />
                <path d="M6.4 14a6 6 0 0 1 0-3.9V7.4H3.1a10 10 0 0 0 0 9.1z" fill="#FBBC05" />
                <path d="M12 6c1.5 0 2.8.5 3.8 1.5l2.9-2.9A10 10 0 0 0 3.1 7.4L6.4 10C7.2 7.7 9.4 6 12 6z" fill="#EA4335" />
              </svg>
              Continuar con Google
            </button>
          </div>

          <div className="my-6 flex items-center gap-3 text-[13px] text-ink-3">
            <span className="h-px flex-1 bg-line-2" />o con tu correo<span className="h-px flex-1 bg-line-2" />
          </div>

          <form className="flex flex-col gap-4" onSubmit={submit} noValidate>
            <div className="overflow-hidden rounded-[14px] bg-white shadow-[inset_0_0_0_1px_#D2D2D7]">
              {signup && (
                <div className="border-b border-line px-4 pt-2.5 pb-2">
                  <label htmlFor="f-name" className="block text-xs text-ink-2">Nombre</label>
                  <input id="f-name" type="text" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} className={field} />
                </div>
              )}
              <div className="border-b border-line px-4 pt-2.5 pb-2 focus-within:shadow-[inset_3px_0_0_#30D158]">
                <label htmlFor="f-email" className="block text-xs text-ink-2">Correo electrónico</label>
                <input id="f-email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className={field} />
              </div>
              <div className="px-4 pt-2.5 pb-2 focus-within:shadow-[inset_3px_0_0_#30D158]">
                <label htmlFor="f-pass" className="block text-xs text-ink-2">Contraseña</label>
                <input
                  id="f-pass"
                  type="password"
                  autoComplete={signup ? 'new-password' : 'current-password'}
                  placeholder="Mínimo 8 caracteres"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={field}
                />
              </div>
            </div>
            {error && (
              <p role="alert" className="m-0 text-sm font-medium text-mm-raspberry-ink">
                {error}
              </p>
            )}
            {!signup && (
              <a href="#f-pass" className="self-end text-sm text-mm-link no-underline">¿Olvidaste tu contraseña?</a>
            )}
            <Button type="submit" size="lg" className="w-full">
              {signup ? 'Crear cuenta' : 'Continuar'}
            </Button>
          </form>
          <p className="mt-6 mb-0 text-center text-xs leading-normal text-ink-2">
            Al continuar aceptas los <a href="#f-email" className="text-mm-link no-underline">Términos</a> y la{' '}
            <a href="#f-email" className="text-mm-link no-underline">Política de privacidad</a>.
          </p>
        </div>
      </main>
    </div>
  );
}
