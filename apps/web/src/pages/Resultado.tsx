import { useState } from 'react';
import { Plate } from '../components/Plate';
import { RecipePanel } from '../components/RecipePanel';
import { ButtonLink, ErrorState, PageHeader, Skeleton, Stat } from '../components/ui';
import { MEAL_META, applianceLabel } from '../lib/catalog';
import { PlanGate } from '../components/PlanGate';
import { dateRange, dayChip, money } from '../lib/format';
import { useAppliances, useMenu, usePlan } from '../services/queries';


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
        eyebrow={`${p.name} · ${dateRange(p.start_date, p.days)}`}
        eyebrowColor="#C26A00"
        title="Tu menú está listo."
        actions={
          <>
            <ButtonLink to="/app/nuevo-plan" variant="secondary">Ajustar plan</ButtonLink>
            <ButtonLink to="/app/lista">Ver lista de compras</ButtonLink>
          </>
        }
      />

      <div className="grid grid-cols-[repeat(auto-fit,minmax(180px,1fr))] gap-3">
        <Stat dark label="Costo estimado" value={money(p.total_cents)} note={`${money(under)} bajo tu límite`} noteClass="font-semibold text-mm-green" />
        <Stat label="Comidas" value={p.meals_count} note={`${p.distinct_recipes} recetas distintas`} />
        <Stat label="Promedio diario" value={`${p.avg_kcal_per_day.toLocaleString('en-US')} kcal`} note="por persona, estimado" />
        <Stat label="Por porción" value={money(p.avg_cost_per_serving_cents)} note="en promedio" />
      </div>

      <div role="tablist" aria-label="Días" className="-mx-3 -my-2 flex gap-2 overflow-x-auto px-3 py-3">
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
              className={`flex size-[76px] flex-none cursor-pointer flex-col items-center justify-center gap-0.5 rounded-[20px] border-0 transition-all duration-300 ${
                on ? '-translate-y-0.5 bg-mm-green-ink text-white shadow-[0_8px_18px_rgba(26,127,55,0.28)]' : 'bg-white text-ink hover:-translate-y-0.5 hover:shadow-[0_6px_16px_rgba(0,0,0,0.06)]'
              }`}
            >
              <span className="text-[13px] font-medium opacity-80">{chip.dow}</span>
              <span className="text-2xl font-bold tracking-title">{chip.day}</span>
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap items-start gap-5">
        <div key={day} className="stagger flex min-w-0 flex-[3_1_440px] flex-col gap-3">
          {today.meals.map((m, i) => {
            const on = i === meal;
            const meta = MEAL_META[m.meal_type];
            return (
              <button
                key={m.meal_type}
                type="button"
                aria-pressed={on}
                onClick={() => setMeal(i)}
                className={`group flex cursor-pointer items-center gap-4 rounded-card border-0 bg-white p-3.5 text-left text-ink transition-all duration-300 sm:gap-[18px] ${
                  on
                    ? 'translate-x-1 shadow-[inset_0_0_0_2px_#30D158,0_10px_30px_rgba(0,0,0,0.06)]'
                    : 'hover:-translate-y-0.5 hover:shadow-[0_10px_30px_rgba(0,0,0,0.06)]'
                }`}
              >
                <span className={`w-24 flex-none transition-transform duration-500 sm:w-32 ${on ? 'rotate-[-8deg] scale-105' : 'group-hover:rotate-[-4deg]'}`}>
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

        <div className="min-w-0 flex-[2_1_360px] lg:sticky lg:top-6">
          <RecipePanel
            key={`${day}-${meal}-${r.id}`}
            recipe={r}
            servings={selected.servings}
            mealLabel={`${MEAL_META[selected.meal_type].label} del ${new Date(`${today.date}T12:00:00`).toLocaleDateString('es-PA', { weekday: 'long', day: 'numeric' })}`}
            mealTone={MEAL_META[selected.meal_type].tone}
          />
        </div>
      </div>
    </>
  );
}
