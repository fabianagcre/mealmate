import { useEffect, useMemo, useState, type CSSProperties, type ReactNode } from 'react';
import { money } from '../lib/format';
import { scaleQuantity, stepMinutes } from '../lib/recipe';
import type { Recipe } from '../services/types';
import { Icon } from './Icon';
import { Plate } from './Plate';

const MACROS = [
  { key: 'protein_g', label: 'Proteína', max: 40, color: '#FF375F' },
  { key: 'carbs_g', label: 'Carbos', max: 100, color: '#FF9F0A' },
  { key: 'fat_g', label: 'Grasa', max: 30, color: '#0A84FF' },
] as const;

/** Resalta en el paso los ingredientes de la receta. */
function highlight(step: string, names: string[], muted = false): ReactNode[] {
  const words = names.map((n) => n.toLowerCase()).filter((n) => n.length > 2);
  if (!words.length) return [step];
  const escaped = words.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).sort((a, b) => b.length - a.length);
  const re = new RegExp(`(${escaped.join('|')})`, 'gi');
  return step.split(re).map((part, i) =>
    i % 2 === 1 ? (
      <b key={i} className={muted ? 'font-semibold' : 'font-semibold text-ink'}>
        {part}
      </b>
    ) : (
      part
    ),
  );
}

function useTimer() {
  const [timer, setTimer] = useState<{ step: number; endsAt: number; total: number } | null>(null);
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!timer) return;
    const id = window.setInterval(() => setNow(Date.now()), 250);
    return () => window.clearInterval(id);
  }, [timer]);
  const remaining = timer ? Math.max(0, Math.ceil((timer.endsAt - now) / 1000)) : 0;
  return {
    timer,
    remaining,
    start: (step: number, minutes: number) => {
      setNow(Date.now());
      setTimer({ step, endsAt: Date.now() + minutes * 60_000, total: minutes * 60 });
    },
    stop: () => setTimer(null),
  };
}

const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

