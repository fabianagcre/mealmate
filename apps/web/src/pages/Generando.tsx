import { useQueryClient } from '@tanstack/react-query';
import { useEffect, useState, type CSSProperties } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { Icon } from '../components/Icon';
import type { IconName } from '../components/icons';
import { Logo } from '../components/Logo';
import { PanScene } from '../components/PanScene';
import { Plate } from '../components/Plate';
import { ButtonLink } from '../components/ui';
import { moneyShort } from '../lib/format';
import { usePlan } from '../services/queries';
import type { PlanProgress } from '../services/types';

const STEPS: { id: PlanProgress['step']; label: string; detail: string; icon: IconName }[] = [
  { id: 'prices', label: 'Consultando precios', detail: 'Super 99 y Riba Smith', icon: 'cart' },
  { id: 'filter', label: 'Filtrando por tus preferencias', detail: 'Restricciones y electrodomésticos', icon: 'ban' },
  { id: 'menu', label: 'Cocinando el menú', detail: 'Balanceando proteína, fibra y variedad', icon: 'fork' },
  { id: 'budget', label: 'Ajustando al presupuesto', detail: 'Sin superar tu límite', icon: 'wallet' },
  { id: 'shopping', label: 'Creando tu lista de compras', detail: 'Agrupada por supermercado', icon: 'checklist' },
];

/** Cómo decide MealMate: se muestran mientras se espera. */
const FACTS = [
  'Cada producto se compara por lo que pagas de verdad: la cantidad ya redondeada a la presentación que vende la tienda.',
  'El plan nunca pasa de tu presupuesto. Si no alcanza, te decimos cuánto falta.',
  'Una receta se repite como máximo dos veces por semana.',
  'Los precios con más de 48 horas se marcan como desactualizados.',
  'Si un precio cambia más de 40 % de un día a otro, se aparta hasta revisarlo.',
];

const DOW = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
const MEALS = ['Desayuno', 'Almuerzo', 'Cena'];
const SLOT_DISHES = [
  ['avena-guineo', 'arroz-con-pollo', 'frijoles-tortilla'],
  ['huevos-tostadas', 'lentejas-arroz-maduro', 'tortilla-vegetales'],
  ['tortilla-maiz-huevo', 'sancocho', 'sopa-lentejas'],
  ['platano-huevo-queso', 'carne-guisada', 'ensalada-garbanzos'],
  ['yuca-frita-huevo', 'pollo-guisado-papas', 'arroz-huevo-vegetales'],
  ['avena-agua-canela', 'pasta-carne', 'emparedado-atun'],
  ['carimanolas-horno', 'frijoles-arroz-pollo', 'yuca-huevo-ensalada'],
];

function useRotating(count: number, ms: number) {
  const [i, setI] = useState(0);
  useEffect(() => {
    const id = window.setInterval(() => setI((v) => (v + 1) % count), ms);
    return () => window.clearInterval(id);
  }, [count, ms]);
  return i;
}

