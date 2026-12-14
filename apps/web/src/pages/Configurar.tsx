import { useState } from 'react';
import { useNavigate } from 'react-router';
import { Icon } from '../components/Icon';
import { Button, Card, Chip, PageHeader, SegmentedControl } from '../components/ui';
import { APPLIANCE_META, PREFERENCES, RESTRICTIONS } from '../lib/catalog';
import { money, moneyShort } from '../lib/format';
import { MAX_PEOPLE, MIN_BUDGET_CENTS, MIN_PEOPLE, checkPlanConfig, clamp, formatBudget, mealsFor, parseBudget } from '../lib/plan-config';
import { setCurrentPlanId } from '../lib/current-plan';
import { ApiError } from '../services/api';
import { useAppliances, useCreatePlan } from '../services/queries';

const PRESETS = [5000, 10000, 15000, 20000, 30000];
const DURATIONS = [3, 7, 15, 30];
const STEP = 1000;

function toggle(list: string[], v: string) {
  return list.includes(v) ? list.filter((x) => x !== v) : [...list, v];
}

function todayIso() {
  return new Date().toLocaleDateString('en-CA', { timeZone: 'America/Panama' });
}

export default function Configurar() {
  const [budget, setBudgetCents] = useState(15000);
  const [budgetText, setBudgetText] = useState('150');
  /** Cambia el presupuesto desde los botones y deja el campo con el mismo valor. */
  const setBudget = (next: number | ((b: number) => number)) => {
    setBudgetCents((b) => {
      const v = typeof next === 'function' ? next(b) : next;
      setBudgetText(formatBudget(v));
      return v;
    });
  };
  const [days, setDays] = useState(7);
  const [people, setPeople] = useState(3);
  const [prefs, setPrefs] = useState(['cocina-panamena', 'rapido-entre-semana']);
  const [restr, setRestr] = useState(['sin-lacteos']);
  const [appl, setAppl] = useState(['estufa', 'arrocera', 'microondas', 'licuadora']);
  const { data: appliances = [] } = useAppliances();
  const create = useCreatePlan();
  const navigate = useNavigate();

  const check = checkPlanConfig({ budget_cents: budget, days, people });
  const canSubmit = check.errors.length === 0 && appl.length > 0 && !create.isPending;

  function submit() {
    create.mutate(
      { budget_cents: budget, days, people, start_date: todayIso(), preferences: prefs, restrictions: restr, appliances: appl },
      {
        onSuccess: (plan) => {
          setCurrentPlanId(plan.id);
          navigate(`/generando/${plan.id}`);
        },
      },
    );
  }

  const apiError = create.error instanceof ApiError ? create.error.message : create.error ? 'No pudimos crear el plan.' : null;

  return (
    <>
      <PageHeader
        title="Cuéntanos de tu semana."
        subtitle="Ajusta lo que quieras. El resumen se actualiza al instante."
      />

      <div className="flex flex-wrap items-start gap-5">
        <div className="flex min-w-0 flex-[3_1_520px] flex-col gap-5">
          <Card className="p-[26px]">
            <h2 className="m-0 text-[13px] font-semibold text-ink-2" id="budget-label">Presupuesto total</h2>
            <div className="mt-2.5 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <button
                  type="button"
                  aria-label="Restar $10"
                  disabled={budget - STEP < MIN_BUDGET_CENTS}
                  onClick={() => setBudget((b) => Math.max(MIN_BUDGET_CENTS, Math.round((b - STEP) / STEP) * STEP))}
                  className="size-11 cursor-pointer rounded-[10px] border-0 bg-fill text-2xl text-ink disabled:opacity-40"
                >
                  −
                </button>
                <label className="flex items-baseline justify-center font-display text-[56px] leading-none font-extrabold tracking-[-0.03em] sm:text-[64px]">
                  <span aria-hidden="true">$</span>
                  <input
                    aria-labelledby="budget-label"
                    aria-describedby="budget-help"
                    inputMode="decimal"
                    autoComplete="off"
                    value={budgetText}
                    onChange={(e) => {
                      setBudgetText(e.target.value);
                      const cents = parseBudget(e.target.value);
                      if (cents !== null) setBudgetCents(cents);
                    }}
                    onBlur={() => setBudgetText(formatBudget(budget))}
                    onFocus={(e) => e.target.select()}
                    className="w-[4.2ch] min-w-0 border-0 border-b-2 border-dashed border-line-2 bg-transparent p-0 text-left font-display font-extrabold tracking-[-0.03em] text-ink outline-none focus:border-mm-green"
                    style={{ width: `${Math.max(2, budgetText.length) + 0.4}ch` }}
                  />
                </label>
                <button
                  type="button"
                  aria-label="Sumar $10"
                  onClick={() => setBudget((b) => Math.round((b + STEP) / STEP) * STEP)}
                  className="size-11 cursor-pointer rounded-[10px] border-0 bg-fill text-2xl text-ink"
                >
                  +
                </button>
              </div>
              <p id="budget-help" className="m-0 w-full text-[13px] text-ink-2 sm:order-last">
                Escribe el monto exacto o usa los botones. Mínimo $10.
              </p>
              <div className="flex flex-wrap gap-2">
                {PRESETS.map((v) => (
                  <button
                    key={v}
                    type="button"
                    aria-pressed={v === budget}
                    onClick={() => setBudget(v)}
                    className={`h-9 cursor-pointer rounded-[10px] border-0 px-3.5 text-[15px] font-medium ${
                      v === budget ? 'bg-mm-green text-white' : 'bg-fill text-ink'
                    }`}
                  >
                    {moneyShort(v)}
                  </button>
                ))}
              </div>
            </div>
          </Card>

          <Card className="overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-fill px-[22px] py-[18px]">
              <span className="flex items-center gap-3 text-[17px]">
                <Icon name="calendar" size={20} color="#1F7A4D" />
                Duración
              </span>
              <SegmentedControl
                label="Duración"
                size="sm"
                value={days}
                onChange={setDays}
                options={DURATIONS.map((d) => ({ value: d, label: `${d} días` }))}
              />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3 px-[22px] py-[18px]">
              <span className="flex items-center gap-3 text-[17px]" id="people-label">
                <Icon name="people" size={20} color="#1F7A4D" />
                Personas
              </span>
              <div className="inline-flex items-center gap-1 rounded-control bg-fill-2 p-[3px]">
                <button
                  type="button"
                  aria-label="Menos personas"
                  disabled={people <= MIN_PEOPLE}
                  onClick={() => setPeople((p) => clamp(p - 1, MIN_PEOPLE, MAX_PEOPLE))}
                  className="h-8 w-10 cursor-pointer rounded-lg border-0 bg-transparent text-xl text-ink disabled:opacity-40"
                >
                  −
                </button>
                <output aria-labelledby="people-label" className="min-w-8 text-center text-[17px] font-semibold">{people}</output>
                <button
                  type="button"
                  aria-label="Más personas"
                  disabled={people >= MAX_PEOPLE}
                  onClick={() => setPeople((p) => clamp(p + 1, MIN_PEOPLE, MAX_PEOPLE))}
                  className="h-8 w-10 cursor-pointer rounded-lg border-0 bg-transparent text-xl text-ink disabled:opacity-40"
                >
                  +
                </button>
              </div>
            </div>
          </Card>

          <Card className="p-[26px]">
            <h2 className="m-0 text-[21px] font-bold tracking-title">Preferencias</h2>
            <p className="mt-1 mb-4 text-[15px] text-ink-2">Dan prioridad a ciertas recetas. Elige todas las que apliquen.</p>
            <div className="flex flex-wrap gap-2">
              {PREFERENCES.map((p) => (
                <Chip key={p.id} selected={prefs.includes(p.id)} onToggle={() => setPrefs((l) => toggle(l, p.id))}>
                  {p.label}
                </Chip>
              ))}
            </div>
            <h2 className="mt-7 mb-0 text-[21px] font-bold tracking-title">Restricciones y alergias</h2>
            <p className="mt-1 mb-4 text-[15px] text-ink-2">Son obligatorias: ninguna receta del plan las incumplirá.</p>
            <div className="flex flex-wrap gap-2">
              {RESTRICTIONS.map((r) => (
                <Chip key={r.id} tone="#C4153C" selected={restr.includes(r.id)} onToggle={() => setRestr((l) => toggle(l, r.id))}>
                  {r.label}
                </Chip>
              ))}
            </div>
          </Card>

          <Card className="p-[26px]">
            <h2 className="m-0 text-[21px] font-bold tracking-title">¿Qué tienes en tu cocina?</h2>
            <p className="mt-1 mb-[18px] text-[15px] text-ink-2">Solo te sugerimos recetas que puedas preparar.</p>
            <div className="grid grid-cols-[repeat(auto-fill,minmax(140px,1fr))] gap-3">
              {appliances.map((a) => {
                const on = appl.includes(a.id);
                const meta = APPLIANCE_META[a.id];
                return (
                  <button
                    key={a.id}
                    type="button"
                    aria-pressed={on}
                    onClick={() => setAppl((l) => toggle(l, a.id))}
                    className={`relative flex cursor-pointer flex-col items-center gap-2 rounded-[12px] border px-3 pt-4 pb-3 text-ink ${
                      on ? 'border-mm-green bg-mm-green-soft' : 'border-line bg-white'
                    }`}
                  >
                    <Icon d={meta?.d} size={30} strokeWidth={1.8} color={on ? '#1F7A4D' : '#62736A'} />
                    <span className="text-sm font-medium">{a.name}</span>
                    {on && (
                      <span aria-hidden="true" className="absolute top-2 right-2 flex size-5 items-center justify-center rounded-full bg-mm-green">
                        <Icon name="check" size={12} strokeWidth={3.5} color="#FFFFFF" />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </Card>
        </div>

        <aside className="sticky top-20 flex min-w-0 flex-[2_1_300px] flex-col gap-5 rounded-card-lg border border-line bg-white p-7 lg:top-10" aria-label="Resumen del plan">
          <h2 className="m-0 text-[18px] font-bold">Resumen del plan</h2>
          <div>
            <div className="text-[15px] text-ink-2">Por persona, por día</div>
            <div className="font-display text-[56px] leading-none font-extrabold tracking-[-0.03em] text-mm-green-ink">
              {money(check.perPersonPerDayCents)}
            </div>
          </div>
          <dl className="m-0 flex flex-col gap-3 text-[15px]">
            {[
              ['Presupuesto', budget % 100 === 0 ? moneyShort(budget) : money(budget)],
              ['Duración', `${days} días`],
              ['Comidas', `${mealsFor(days)} comidas`],
              ['Electrodomésticos', `${appl.length} seleccionados`],
            ].map(([k, v]) => (
              <div key={k} className="flex justify-between gap-3 border-b border-line pb-3">
                <dt className="text-ink-2">{k}</dt>
                <dd className="m-0 font-semibold">{v}</dd>
              </div>
            ))}
          </dl>
          <div
            role="status"
            className="rounded-[12px] border px-4 py-3.5 text-[15px] leading-[1.4] font-semibold"
            style={
              check.errors.length
                ? { background: '#FBE6DE', borderColor: '#F0B7A2', color: '#8E2E10' }
                : check.limited
                  ? { background: '#FDF3D6', borderColor: '#F0D58A', color: '#6E4800' }
                  : { background: '#E3F1E8', borderColor: '#B5DCC3', color: '#17603C' }
            }
          >
            {check.errors.length
              ? check.errors[0]
              : appl.length === 0
                ? 'Elige al menos un electrodoméstico.'
                : check.limited
                  ? 'Ajustado: priorizaremos granos, huevos y vegetales de temporada.'
                  : 'Alcanza para un menú variado y balanceado.'}
          </div>
          {apiError && (
            <p role="alert" className="m-0 text-sm text-mm-raspberry-ink">
              {apiError}
            </p>
          )}
          <Button size="lg" className="h-[54px] w-full" disabled={!canSubmit} onClick={submit}>
            {create.isPending ? 'Creando…' : 'Generar mi menú'}
            <Icon name="sparkle" size={18} strokeWidth={2.4} />
          </Button>
          <p className="m-0 text-center text-[13px] text-ink-2">Usamos los precios de hoy de Super 99 y Riba Smith.</p>
        </aside>
      </div>
    </>
  );
}
