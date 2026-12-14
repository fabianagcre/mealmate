import { useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router';
import { money, pct } from '../lib/format';
import { signOut, useSession } from '../lib/session';
import { useMe } from '../services/queries';
import { Icon } from './Icon';
import type { IconName } from './icons';
import { Logo } from './Logo';

const NAV: { to: string; label: string; icon: IconName }[] = [
  { to: '/app', label: 'Resumen', icon: 'home' },
  { to: '/app/nuevo-plan', label: 'Nuevo plan', icon: 'plus' },
  { to: '/app/menu', label: 'Mi menú', icon: 'fork' },
  { to: '/app/lista', label: 'Lista de compras', icon: 'checklist' },
  { to: '/app/comparador', label: 'Comparador', icon: 'bars' },
];

function initials(name: string) {
  return name
    .split(' ')
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();
}

export function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  const { data } = useMe();
  const session = useSession();
  const navigate = useNavigate();
  const week = data?.week;
  const hasPlan = Boolean(week && week.budget_cents > 0);
  const left = week ? week.budget_cents - week.spent_cents : 0;

  return (
    <nav aria-label="Principal" className="flex min-h-full flex-col gap-7 border-r border-line bg-white px-4 py-6">
      <div className="px-2">
        <Logo to="/app" />
      </div>
      <ul className="m-0 flex list-none flex-col gap-1 p-0">
        {NAV.map((n) => (
          <li key={n.to}>
            <NavLink
              to={n.to}
              end={n.to === '/app'}
              onClick={onNavigate}
              className={({ isActive }) =>
                `flex min-h-11 items-center gap-3 rounded-[10px] px-3 text-[15px] no-underline transition-colors ${
                  isActive ? 'bg-mm-green-soft font-semibold text-mm-green-ink' : 'font-medium text-ink-2 hover:bg-fog hover:text-ink'
                }`
              }
            >
              <Icon name={n.icon} size={19} strokeWidth={2} />
              {n.label}
            </NavLink>
          </li>
        ))}
      </ul>

      {hasPlan && week && (
        <div className="mt-auto rounded-[12px] border border-line px-4 py-3.5">
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-[13px] text-ink-2">Libres esta semana</span>
            <span className="font-display text-[19px] font-bold">{money(left)}</span>
          </div>
          <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-fill" aria-hidden="true">
            <div className="h-full rounded-full bg-mm-tangerine" style={{ width: `${pct(week.spent_cents, week.budget_cents)}%` }} />
          </div>
          <div className="mt-1.5 text-xs text-ink-3">
            Gastado {money(week.spent_cents)} de {money(week.budget_cents)}
          </div>
        </div>
      )}

      {session && (
        <div className={`flex items-center gap-3 px-1 ${hasPlan ? '' : 'mt-auto'}`}>
          {session.picture ? (
            <img src={session.picture} alt="" referrerPolicy="no-referrer" className="size-9 rounded-full" />
          ) : (
            <span
              aria-hidden="true"
              className="flex size-9 flex-none items-center justify-center rounded-full bg-mm-mango-soft text-sm font-bold text-mm-tangerine-ink"
            >
              {initials(session.name)}
            </span>
          )}
          <div className="min-w-0 flex-1">
            <div className="truncate text-sm font-semibold">{session.name}</div>
            <div className="truncate text-xs text-ink-3">{session.email}</div>
          </div>
          <button
            type="button"
            aria-label="Cerrar sesión"
            title="Cerrar sesión"
            onClick={() => {
              signOut();
              navigate('/acceso', { replace: true });
            }}
            className="flex size-9 flex-none cursor-pointer items-center justify-center rounded-[10px] border-0 bg-transparent text-ink-3 hover:bg-fog hover:text-ink"
          >
            <Icon name="logout" size={18} strokeWidth={2} />
          </button>
        </div>
      )}
    </nav>
  );
}

/** Estructura de las pantallas internas: barra lateral en escritorio, barra superior y cajón en móvil. */
export function AppLayout() {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  return (
    <div className="min-h-screen bg-fog lg:flex">
      <aside className="sticky top-0 hidden h-screen w-[248px] flex-none overflow-y-auto lg:block">
        <Sidebar />
      </aside>

      <header className="sticky top-0 z-20 flex h-14 items-center justify-between border-b border-line bg-white px-4 lg:hidden">
        <Logo size={28} to="/app" />
        <button
          type="button"
          aria-label={open ? 'Cerrar menú' : 'Abrir menú'}
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
          className="flex size-11 items-center justify-center rounded-[10px] text-ink hover:bg-fill"
        >
          <Icon name={open ? 'close' : 'menu'} size={22} />
        </button>
      </header>
      {open && (
        <div className="fixed inset-0 z-30 lg:hidden" role="dialog" aria-modal="true" aria-label="Menú">
          <button type="button" aria-label="Cerrar menú" className="absolute inset-0 bg-ink/30" onClick={() => setOpen(false)} />
          <div className="absolute inset-y-0 left-0 w-[280px] max-w-[85vw] overflow-y-auto bg-white">
            <Sidebar onNavigate={() => setOpen(false)} />
          </div>
        </div>
      )}

      <main key={pathname} className="min-w-0 flex-1 px-4 pt-6 pb-14 sm:px-8 lg:px-12 lg:pt-10">
        <div className="mx-auto flex max-w-[1080px] flex-col gap-6 [&>*]:min-w-0">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
