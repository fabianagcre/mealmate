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

function activeIndex(pathname: string) {
  const exact = NAV.findIndex((n) => n.to === pathname);
  if (exact >= 0) return exact;
  return NAV.findIndex((n) => n.to !== '/app' && pathname.startsWith(n.to));
}

export function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  const { data } = useMe();
  const session = useSession();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const week = data?.week;
  const left = week ? week.budget_cents - week.spent_cents : 0;
  const spentPct = week && week.budget_cents > 0 ? Math.min(100, Math.round((week.spent_cents / week.budget_cents) * 100)) : 0;
  const active = activeIndex(pathname);
  return (
    <nav aria-label="Principal" className="glass flex min-h-full flex-col gap-7 border-r border-line bg-white/80 px-3.5 py-[22px]">
      <div className="px-2">
        <Logo to="/app" />
      </div>
      <ul className="relative m-0 flex list-none flex-col gap-1 p-0">
        {active >= 0 && (
          <li
            role="presentation"
            aria-hidden="true"
            className="nav-pill pointer-events-none absolute inset-x-0 top-0 h-11 rounded-control bg-white shadow-[0_1px_2px_rgba(0,0,0,0.06),0_6px_18px_rgba(0,0,0,0.07)]"
            style={{ transform: `translateY(${active * 48}px)` }}
          >
            <span className="absolute top-2.5 bottom-2.5 left-0 w-[3px] rounded-full" style={{ background: NAV[active]!.bg }} />
          </li>
        )}
        {NAV.map((n, i) => (
          <li key={n.to} className="relative">
            <NavLink
              to={n.to}
              end={n.to === '/app'}
              onClick={onNavigate}
              className={({ isActive }) =>
                `nav-item group flex h-11 items-center gap-3 rounded-control px-2.5 text-[15px] text-ink no-underline transition-colors ${
                  isActive ? 'font-semibold' : 'font-medium hover:bg-black/[0.035]'
                }`
              }
            >
              <span
                className={`nav-icon flex transition-transform duration-300 ${i === active ? 'scale-110' : 'group-hover:-rotate-6 group-hover:scale-110'}`}
                style={i === active ? { filter: `drop-shadow(0 4px 8px ${n.bg}66)` } : undefined}
              >
                <IconTile name={n.icon} bg={n.bg} size={28} radius={8} />
              </span>
              <span className="transition-transform duration-300 group-hover:translate-x-0.5">{n.label}</span>
            </NavLink>
          </li>
        ))}
      </ul>
      {week && week.budget_cents > 0 && (
        <NavLink
          to="/app/lista"
          onClick={onNavigate}
          className="lift group mt-auto block rounded-[20px] bg-white p-4 text-ink no-underline shadow-[0_1px_2px_rgba(0,0,0,0.04),0_8px_24px_rgba(0,0,0,0.06)]"
        >
          <div className="flex items-center gap-3.5">
            <Rings
              size={58}
              stroke={18}
              label={`Presupuesto ${spentPct}%, nutrición ${week.nutrition_pct}%`}
              values={[
                week.spent_cents / week.budget_cents,
                week.nutrition_pct / 100,
                week.savings_cents / Math.max(1, week.savings_possible_cents),
              ]}
            />
            <div className="min-w-0">
              <div className="text-[13px] text-ink-2">Libres esta semana</div>
              <div className="text-[22px] font-bold tracking-[-0.03em]">{money(left)}</div>
            </div>
          </div>
          <div className="mt-3.5 h-1.5 overflow-hidden rounded-full bg-fill">
            <div className="grow-x h-full rounded-full bg-mm-green" style={{ width: `${Math.max(spentPct, 2)}%` }} />
          </div>
          <div className="mt-1.5 flex justify-between text-xs text-ink-2">
            <span>Gastado {money(week.spent_cents)}</span>
            <span>de {money(week.budget_cents)}</span>
          </div>
        </NavLink>
      )}
      {session && (
        <div className={`flex items-center gap-2.5 rounded-[16px] px-1.5 py-1 ${week && week.budget_cents > 0 ? '' : 'mt-auto'}`}>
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
            <div className="truncate text-xs text-ink-2">{session.email}</div>
          </div>
          <button
            type="button"
            aria-label="Cerrar sesión"
            title="Cerrar sesión"
            onClick={() => {
              signOut();
              navigate('/acceso', { replace: true });
            }}
            className="flex size-9 flex-none cursor-pointer items-center justify-center rounded-full border-0 bg-transparent text-ink-2 transition hover:bg-mm-raspberry/10 hover:text-mm-raspberry"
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
          <button type="button" aria-label="Cerrar menú" className="drawer-fade absolute inset-0 bg-black/30" onClick={() => setOpen(false)} />
          <div className="drawer-in absolute inset-y-0 left-0 w-[280px] max-w-[85vw] overflow-y-auto bg-white shadow-2xl">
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
