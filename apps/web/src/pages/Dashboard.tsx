import { Link } from 'react-router';
import { Icon, IconTile } from '../components/Icon';
import type { IconName } from '../components/icons';
import { NoPlan } from '../components/PlanGate';
import { Plate } from '../components/Plate';
import { Rings } from '../components/Ring';
import { ButtonLink, Card, ErrorState, Skeleton } from '../components/ui';
import { MEAL_META } from '../lib/catalog';
import { money, moneyShort, pct } from '../lib/format';
import { useMe } from '../services/queries';
import type { MeSummary } from '../services/types';
import { useSession } from '../lib/session';

const CAT_COLORS = ['#FF375F', '#30D158', '#FF9F0A', '#0A84FF', '#C7C7CC'];
const ACTIVITY: Record<MeSummary['activity'][number]['kind'], { bg: string; icon: IconName }> = {
  plan: { bg: '#30D158', icon: 'check' },
  price: { bg: '#FF375F', icon: 'trendDown' },
  list: { bg: '#0A84FF', icon: 'checklist' },
  prefs: { bg: '#8E8E93', icon: 'ban' },
};

function greeting(now = new Date()) {
  const h = now.getHours();
  if (h < 12) return 'Buenos días';
  if (h < 19) return 'Buenas tardes';
  return 'Buenas noches';
}

