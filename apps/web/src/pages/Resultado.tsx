import { useState } from 'react';
import { Plate } from '../components/Plate';
import { ButtonLink, Card, ErrorState, PageHeader, Skeleton, Stat } from '../components/ui';
import { MEAL_META, applianceLabel } from '../lib/catalog';
import { PlanGate } from '../components/PlanGate';
import { dateRange, dayChip, money } from '../lib/format';
import { useAppliances, useMenu, usePlan } from '../services/queries';

const MACROS = [
  { key: 'protein_g', label: 'Proteína', max: 40, color: '#D9481C' },
  { key: 'carbs_g', label: 'Carbos', max: 100, color: '#E5A100' },
  { key: 'fat_g', label: 'Grasa', max: 30, color: '#1F7A4D' },
] as const;

export default function Resultado() {
  return <PlanGate>{(planId) => <ResultadoView planId={planId} />}</PlanGate>;
}

function ResultadoView({ planId }: { planId: string }) {
  const plan = usePlan(planId);
  const menu = useMenu(planId);
  const { data: appliances = [] } = useAppliances();
  const [day, setDay] = useState(0);
  const [meal, setMeal] = useState(1);

  if (plan.isPending || menu.isPending) return <Skeleton className="h-[600px]" />;
  if (plan.error || menu.error) {
    return <ErrorState message={(plan.error ?? menu.error)!.message} onRetry={() => void Promise.all([plan.refetch(), menu.refetch()])} />;
  }

  const p = plan.data;
  const names = Object.fromEntries(appliances.map((a) => [a.id, a.name]));
  const today = menu.data.days[day] ?? menu.data.days[0]!;
  const selected = today.meals[meal] ?? today.meals[0]!;
  const r = selected.recipe;
  const under = p.budget_cents - p.total_cents;

  return (
    <>
      <PageHeader
        subtitle={`${p.name}, del ${dateRange(p.start_date, p.days)}.`}
        title="Tu menú está listo."
        actions={
          <>
            <ButtonLink to="/app/nuevo-plan" variant="secondary">Ajustar plan</ButtonLink>
            <ButtonLink to="/app/lista">Ver lista de compras</ButtonLink>
          </>
        }
      />

      <div className="grid grid-cols-[repeat(auto-fit,minmax(180px,1fr))] gap-3">
        <Stat dark label="Costo estimado" value={money(p.total_cents)} note={`${money(under)} bajo tu límite`} noteClass="font-semibold text-mm-green-ink" />
        <Stat label="Comidas" value={p.meals_count} note={`${p.distinct_recipes} recetas distintas`} />
        <Stat label="Promedio diario" value={`${p.avg_kcal_per_day.toLocaleString('en-US')} kcal`} note="por persona, estimado" />
        <Stat label="Por porción" value={money(p.avg_cost_per_serving_cents)} note="en promedio" />
      </div>

      <div role="tablist" aria-label="Días" className="flex gap-2 overflow-x-auto pb-0.5">
        {menu.data.days.map((d, i) => {
          const chip = dayChip(d.date);
          const on = i === day;
          return (
            <button
              key={d.date}
              type="button"
              role="tab"
              aria-selected={on}
              onClick={() => setDay(i)}
              className={`flex size-[72px] flex-none cursor-pointer flex-col items-center justify-center gap-0.5 rounded-[12px] border ${
                on ? 'border-mm-green bg-mm-green text-white' : 'border-line bg-white text-ink'
              }`}
            >
              <span className="text-[13px] font-medium opacity-80">{chip.dow}</span>
              <span className="text-2xl font-bold tracking-title">{chip.day}</span>
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap items-start gap-5">
        <div className="flex min-w-0 flex-[3_1_460px] flex-col gap-3">
          {today.meals.map((m, i) => {
            const on = i === meal;
            const meta = MEAL_META[m.meal_type];
            return (
              <button
                key={m.meal_type}
                type="button"
                aria-pressed={on}
                onClick={() => setMeal(i)}
                className={`flex cursor-pointer items-center gap-4 rounded-card border bg-white p-3.5 text-left text-ink sm:gap-[18px] ${
                  on ? 'border-mm-green shadow-[inset_0_0_0_1px_#1F7A4D]' : 'border-line hover:border-line-2'
                }`}
              >
                <span className="w-24 flex-none sm:w-32">
                  <Plate recipeId={m.recipe.id} label={m.recipe.name} radius={18} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[13px] font-semibold" style={{ color: meta.tone }}>{meta.label}</span>
                  <span className="mt-0.5 block text-lg font-bold tracking-title sm:text-[22px]">{m.recipe.name}</span>
                  <span className="mt-2.5 flex flex-wrap gap-x-3.5 gap-y-1.5 text-sm text-ink-2">
                    <span>{m.recipe.prep_minutes} min</span>
                    <span>{m.recipe.kcal} kcal</span>
                    <span>{applianceLabel(m.recipe.appliances, names)}</span>
                  </span>
                </span>
                <span className="flex-none pr-2 text-right">
                  <span className="block text-lg font-bold tracking-title sm:text-[22px]">{money(m.recipe.cost_per_serving_cents)}</span>
                  <span className="block text-xs text-ink-2">por porción</span>
                </span>
              </button>
            );
          })}
        </div>

        <Card as="article" className="sticky top-10 min-w-0 flex-[2_1_340px] overflow-hidden rounded-card-lg">
          <Plate recipeId={r.id} label={r.name} ratio="16 / 10" radius={0} />
          <div className="p-6">
            <p className="m-0 text-[13px] font-semibold text-ink-2">Receta · {selected.servings} porciones</p>
            <h2 className="mt-0.5 mb-0 text-[30px] leading-[1.05] font-bold tracking-[-0.04em]">{r.name}</h2>
            <div className="mt-[18px] grid grid-cols-3 gap-2">
              {MACROS.map((x) => (
                <div key={x.key} className="rounded-[14px] bg-fog p-3">
                  <div className="text-xs text-ink-2">{x.label}</div>
                  <div className="text-xl font-bold tracking-title">{r[x.key]} g</div>
                  <div className="mt-2 h-1 overflow-hidden rounded-full bg-line">
                    <div className="h-full" style={{ width: `${Math.min(100, Math.round((r[x.key] / x.max) * 100))}%`, background: x.color }} />
                  </div>
                </div>
              ))}
            </div>
            <h3 className="mt-6 mb-2 text-[17px] font-bold">Ingredientes</h3>
            <ul className="m-0 list-none p-0">
              {r.ingredients.map((g) => (
                <li key={g.name} className="flex justify-between gap-3 border-b border-fill py-[9px] text-[15px]">
                  <span>{g.name}</span>
                  <span className="whitespace-nowrap text-ink-2">{g.quantity}</span>
                </li>
              ))}
            </ul>
            <h3 className="mt-6 mb-2 text-[17px] font-bold">Preparación</h3>
            <ol className="m-0 flex list-none flex-col gap-3 p-0">
              {r.steps.map((s, i) => (
                <li key={s} className="flex gap-3 text-[15px] leading-normal">
                  <span aria-hidden="true" className="flex size-6 flex-none items-center justify-center rounded-full bg-mm-green-soft text-[13px] font-bold text-mm-green-ink">
                    {i + 1}
                  </span>
                  <span>{s}</span>
                </li>
              ))}
            </ol>
            <p className="mt-5 mb-0 text-xs text-ink-3">
              {r.kcal} kcal por porción. Información nutricional estimada.
            </p>
          </div>
        </Card>
      </div>
    </>
  );
}
