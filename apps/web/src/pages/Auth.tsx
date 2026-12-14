import { useCallback, useState, type FormEvent } from 'react';
import { Navigate, useNavigate, useSearchParams } from 'react-router';
import { GoogleSignIn } from '../components/GoogleSignIn';
import { Logo } from '../components/Logo';
import { Plate } from '../components/Plate';
import { Button } from '../components/ui';
import { nameFromEmail, signIn, useSession } from '../lib/session';

type Mode = 'login' | 'signup';

/** Acceso (HU-01): Google o correo. La sesión vive en el navegador hasta integrar Supabase (#8). */
export default function Auth() {
  const [params] = useSearchParams();
  const [mode, setMode] = useState<Mode>(params.get('modo') === 'registro' ? 'signup' : 'login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();
  const session = useSession();
  const signup = mode === 'signup';
  const next = params.get('volver') ?? '/app';
  const goNext = useCallback(() => navigate(next, { replace: true }), [navigate, next]);

  if (session) return <Navigate to={next} replace />;

  function submit(e: FormEvent) {
    e.preventDefault();
    if (signup && name.trim().length < 2) return setError('Escribe tu nombre.');
    if (!/^\S+@\S+\.\S+$/.test(email)) return setError('Escribe un correo válido.');
    if (password.length < 8) return setError('La contraseña debe tener al menos 8 caracteres.');
    setError(null);
    signIn({ name: signup ? name.trim() : nameFromEmail(email), email, provider: 'email' });
    goNext();
  }

  const field = 'mt-1 h-11 w-full rounded-[10px] border border-line-2 bg-white px-3 text-[16px] text-ink outline-none focus:border-mm-green focus:ring-2 focus:ring-mm-green/25';
  return (
    <div className="grid min-h-screen bg-fog lg:grid-cols-[1.05fr_1fr]">
      <aside className="relative hidden flex-col justify-between overflow-hidden bg-mm-green-soft p-12 lg:flex">
        <Logo size={32} />
        <div className="grid max-w-[440px] grid-cols-3 gap-4">
          <Plate recipeId="arroz-con-pollo" label="Arroz con pollo" radius={22} palette={{ bg: '#FFFFFF' }} />
          <Plate recipeId="sancocho" label="Sancocho" radius={22} palette={{ bg: '#FFFFFF' }} />
          <Plate recipeId="ensalada-garbanzos" label="Ensalada de garbanzos" radius={22} palette={{ bg: '#FFFFFF' }} />
        </div>
        <div className="max-w-[460px]">
          <h2 className="m-0 text-[44px] leading-[1.02] font-extrabold tracking-[-0.03em] text-ink">Tu semana de comidas, al centavo.</h2>
          <p className="mt-4 mb-0 text-[18px] leading-relaxed text-ink-2">
            Guarda tus planes, repite los menús que te gustaron y mira cuánto gastas cada semana en Super 99 y Riba Smith.
          </p>
        </div>
      </aside>

      <main className="flex items-center justify-center px-6 py-14">
        <div className="w-full max-w-[400px]">
          <div className="mb-10 lg:hidden">
            <Logo size={30} />
          </div>
          <h1 className="m-0 text-[38px] leading-[1.05] font-extrabold tracking-[-0.03em]">{signup ? 'Crea tu cuenta' : 'Inicia sesión'}</h1>
          <p className="mt-2 mb-0 text-[17px] text-ink-2">
            {signup ? 'Tu primer plan está a un minuto.' : 'Entra para ver tu plan de esta semana.'}
          </p>

          <div className="mt-8">
            <GoogleSignIn onSignedIn={goNext} text={signup ? 'signup_with' : 'continue_with'} />
          </div>

          <div className="my-6 flex items-center gap-3 text-[13px] text-ink-3">
            <span className="h-px flex-1 bg-line-2" />o con tu correo<span className="h-px flex-1 bg-line-2" />
          </div>

          <form className="flex flex-col gap-4" onSubmit={submit} noValidate>
            {signup && (
              <label className="block text-sm font-medium text-ink-2">
                Nombre
                <input type="text" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} className={field} />
              </label>
            )}
            <label className="block text-sm font-medium text-ink-2">
              Correo electrónico
              <input type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className={field} />
            </label>
            <label className="block text-sm font-medium text-ink-2">
              Contraseña
              <input
                type="password"
                autoComplete={signup ? 'new-password' : 'current-password'}
                placeholder="Mínimo 8 caracteres"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={field}
              />
            </label>
            {error && (
              <p role="alert" className="m-0 text-sm font-medium text-mm-raspberry-ink">
                {error}
              </p>
            )}
            <Button type="submit" size="lg" className="mt-1 w-full">
              {signup ? 'Crear cuenta' : 'Iniciar sesión'}
            </Button>
          </form>

          <p className="mt-6 mb-0 text-center text-[15px] text-ink-2">
            {signup ? '¿Ya tienes cuenta?' : '¿Primera vez aquí?'}{' '}
            <button
              type="button"
              onClick={() => {
                setMode(signup ? 'login' : 'signup');
                setError(null);
              }}
              className="cursor-pointer border-0 bg-transparent p-0 font-semibold text-mm-green-ink underline-offset-4 hover:underline"
            >
              {signup ? 'Inicia sesión' : 'Crea una cuenta'}
            </button>
          </p>
        </div>
      </main>
    </div>
  );
}