export default function Generando() {
  const { planId = '' } = useParams();
  const { data, error } = usePlan(planId);
  const navigate = useNavigate();
  const qc = useQueryClient();
  const fact = useRotating(FACTS.length, 4200);

  // Se llega desde la configuración, que suele estar desplazada hacia abajo.
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, []);

  useEffect(() => {
    if (data?.status === 'ready') {
      void qc.invalidateQueries({ queryKey: ['me'] });
      const t = setTimeout(() => navigate('/app/menu', { replace: true }), 900);
      return () => clearTimeout(t);
    }
  }, [data?.status, navigate, qc]);

  const failed = data?.status === 'failed';
  const ready = data?.status === 'ready';
  const percent = ready ? 100 : (data?.progress?.percent ?? 0);
  const current = ready ? STEPS.length : Math.max(0, STEPS.findIndex((s) => s.id === data?.progress?.step));
  const days = Math.min(7, data?.days ?? 7);
  const slots = days * 3;
  const filled = Math.round((percent / 100) * slots);

  return (
    <div className="relative min-h-screen overflow-hidden bg-fog text-ink">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="blob absolute -top-40 -left-32 size-[520px] rounded-full bg-[#30D158]/20 blur-[90px]" />
        <div className="blob absolute -right-40 bottom-0 size-[520px] rounded-full bg-[#FF9F0A]/15 blur-[90px]" style={{ '--d': '-9000ms' } as CSSProperties} />
      </div>

      <header className="relative mx-auto flex max-w-[1240px] items-center justify-between px-6 pt-6">
        <Logo to="/app" size={30} />
        <Link to="/app" className="text-[15px] text-ink-2 no-underline hover:text-ink">
          Volver al resumen
        </Link>
      </header>

      <main className="relative mx-auto grid max-w-[1240px] items-center gap-8 px-6 py-8 lg:min-h-[calc(100vh-80px)] lg:grid-cols-[1.15fr_1fr] lg:gap-12">
        <section className="page-enter rounded-[32px] bg-white p-6 shadow-[0_20px_60px_rgba(26,127,55,0.10)] sm:p-8">
          <div className="relative mx-auto max-w-[520px] rounded-[26px] bg-gradient-to-b from-[#FFF4E0] to-[#FFE7C2] px-4 pt-2">
            <PanScene cooking={!failed && !ready} className="block w-full" />
          </div>

          <div className="mt-7">
            <div className="flex items-baseline justify-between">
              <h2 className="m-0 text-[19px] font-bold tracking-title">Tu semana</h2>
              <span className="text-sm text-ink-2" aria-live="polite">
                {filled} de {slots} comidas
              </span>
            </div>
            <div className="mt-3 grid gap-1.5" style={{ gridTemplateColumns: `56px repeat(${days}, minmax(0, 1fr))` }}>
              <span />
              {Array.from({ length: days }, (_, d) => (
                <span key={d} className="text-center text-xs font-semibold text-ink-3">
                  {DOW[(new Date(`${data?.start_date ?? '2026-12-13'}T12:00:00`).getDay() + d) % 7]}
                </span>
              ))}
              {MEALS.map((m, r) => (
                <div key={m} className="contents">
                  <span className="self-center text-xs font-medium text-ink-2">{m}</span>
                  {Array.from({ length: days }, (_, d) => {
                    const idx = d * 3 + r;
                    const on = idx < filled;
                    return (
                      <div key={d} className="aspect-square" aria-hidden="true">
                        {on ? (
                          <div className="slot-in h-full">
                            <Plate recipeId={SLOT_DISHES[d]![r]!} label="" radius={12} palette={{ bg: '#F5F5F7' }} />
                          </div>
                        ) : (
                          <div className="h-full rounded-[12px] border-2 border-dashed border-line bg-fog/60" />
                        )}
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="rise flex flex-col" style={{ '--d': '120ms' } as CSSProperties}>
          <p className="m-0 text-[15px] font-semibold text-mm-tangerine-ink">
            {failed ? 'Algo no salió bien' : ready ? 'Listo' : 'Armando tu plan'}
          </p>
          <h1 className="mt-1 mb-0 text-[clamp(36px,4.2vw,52px)] leading-[1.02] font-bold tracking-[-0.05em]">
            {failed ? 'No pudimos armar tu plan.' : ready ? 'Tu menú está listo.' : 'Preparando tu semana.'}
          </h1>
          {data && !failed && (
            <p className="mt-3 mb-0 text-[18px] leading-[1.45] text-ink-2">
              {data.meals_count} comidas para {data.people} {data.people === 1 ? 'persona' : 'personas'} con {moneyShort(data.budget_cents)}, comparando precios de hoy.
            </p>
          )}
          {failed && (
            <div className="mt-4 flex flex-col items-start gap-5">
              <p role="alert" className="m-0 text-[18px] leading-[1.45] text-mm-raspberry-ink">
                {data?.error?.message ?? 'Algo salió mal al generar el plan.'}
              </p>
              <ButtonLink to="/app/nuevo-plan" size="lg">Ajustar el plan</ButtonLink>
            </div>
          )}
          {error && (
            <p role="alert" className="mt-3 text-mm-raspberry-ink">
              {error.message}
            </p>
          )}

          {!failed && (
            <>
              <div className="mt-6 flex items-end gap-4">
                <span className="text-[56px] leading-none font-bold tracking-[-0.05em] tabular-nums">{percent}%</span>
                <span className="mb-2 text-sm text-ink-2">
                  {ready ? 'Abriendo tu menú…' : data?.progress ? `Unos ${data.progress.eta_seconds} segundos` : 'Empezando…'}
                </span>
              </div>
              <div
                role="progressbar"
                aria-label="Progreso de la generación"
                aria-valuenow={percent}
                aria-valuemin={0}
                aria-valuemax={100}
                className="mt-3 h-2.5 overflow-hidden rounded-full bg-white shadow-[inset_0_0_0_1px_#E5E5EA]"
              >
                <div
                  className="h-full rounded-full transition-[width] duration-700 ease-out"
                  style={{ width: `${Math.max(percent, 3)}%`, background: 'linear-gradient(90deg, #30D158, #40C8E0)' }}
                />
              </div>

              <ol className="mt-6 mb-0 flex list-none flex-col gap-1 rounded-[22px] bg-white p-2 shadow-[0_12px_40px_rgba(0,0,0,0.05)]">
                {STEPS.map((s, i) => {
                  const state = i < current ? 'done' : i === current ? 'doing' : 'todo';
                  return (
                    <li
                      key={s.id}
                      aria-current={state === 'doing' ? 'step' : undefined}
                      className={`flex items-center gap-3.5 rounded-[14px] px-3 py-2.5 transition-colors duration-300 ${state === 'doing' ? 'bg-[#FFF4E0]' : ''}`}
                    >
                      <span aria-hidden="true" className="relative flex size-8 flex-none items-center justify-center">
                        {state === 'doing' && <span className="absolute inset-0 animate-spin rounded-full border-[3px] border-[#FF9F0A]/25 border-t-[#FF9F0A] motion-reduce:animate-none" />}
                        <span
                          className={`flex size-8 items-center justify-center rounded-full transition-colors duration-300 ${
                            state === 'done' ? 'bg-mm-green' : state === 'doing' ? 'bg-transparent' : 'bg-fill'
                          }`}
                        >
                          {state === 'done' ? (
                            <span key="ok" className="pop flex">
                              <Icon name="check" size={15} strokeWidth={3.5} color="#FFFFFF" />
                            </span>
                          ) : (
                            <Icon name={s.icon} size={15} strokeWidth={2.4} color={state === 'doing' ? '#C26A00' : '#86868B'} />
                          )}
                        </span>
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className={`block text-[15px] font-semibold ${state === 'todo' ? 'text-ink-3' : 'text-ink'}`}>
                          {s.label}
                          <span className="sr-only">{state === 'done' ? ' (listo)' : state === 'doing' ? ' (en curso)' : ''}</span>
                        </span>
                        <span className="block text-[13px] text-ink-3">{s.detail}</span>
                      </span>
                    </li>
                  );
                })}
              </ol>

              <div className="mt-4 flex flex-col gap-3 rounded-[20px] bg-white/70 p-4 sm:flex-row sm:items-center sm:gap-4">
                <div className="flex flex-none items-center gap-3">
                  <img src="/stores/super-99.png" alt="Super 99" className="h-6 w-auto" />
                  <img src="/stores/riba-smith.png" alt="Riba Smith" className="h-5 w-auto" />
                </div>
                <p key={fact} className="page-enter m-0 text-sm leading-snug text-ink-2 sm:min-h-[3em]" aria-live="polite">
                  {FACTS[fact]}
                </p>
              </div>
            </>
          )}
        </section>
      </main>
    </div>
  );
}
