import { useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { Icon } from '../components/Icon';
import { CookingScene } from '../components/CookingScene';
import type { IconName } from '../components/icons';
import { ButtonLink } from '../components/ui';
import { moneyShort } from '../lib/format';
import { usePlan } from '../services/queries';
import type { PlanProgress } from '../services/types';

const STEPS: { id: PlanProgress['step']; label: string; detail: string; icon: IconName }[] = [
  { id: 'prices', label: 'Consultando precios', detail: 'Super 99 y Riba Smith', icon: 'cart' },
  { id: 'filter', label: 'Filtrando por tus preferencias', detail: 'Restricciones y electrodomésticos', icon: 'ban' },
  { id: 'menu', label: 'Cocinando el menú', detail: 'Balanceando proteína, fibra y variedad', icon: 'fork' },
  { id: 'budget', label: 'Condimentando al presupuesto', detail: 'Sin superar tu límite', icon: 'wallet' },
  { id: 'shopping', label: 'Creando tu lista de compras', detail: 'Agrupada por supermercado', icon: 'checklist' },
];

export default function Generando() {
  const { planId = '' } = useParams();
  const { data, error } = usePlan(planId);
  const navigate = useNavigate();
  const qc = useQueryClient();

  useEffect(() => {
    if (data?.status === 'ready') {
      void qc.invalidateQueries({ queryKey: ['me'] });
      const t = setTimeout(() => navigate('/app/menu', { replace: true }), 600);
      return () => clearTimeout(t);
    }
  }, [data?.status, navigate, qc]);

  const percent = data?.status === 'ready' ? 100 : (data?.progress?.percent ?? 0);
  const current = data?.status === 'ready' ? STEPS.length : STEPS.findIndex((s) => s.id === data?.progress?.step);

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-mm-green-soft px-6 py-14 text-ink">
      <div className="relative flex w-full max-w-[620px] flex-col items-center text-center">
        <CookingScene cooking={data?.status !== 'failed'} size={240} />
        <h1 className="mt-6 mb-0 text-[clamp(36px,5vw,52px)] leading-[1.04] font-extrabold tracking-[-0.03em]">
          {data?.status === 'failed' ? 'No pudimos armar tu plan.' : 'Preparando tu semana.'}
        </h1>
        {data?.status === 'failed' && (
          <div className="mt-4 flex flex-col items-center gap-5">
            <p role="alert" className="m-0 text-[18px] leading-[1.45] text-mm-raspberry-ink">
              {data.error?.message ?? 'Algo salió mal al generar el plan.'}
            </p>
            <ButtonLink to="/app/nuevo-plan" size="lg">Ajustar el plan</ButtonLink>
          </div>
        )}
        {data && data.status !== 'failed' && (
          <p className="mt-3 mb-0 text-[18px] leading-[1.45] text-ink-2">
            Comparando precios de hoy y armando {data.meals_count} comidas para {data.people}{' '}
            {data.people === 1 ? 'persona' : 'personas'} con {moneyShort(data.budget_cents)}.
          </p>
        )}
        {error && (
          <p role="alert" className="mt-3 text-mm-raspberry-ink">
            {error.message}
          </p>
        )}

        {data?.status !== 'failed' && (
        <>
        <div className="mx-auto mt-8 w-full max-w-[460px]">
          <div
            role="progressbar"
            aria-label="Progreso de la generación"
            aria-valuenow={percent}
            aria-valuemin={0}
            aria-valuemax={100}
            className="h-2 overflow-hidden rounded-full bg-white"
          >
            <div
              className="h-full rounded-full transition-[width] duration-700"
              style={{ width: `${percent}%`, background: '#1F7A4D' }}
            />
          </div>
          <div className="mt-2 flex justify-between text-[13px] text-ink-2">
            <span>{percent}%</span>
            <span>{data?.progress ? `Unos ${data.progress.eta_seconds} segundos` : data?.status === 'ready' ? 'Listo' : ''}</span>
          </div>
        </div>

        <ol className="mx-auto mt-9 mb-0 w-full max-w-[460px] list-none rounded-card border border-line bg-white p-2 text-left">
          {STEPS.map((s, i) => {
            const state = i < current ? 'done' : i === current ? 'doing' : 'todo';
            return (
              <li
                key={s.id}
                aria-current={state === 'doing' ? 'step' : undefined}
                className="flex items-center gap-3.5 rounded-[14px] p-3"
                style={{ background: state === 'doing' ? '#FDF3D6' : 'transparent' }}
              >
                <span
                  aria-hidden="true"
                  className={`flex size-[30px] flex-none items-center justify-center rounded-full ${state === 'doing' ? 'animate-pulse' : ''}`}
                  style={{ background: state === 'done' ? '#1F7A4D' : state === 'doing' ? '#E5A100' : '#E9F0EA' }}
                >
                  {state === 'done' ? (
                    <Icon name="check" size={15} strokeWidth={3.5} color="#FFFFFF" />
                  ) : (
                    <Icon name={s.icon} size={15} strokeWidth={2.4} color={state === 'doing' ? '#13251C' : '#62736A'} />
                  )}
                </span>
                <span className="min-w-0 flex-1">
                  <span className={`block text-[15px] font-semibold ${state === 'todo' ? 'text-ink-2' : 'text-ink'}`}>
                    {s.label}
                    <span className="sr-only">{state === 'done' ? ' (listo)' : state === 'doing' ? ' (en curso)' : ''}</span>
                  </span>
                  <span className="block text-[13px] text-ink-2">{s.detail}</span>
                </span>
              </li>
            );
          })}
        </ol>
        </>
        )}
        <Link to="/app" className="mt-7 inline-block text-[16px] font-semibold text-mm-green-ink no-underline hover:underline">
          Volver al resumen ›
        </Link>
      </div>
    </div>
  );
}
