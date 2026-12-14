import { useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router';
import { signOut, useSession } from '../lib/session';
import { money } from '../lib/format';
import { useMe } from '../services/queries';
import { Icon, IconTile } from './Icon';
import type { IconName } from './icons';
import { Logo } from './Logo';
import { Rings } from './Ring';

const NAV: { to: string; label: string; icon: IconName; bg: string }[] = [
  { to: '/app', label: 'Resumen', icon: 'home', bg: '#30D158' },
  { to: '/app/nuevo-plan', label: 'Nuevo plan', icon: 'plus', bg: '#0A84FF' },
  { to: '/app/menu', label: 'Mi menú', icon: 'fork', bg: '#FF9F0A' },
  { to: '/app/lista', label: 'Lista de compras', icon: 'checklist', bg: '#FF375F' },
  { to: '/app/comparador', label: 'Comparador', icon: 'bars', bg: '#40C8E0' },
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
  const left = week ? week.budget_cents - week.spent_cents : 0;
  return (
    <nav aria-label="Principal" className="glass flex min-h-full flex-col gap-6 border-r border-line bg-white/80 px-3.5 py-[22px]">
      <div className="px-2">
        <Logo to="/app" />
      </div>
      <ul className="m-0 flex list-none flex-col gap-0.5 p-0">
        {NAV.map((n) => (
          <li key={n.to}>
            <NavLink
              to={n.to}
              end={n.to === '/app'}
              onClick={onNavigate}
              className={({ isActive }) =>
                `flex min-h-11 items-center gap-3 rounded-control px-2.5 text-[15px] text-ink no-underline ${
                  isActive ? 'bg-[#E8E8ED] font-semibold' : 'font-medium hover:bg-fill'
                }`
              }
            >
              <IconTile name={n.icon} bg={n.bg} size={28} radius={8} />
              {n.label}
            </NavLink>
          </li>
        ))}
      </ul>
      {week && week.budget_cents > 0 && (
        <div className="mt-auto flex items-center gap-3.5 rounded-[18px] bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.04),0_8px_24px_rgba(0,0,0,0.06)]">
          <Rings
            size={58}
            stroke={18}
            label={`Presupuesto ${Math.round((week.spent_cents / week.budget_cents) * 100)}%, nutrición ${week.nutrition_pct}%`}
            values={[
              week.spent_cents / week.budget_cents,
              week.nutrition_pct / 100,
              week.savings_cents / Math.max(1, week.savings_possible_cents),
            ]}
          />
          <div className="min-w-0">
            <div className="text-[13px] text-ink-2">Libres esta semana</div>
            <div className="text-[22px] font-bold tracking-[-0.03em]">{money(left)}</div>
            <div className="text-xs text-ink-2">de {money(week.budget_cents)}</div>
          </div>
        </div>
      )}
      {session && (
        <div className={`flex items-center gap-2.5 px-1.5 ${week && week.budget_cents > 0 ? '' : 'mt-auto'}`}>
          {session.picture ? (
            <img src={session.picture} alt="" referrerPolicy="no-referrer" className="size-9 flex-none rounded-full" />
          ) : (
            <span
              aria-hidden="true"
              className="flex size-9 flex-none items-center justify-center rounded-full text-sm font-bold text-white"
              style={{ background: 'linear-gradient(145deg, #FFB340, #FF375F)' }}
            >
              {initials(session.name)}
            </span>
          )}
          <div className="min-w-0 flex-1">
            <div className="truncate text-sm font-semibold">{session.name}</div>
            <div className="truncate text-xs text-ink-2">{data?.user.plan_label ?? session.email}</div>
          </div>
          <button
            type="button"
            aria-label="Cerrar sesión"
            title="Cerrar sesión"
            onClick={() => {
              signOut();
              navigate('/acceso', { replace: true });
            }}
            className="flex size-9 flex-none cursor-pointer items-center justify-center rounded-full border-0 bg-transparent text-ink-2 transition hover:bg-fill hover:text-ink"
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
      <aside className="sticky top-0 hidden h-screen w-[260px] flex-none overflow-y-auto lg:block">
        <Sidebar />
      </aside>

      <header className="glass sticky top-0 z-20 flex h-14 items-center justify-between border-b border-line bg-white/80 px-4 lg:hidden">
        <Logo size={28} />
        <button
          type="button"
          aria-label={open ? 'Cerrar menú' : 'Abrir menú'}
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
          className="flex size-11 items-center justify-center rounded-full text-ink hover:bg-fill"
        >
          <Icon name={open ? 'close' : 'menu'} size={22} />
        </button>
      </header>
      {open && (
        <div className="fixed inset-0 z-30 lg:hidden" role="dialog" aria-modal="true" aria-label="Menú">
          <button type="button" aria-label="Cerrar menú" className="absolute inset-0 bg-black/30" onClick={() => setOpen(false)} />
          <div className="absolute inset-y-0 left-0 w-[280px] max-w-[85vw] overflow-y-auto bg-white">
            <Sidebar onNavigate={() => setOpen(false)} />
          </div>
        </div>
      )}

      <main key={pathname} className="min-w-0 flex-1 px-4 pt-6 pb-14 sm:px-8 lg:px-11 lg:pt-9">
        <div className="stagger mx-auto flex max-w-[1120px] flex-col gap-5 [&>*]:min-w-0">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
