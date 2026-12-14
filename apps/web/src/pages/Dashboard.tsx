import { Link } from 'react-router';
import { Icon } from '../components/Icon';
import { NoPlan } from '../components/PlanGate';
import { Plate } from '../components/Plate';
import { ButtonLink, ErrorState, Skeleton } from '../components/ui';
import { MEAL_META } from '../lib/catalog';
import { money, moneyShort, pct } from '../lib/format';
import { useSession } from '../lib/session';
import { useMe } from '../services/queries';

const CAT_COLORS = ['#1F7A4D', '#E5A100', '#D9481C', '#2A8C84', '#6B4FA0', '#8A9A90', '#B9C6BD'];

function greeting(now = new Date()) {
  const h = now.getHours();
  if (h < 12) return 'Buenos días';
  if (h < 19) return 'Buenas tardes';
  return 'Buenas noches';
}

function Line({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-end gap-2 text-[15px] text-ink-2">
      <span>{label}</span>
      <span className="dotted-leader" aria-hidden="true" />
      <span className="text-ink">{value}</span>
    </div>
  );
}

export default function Dashboard() {
  const { data, isPending, error, refetch } = useMe();
  const session = useSession();
  if (isPending) {
    return (
      <>
        <Skeleton className="h-14 w-72" />
        <Skeleton className="h-72" />
      </>
    );
  }
  if (error) return <ErrorState message={error.message} onRetry={() => refetch()} />;
  if (!data.today || data.week.budget_cents === 0) return <NoPlan />;

  const { week } = data;
  const planCost = data.weekly_spend.at(-1)?.cents ?? 0;
  const left = week.budget_cents - planCost;
  const bought = pct(week.spent_cents, planCost || 1);
  const firstName = (session?.name ?? data.user.name).split(' ')[0];
  const today = new Date().toLocaleDateString('es-PA', { weekday: 'long', day: 'numeric', month: 'long' });
  const catTotal = data.categories.reduce((a, c) => a + c.cents, 0);
  const maxPlan = Math.max(data.weekly_limit_cents, ...data.weekly_spend.map((w) => w.cents));

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="m-0 text-[34px] leading-[1.05] font-extrabold tracking-[-0.03em] sm:text-[42px]">
            {greeting()}, {firstName}
          </h1>
          <p className="mt-2 mb-0 text-[16px] text-ink-2 first-letter:uppercase">
            {today}. Vas en el día {data.today.day_index + 1} de {data.today.days} de tu plan.
          </p>
        </div>
        <ButtonLink to="/app/nuevo-plan">
          <Icon name="plus" size={16} strokeWidth={2.6} />
          Nuevo plan
        </ButtonLink>
      </div>

      <div className="grid gap-6 lg:grid-cols-[340px_1fr]">
        {/* El tiquete: lo que entra y lo que sobra esta semana. */}
        <section aria-label="Tu semana en números" className="ticket px-7 pt-9 pb-10 drop-shadow-[0_1px_1px_rgba(19,37,28,0.14)]">
          <div className="flex items-center justify-between gap-3">
            <h2 className="m-0 flex-none text-[17px] font-bold">Tu semana</h2>
            <span className="min-w-0 truncate text-[13px] text-ink-3">{data.user.plan_label}</span>
          </div>
          <div className="mt-6 flex flex-col gap-3">
            <Line label="Presupuesto" value={money(week.budget_cents)} />
            <Line label="Costo del plan" value={money(planCost)} />
            <Line label="Ya compraste" value={money(week.spent_cents)} />
          </div>
          <div className="my-5 border-t-2 border-dashed border-line-2" />
          <div className="flex items-end justify-between gap-3">
            <span className="text-[15px] font-semibold">Te sobran</span>
            <span className="font-display text-[44px] leading-none font-extrabold tracking-[-0.03em] text-mm-tangerine-ink">{money(left)}</span>
          </div>
          <div className="mt-6 h-2 overflow-hidden rounded-full bg-fill" aria-hidden="true">
            <div className="h-full rounded-full bg-mm-green" style={{ width: `${bought}%` }} />
          </div>
          <p className="mt-2 mb-0 text-[13px] text-ink-2">
            Llevas {bought} % de la lista comprada.{' '}
            <Link to="/app/lista" className="font-semibold text-mm-green-ink">
              Ir a la lista
            </Link>
          </p>
        </section>

        <section className="rounded-card border border-line bg-white p-6">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="m-0 text-[22px] font-bold tracking-[-0.02em]">Hoy se come</h2>
            <Link to="/app/menu" className="text-[15px] font-semibold text-mm-green-ink no-underline">
              Ver el menú completo
            </Link>
          </div>
          <div className="mt-5 grid gap-5 sm:grid-cols-3">
            {data.today.meals.map((m) => (
              <Link key={m.meal_type} to="/app/menu" className="group block text-ink no-underline">
                <Plate recipeId={m.recipe.id} label={m.recipe.name} ratio="4 / 3" radius={14} />
                <div className="mt-3 text-[13px] font-semibold" style={{ color: MEAL_META[m.meal_type].tone }}>
                  {MEAL_META[m.meal_type].label}
                </div>
                <div className="font-display text-[18px] leading-snug font-bold group-hover:text-mm-green-ink">{m.recipe.name}</div>
                <div className="mt-1 text-[13px] text-ink-2">
                  {m.recipe.prep_minutes} min, {money(m.recipe.cost_per_serving_cents)} por porción
                </div>
              </Link>
            ))}
          </div>
        </section>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-card border border-line bg-white p-6">
          <h2 className="m-0 text-[20px] font-bold tracking-[-0.02em]">En qué se va la compra</h2>
          <p className="mt-1 mb-0 text-[14px] text-ink-2">{money(catTotal)} en total, por tipo de producto.</p>
          <ul className="mt-5 mb-0 flex list-none flex-col gap-3.5 p-0">
            {data.categories.map((c, i) => (
              <li key={c.label}>
                <div className="flex justify-between text-[15px]">
                  <span>{c.label}</span>
                  <span className="font-semibold">{money(c.cents)}</span>
                </div>
                <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-fill" aria-hidden="true">
                  <div className="h-full rounded-full" style={{ width: `${pct(c.cents, catTotal)}%`, background: CAT_COLORS[i % CAT_COLORS.length] }} />
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-card border border-line bg-white p-6">
          <h2 className="m-0 text-[20px] font-bold tracking-[-0.02em]">
            {data.weekly_spend.length === 1 ? 'Tu primer plan' : `Tus últimos ${data.weekly_spend.length} planes`}
          </h2>
          <p className="mt-1 mb-0 text-[14px] text-ink-2">Costo de cada plan frente a tu presupuesto de {moneyShort(data.weekly_limit_cents)}.</p>
          <ul className="mt-5 mb-0 flex list-none flex-col gap-3 p-0">
            {data.weekly_spend.map((w, i) => {
              const last = i === data.weekly_spend.length - 1;
              return (
                <li key={`${w.label}-${i}`} className="grid grid-cols-[64px_1fr_76px] items-center gap-3 text-[14px]">
                  <span className="text-ink-2">{w.label}</span>
                  <div className="relative h-6 rounded-[6px] bg-fill">
                    <div className="h-full rounded-[6px]" style={{ width: `${(w.cents / maxPlan) * 100}%`, background: last ? '#1F7A4D' : '#B9C6BD' }} />
                    <span
                      aria-hidden="true"
                      className="absolute -top-1 -bottom-1 border-l-2 border-dashed border-mm-raspberry"
                      style={{ left: `calc(${(data.weekly_limit_cents / maxPlan) * 100}% - 1px)` }}
                    />
                  </div>
                  <span className={`text-right ${last ? 'font-semibold' : 'text-ink-2'}`}>{money(w.cents)}</span>
                </li>
              );
            })}
          </ul>
          <p className="mt-4 mb-0 flex items-center gap-2 text-[13px] text-ink-2">
            <span className="inline-block h-3 border-l-2 border-dashed border-mm-raspberry" aria-hidden="true" />
            La línea roja es tu presupuesto.
          </p>
        </section>
      </div>
    </>
  );
}