export function RecipePanel({ recipe: r, servings, mealLabel, mealTone }: { recipe: Recipe; servings: number; mealLabel: string; mealTone: string }) {
  const [tab, setTab] = useState<'ingredientes' | 'preparacion'>('ingredientes');
  const [people, setPeople] = useState(servings);
  const [have, setHave] = useState<Set<string>>(new Set());
  const [done, setDone] = useState<Set<number>>(new Set());
  const { timer, remaining, start, stop } = useTimer();

  const factor = people / servings;
  const names = useMemo(() => r.ingredients.map((g) => g.name), [r.ingredients]);
  const current = r.steps.findIndex((_, i) => !done.has(i));
  const allDone = current === -1;
  const toggle = <T,>(set: Set<T>, v: T) => {
    const next = new Set(set);
    if (next.has(v)) next.delete(v);
    else next.add(v);
    return next;
  };

  return (
    <article className="page-enter min-w-0 overflow-hidden rounded-card-lg bg-white shadow-[0_1px_2px_rgba(0,0,0,0.04),0_12px_40px_rgba(0,0,0,0.06)]">
      <div className="relative">
        <Plate recipeId={r.id} label={r.name} ratio="16 / 9" radius={0} />
        <div className="absolute inset-x-4 bottom-4 flex flex-wrap gap-2">
          {[
            { icon: 'clock' as const, text: `${r.prep_minutes} min` },
            { icon: 'flame' as const, text: `${r.kcal} kcal` },
            { icon: 'wallet' as const, text: `${money(r.cost_per_serving_cents)} por porción` },
          ].map((c, i) => (
            <span
              key={c.text}
              className="pop glass inline-flex items-center gap-1.5 rounded-full bg-white/85 px-3 py-1.5 text-[13px] font-semibold text-ink shadow-sm"
              style={{ '--d': `${150 + i * 90}ms` } as CSSProperties}
            >
              <Icon name={c.icon} size={14} strokeWidth={2.2} />
              {c.text}
            </span>
          ))}
        </div>
      </div>

      <div className="p-6">
        <p className="m-0 text-[13px] font-semibold" style={{ color: mealTone }}>
          {mealLabel}
        </p>
        <h2 className="mt-0.5 mb-0 text-[30px] leading-[1.05] font-bold tracking-[-0.04em]">{r.name}</h2>

        <div className="mt-[18px] grid grid-cols-3 gap-2">
          {MACROS.map((x, i) => (
            <div key={x.key} className="rounded-[14px] bg-fog p-3">
              <div className="text-xs text-ink-2">{x.label}</div>
              <div className="text-xl font-bold tracking-title">{r[x.key]} g</div>
              <div className="mt-2 h-1 overflow-hidden rounded-full bg-line">
                <div
                  className="grow-x h-full"
                  style={{ width: `${Math.min(100, Math.round((r[x.key] / x.max) * 100))}%`, background: x.color, '--d': `${200 + i * 100}ms` } as CSSProperties}
                />
              </div>
            </div>
          ))}
        </div>

        <div role="tablist" aria-label="Receta" className="relative mt-6 grid grid-cols-2 rounded-full bg-fill p-1">
          <span
            aria-hidden="true"
            className="nav-pill absolute inset-y-1 left-1 w-[calc(50%-4px)] rounded-full bg-white shadow-[0_1px_3px_rgba(0,0,0,0.12)]"
            style={{ transform: tab === 'preparacion' ? 'translateX(100%)' : undefined }}
          />
          {(
            [
              ['ingredientes', `Ingredientes`, r.ingredients.length],
              ['preparacion', `Preparación`, r.steps.length],
            ] as const
          ).map(([id, label, n]) => (
            <button
              key={id}
              type="button"
              role="tab"
              id={`tab-${id}`}
              aria-selected={tab === id}
              aria-controls={`panel-${id}`}
              onClick={() => setTab(id)}
              className={`relative z-10 h-10 cursor-pointer rounded-full border-0 bg-transparent text-[15px] transition-colors ${
                tab === id ? 'font-semibold text-ink' : 'font-medium text-ink-2 hover:text-ink'
              }`}
            >
              {label} <span className="text-ink-3">{n}</span>
            </button>
          ))}
        </div>

        {tab === 'ingredientes' ? (
          <section key="ing" id="panel-ingredientes" role="tabpanel" aria-labelledby="tab-ingredientes" className="page-enter mt-5">
            <div className="flex items-center justify-between gap-3">
              <span className="text-[15px] text-ink-2">
                Tienes <b className="text-ink">{have.size}</b> de {r.ingredients.length}
              </span>
              <div className="flex items-center gap-1 rounded-full bg-fog p-1" role="group" aria-label="Porciones">
                <button
                  type="button"
                  aria-label="Menos porciones"
                  disabled={people <= 1}
                  onClick={() => setPeople((v) => Math.max(1, v - 1))}
                  className="flex size-8 cursor-pointer items-center justify-center rounded-full border-0 bg-white text-ink shadow-sm transition active:scale-90 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <Icon name="minus" size={14} strokeWidth={2.5} />
                </button>
                <span className="min-w-[92px] text-center text-sm font-semibold" aria-live="polite">
                  {people} {people === 1 ? 'porción' : 'porciones'}
                </span>
                <button
                  type="button"
                  aria-label="Más porciones"
                  disabled={people >= 10}
                  onClick={() => setPeople((v) => Math.min(10, v + 1))}
                  className="flex size-8 cursor-pointer items-center justify-center rounded-full border-0 bg-white text-ink shadow-sm transition active:scale-90 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <Icon name="plus" size={14} strokeWidth={2.5} />
                </button>
              </div>
            </div>
            <ul className="stagger mt-3 mb-0 flex list-none flex-col gap-1.5 p-0">
              {r.ingredients.map((g) => {
                const on = have.has(g.name);
                return (
                  <li key={g.name}>
                    <button
                      type="button"
                      role="checkbox"
                      aria-checked={on}
                      onClick={() => setHave((s) => toggle(s, g.name))}
                      className={`flex w-full cursor-pointer items-center gap-3 rounded-[14px] border-0 px-3 py-2.5 text-left text-[15px] text-ink transition ${
                        on ? 'bg-mint' : 'bg-fog hover:bg-fill'
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className={`flex size-[22px] flex-none items-center justify-center rounded-full transition-colors ${
                          on ? 'bg-mm-green' : 'bg-white shadow-[inset_0_0_0_1.5px_#C7C7CC]'
                        }`}
                      >
                        {on && (
                          <span className="pop flex">
                            <Icon name="check" size={12} strokeWidth={3.5} color="#FFFFFF" />
                          </span>
                        )}
                      </span>
                      <span className={`flex-1 ${on ? 'text-ink-2 line-through' : ''}`}>{g.name}</span>
                      <span key={people} className="pop font-semibold whitespace-nowrap text-ink-2">
                        {scaleQuantity(g.quantity, factor)}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
            <button
              type="button"
              onClick={() => setTab('preparacion')}
              className="mt-4 flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-full border-0 bg-mm-green-ink text-[15px] font-semibold text-white transition hover:-translate-y-px active:scale-[0.98]"
            >
              <Icon name="flame" size={17} strokeWidth={2.2} />
              Empezar a cocinar
            </button>
          </section>
        ) : (
          <section key="prep" id="panel-preparacion" role="tabpanel" aria-labelledby="tab-preparacion" className="page-enter mt-5">
            <div className="flex items-center justify-between text-[15px]">
              <span className="text-ink-2">
                {allDone ? (
                  <b className="text-mm-green-ink">Todo listo</b>
                ) : (
                  <>
                    Paso <b className="text-ink">{current + 1}</b> de {r.steps.length}
                  </>
                )}
              </span>
              {done.size > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setDone(new Set());
                    stop();
                  }}
                  className="cursor-pointer border-0 bg-transparent text-sm text-mm-link hover:underline"
                >
                  Empezar de nuevo
                </button>
              )}
            </div>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-fill">
              <div
                className="h-full rounded-full bg-mm-green transition-[width] duration-500 ease-out"
                style={{ width: `${(done.size / r.steps.length) * 100}%` }}
              />
            </div>

            <ol className="relative mt-5 mb-0 flex list-none flex-col gap-3 p-0">
              <span aria-hidden="true" className="absolute top-4 bottom-4 left-[17px] w-0.5 rounded-full bg-fill" />
              {r.steps.map((s, i) => {
                const isDone = done.has(i);
                const isNow = i === current;
                const mins = stepMinutes(s);
                const running = timer?.step === i;
                return (
                  <li key={s} className="rise relative flex gap-3.5" style={{ '--d': `${i * 90}ms` } as CSSProperties}>
                    <button
                      type="button"
                      aria-label={isDone ? `Desmarcar paso ${i + 1}` : `Marcar paso ${i + 1} como listo`}
                      aria-pressed={isDone}
                      onClick={() => setDone((d) => toggle(d, i))}
                      className={`relative z-10 flex size-9 flex-none cursor-pointer items-center justify-center rounded-full border-0 text-[15px] font-bold transition-all duration-300 ${
                        isDone
                          ? 'bg-mm-green text-white'
                          : isNow
                            ? 'bg-mm-green-ink text-white shadow-[0_0_0_5px_rgba(48,209,88,0.22)]'
                            : 'bg-white text-ink-2 shadow-[inset_0_0_0_1.5px_#D2D2D7]'
                      }`}
                    >
                      {isDone ? (
                        <span className="pop flex">
                          <Icon name="check" size={16} strokeWidth={3.2} color="#FFFFFF" />
                        </span>
                      ) : (
                        i + 1
                      )}
                    </button>
                    <div
                      className={`min-w-0 flex-1 rounded-[16px] p-3.5 transition-all duration-300 ${
                        isNow ? 'bg-mint shadow-[inset_0_0_0_1px_#C3E6CF]' : isDone ? 'bg-transparent' : 'bg-fog'
                      }`}
                    >
                      <p className={`m-0 text-[15px] leading-normal ${isDone ? 'text-ink-3 line-through' : 'text-ink-2'}`}>{highlight(s, names, isDone)}</p>
                      {(isNow || running) && !isDone && (
                        <div className="mt-3 flex flex-wrap items-center gap-2">
                          {mins !== null &&
                            (running ? (
                              <span className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1.5 text-sm font-semibold text-ink shadow-sm">
                                <span className={`size-2 rounded-full ${remaining > 0 ? 'tick bg-mm-raspberry' : 'bg-mm-green'}`} />
                                <span className="tabular-nums">{remaining > 0 ? clock(remaining) : '¡Tiempo!'}</span>
                                <button type="button" onClick={stop} className="cursor-pointer border-0 bg-transparent p-0 text-xs font-medium text-ink-2 hover:text-ink">
                                  Detener
                                </button>
                              </span>
                            ) : (
                              <button
                                type="button"
                                onClick={() => start(i, mins)}
                                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border-0 bg-white px-3 py-1.5 text-sm font-semibold text-ink shadow-sm transition hover:-translate-y-px"
                              >
                                <Icon name="clock" size={14} strokeWidth={2.2} />
                                Temporizador de {mins} min
                              </button>
                            ))}
                          <button
                            type="button"
                            onClick={() => {
                              setDone((d) => new Set(d).add(i));
                              if (running) stop();
                            }}
                            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border-0 bg-mm-green-ink px-3.5 py-1.5 text-sm font-semibold text-white transition hover:-translate-y-px active:scale-95"
                          >
                            Listo
                            <Icon name="check" size={13} strokeWidth={3} color="#FFFFFF" />
                          </button>
                        </div>
                      )}
                    </div>
                  </li>
                );
              })}
            </ol>

            {allDone && (
              <div className="pop mt-5 flex items-center gap-3 rounded-[18px] bg-mint p-4">
                <span className="w-14 flex-none">
                  <Plate recipeId={r.id} label={r.name} radius={14} palette={{ bg: '#FFFFFF' }} />
                </span>
                <div>
                  <div className="text-[17px] font-bold">Buen provecho.</div>
                  <div className="text-sm text-ink-2">
                    {r.name} para {people} {people === 1 ? 'persona' : 'personas'}.
                  </div>
                </div>
              </div>
            )}
          </section>
        )}

        <p className="mt-5 mb-0 text-xs text-ink-3">{r.kcal} kcal por porción. Información nutricional estimada.</p>
      </div>
    </article>
  );
}