export default function Dashboard() {
  const session = useSession();
  const { data, isPending, error, refetch } = useMe();
  if (isPending) {
    return (
      <>
        <Skeleton className="h-16 w-80" />
        <Skeleton className="h-60" />
        <Skeleton className="h-32" />
      </>
    );
  }
  if (error) return <ErrorState message={error.message} onRetry={() => refetch()} />;

  if (!data.today || data.week.budget_cents === 0) return <NoPlan />;
  const { week, month } = data;
  const left = week.budget_cents - week.spent_cents;
  const firstName = (session?.name ?? data.user.name).split(' ')[0];
  const today = new Date().toLocaleDateString('es-PA', { weekday: 'long', day: 'numeric', month: 'long' });
  const maxWeek = Math.max(data.weekly_limit_cents, ...data.weekly_spend.map((w) => w.cents)) * 1.1;
  const catTotal = data.categories.reduce((a, c) => a + c.cents, 0);

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="m-0 text-[15px] font-medium text-ink-2 first-letter:uppercase">{today}</p>
          <h1 className="mt-0.5 mb-0 text-[32px] font-bold tracking-display sm:text-[40px]">
            {greeting()}, {firstName}
          </h1>
        </div>
        <ButtonLink to="/app/nuevo-plan">
          <Icon name="plus" size={16} strokeWidth={2.6} />
          Nuevo plan
        </ButtonLink>
      </div>

      <Card dark className="flex flex-wrap items-center gap-8 rounded-card-lg p-6 sm:p-8">
        <Rings
          values={[week.spent_cents / week.budget_cents, week.nutrition_pct / 100, week.savings_cents / Math.max(1, week.savings_possible_cents)]}
          label={`Presupuesto ${pct(week.spent_cents, week.budget_cents)}%, nutrición ${week.nutrition_pct}%, ahorro ${pct(week.savings_cents, week.savings_possible_cents)}%`}
          className="flex-none"
        />
        <div className="min-w-0 flex-[1_1_220px]">
          <div className="text-[15px] text-ink-dark-2">Esta semana te quedan</div>
          <div className="text-[clamp(56px,6vw,80px)] leading-none font-bold tracking-tightest">{money(left)}</div>
          <div className="mt-1.5 text-[17px] text-ink-dark-2">
            Llevas {money(week.spent_cents)} de {moneyShort(week.budget_cents)}.{' '}
            {left >= 0 ? 'Vas bien para cerrar la semana dentro del plan.' : 'Te pasaste del presupuesto de la semana.'}
          </div>
        </div>
        <dl className="m-0 flex min-w-0 flex-[1_1_260px] flex-col gap-3.5">
          {[
            { label: 'Presupuesto', value: money(week.spent_cents), of: `de ${moneyShort(week.budget_cents)}`, color: '#30D158' },
            { label: 'Nutrición', value: `${week.nutrition_pct}%`, of: 'de la meta', color: '#FF9F0A' },
            { label: 'Ahorro', value: money(week.savings_cents), of: `de ${money(week.savings_possible_cents)} posibles`, color: '#FF375F' },
          ].map((r) => (
            <div key={r.label} className="flex justify-between gap-3 border-b border-graphite-2 pb-3">
              <dt className="text-[15px] font-semibold" style={{ color: r.color }}>{r.label}</dt>
              <dd className="m-0 text-[15px] whitespace-nowrap">
                <b className="font-semibold">{r.value}</b> <span className="text-ink-3">{r.of}</span>
              </dd>
            </div>
          ))}
        </dl>
      </Card>

      <div className="grid grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-4">
        {[
          { label: `Gasto de ${month.label.toLowerCase()}`, value: money(month.spent_cents), note: `${pct(month.spent_cents, month.budget_cents)}% de ${moneyShort(month.budget_cents)} mensuales`, bg: '#30D158', icon: 'wallet' as const },
          { label: 'Ahorro acumulado', value: money(month.savings_cents), note: 'vs. precio promedio', bg: '#FF375F', icon: 'trendUp' as const },
          { label: 'Comidas planificadas', value: `${data.meals_planned} de ${data.meals_total}`, note: data.meals_planned === data.meals_total ? 'Semana cubierta' : 'Faltan comidas', bg: '#FF9F0A', icon: 'fork' as const },
        ].map((k) => (
          <div key={k.label} className="flex items-start gap-3.5 rounded-[22px] bg-white p-[22px]">
            <IconTile name={k.icon} bg={k.bg} size={40} radius={11} />
            <div className="min-w-0">
              <div className="text-sm text-ink-2">{k.label}</div>
              <div className="text-[30px] font-bold tracking-[-0.04em] whitespace-nowrap">{k.value}</div>
              <div className="text-[13px] text-ink-2">{k.note}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap gap-4">
        <Card className="min-w-0 flex-[3_1_460px] p-[26px]">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="m-0 text-[21px] font-bold tracking-title">
              {data.weekly_spend.length === 1 ? 'Costo de tu plan' : `Tus últimos ${data.weekly_spend.length} planes`}
            </h2>
            <span className="inline-flex items-center gap-1.5 text-[13px] text-ink-2">
              <span className="w-3.5 border-t-2 border-dashed border-mm-raspberry" />
              Presupuesto {moneyShort(data.weekly_limit_cents)}
            </span>
          </div>
          <div className="relative mt-7 flex h-[220px] items-end gap-[clamp(10px,2.4vw,28px)]" role="img" aria-label="Gasto por semana">
            <div
              aria-hidden="true"
              className="absolute inset-x-0 border-t-2 border-dashed border-mm-raspberry"
              style={{ bottom: `${(data.weekly_limit_cents / maxWeek) * 100}%` }}
            />
            {data.weekly_spend.map((w, i) => {
              const last = i === data.weekly_spend.length - 1;
              return (
                <div key={w.label} className="flex h-full flex-1 flex-col items-center justify-end gap-2">
                  <span className={`text-[13px] font-semibold whitespace-nowrap ${last ? 'text-ink' : 'text-ink-2'}`}>
                    {moneyShort(w.cents)}
                  </span>
                  <div
                    className="w-full max-w-[60px] rounded-control"
                    style={{ height: `${(w.cents / maxWeek) * 100 - 12}%`, background: last ? '#30D158' : '#E8E8ED' }}
                  />
                </div>
              );
            })}
          </div>
          <div className="mt-2.5 flex gap-[clamp(10px,2.4vw,28px)]">
            {data.weekly_spend.map((w) => (
              <span key={w.label} className="flex-1 text-center text-[13px] text-ink-2">{w.label}</span>
            ))}
          </div>
        </Card>

        <Card className="min-w-0 flex-[2_1_300px] p-[26px]">
          <h2 className="m-0 text-[21px] font-bold tracking-title">En qué se va tu dinero</h2>
          <p className="mt-1 mb-0 text-[13px] text-ink-2">
            {month.label} · {money(catTotal)}
          </p>
          <div aria-hidden="true" className="mt-5 flex h-3.5 gap-[3px] overflow-hidden rounded-full">
            {data.categories.map((c, i) => (
              <span key={c.label} className="grow-x" style={{ width: `${(c.cents / catTotal) * 100}%`, background: CAT_COLORS[i] }} />
            ))}
          </div>
          <ul className="mt-[18px] mb-0 flex list-none flex-col gap-3 p-0">
            {data.categories.map((c, i) => (
              <li key={c.label} className="flex items-center gap-2.5 text-[15px]">
                <span className="size-2.5 flex-none rounded-full" style={{ background: CAT_COLORS[i] }} />
                <span className="flex-1">{c.label}</span>
                <span className="text-ink-2">{pct(c.cents, catTotal)}%</span>
                <span className="w-[70px] text-right font-semibold whitespace-nowrap">{money(c.cents)}</span>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <div className="flex flex-wrap gap-4">
        <Card className="min-w-0 flex-[3_1_460px] p-[26px]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="m-0 text-[21px] font-bold tracking-title">Hoy en tu plan</h2>
              {data.today && (
                <p className="mt-0.5 mb-0 text-[13px] text-ink-2">
                  {data.user.plan_label.split(' · ')[0]} · día {data.today.day_index + 1} de {data.today.days}
                </p>
              )}
            </div>
            <Link to="/app/menu" className="text-[15px] text-mm-link no-underline">Ver menú completo ›</Link>
          </div>
          {data.today ? (
            <div className="mt-[18px] grid grid-cols-[repeat(auto-fit,minmax(170px,1fr))] gap-3.5">
              {data.today.meals.map((m) => (
                <Link key={m.meal_type} to="/app/menu" className="block text-ink no-underline">
                  <Plate recipeId={m.recipe.id} label={m.recipe.name} ratio="4 / 3" radius={18} />
                  <div className="mt-2.5 text-[13px] font-semibold" style={{ color: MEAL_META[m.meal_type].tone }}>
                    {MEAL_META[m.meal_type].label}
                  </div>
                  <div className="text-[17px] font-semibold tracking-[-0.02em]">{m.recipe.name}</div>
                  <div className="mt-0.5 text-[13px] text-ink-2">
                    {m.recipe.prep_minutes} min · {money(m.recipe.cost_per_serving_cents)} por porción
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <p className="mt-4 text-ink-2">Todavía no tienes un plan activo.</p>
          )}
        </Card>

        <Card className="min-w-0 flex-[2_1_300px] p-[26px]">
          <h2 className="m-0 text-[21px] font-bold tracking-title">Actividad reciente</h2>
          <ul className="mt-3.5 mb-0 list-none p-0">
            {data.activity.map((a, i) => (
              <li key={`${i}-${a.title}`} className="flex items-center gap-3 border-b border-fill py-3 last:border-0">
                <IconTile name={ACTIVITY[a.kind].icon} bg={ACTIVITY[a.kind].bg} size={34} radius={9} />
                <span className="min-w-0 flex-1">
                  <span className="block text-[15px] font-medium">{a.title}</span>
                  <span className="block text-[13px] text-ink-2">{a.when}</span>
                </span>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </>
  );
}
