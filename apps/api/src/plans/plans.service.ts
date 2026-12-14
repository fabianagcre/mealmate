import { productImage } from '../domain/pricing';
import { Injectable } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { ApiError } from '../common/api-error';
import { generatePlan, validateConfig, type PlanConfig } from '../domain/planner';
import { PricesService } from '../prices/prices.service';
import { PlansStore, type PlanRecord } from './plans.store';

export const DEMO_USER = 'demo';
const STEPS = ['prices', 'filter', 'menu', 'budget', 'shopping'] as const;
const STEP_MS = 700;

function todayPanama() {
  return new Date().toLocaleDateString('en-CA', { timeZone: 'America/Panama' });
}

@Injectable()
export class PlansService {
  private readonly progress = new Map<string, number>();

  constructor(
    private readonly store: PlansStore,
    private readonly prices: PricesService,
  ) {}

  create(body: Partial<PlanConfig>, userId = DEMO_USER) {
    const config: PlanConfig = {
      budget_cents: body.budget_cents!,
      days: body.days!,
      people: body.people!,
      start_date: body.start_date ?? todayPanama(),
      preferences: Array.isArray(body.preferences) ? body.preferences : [],
      restrictions: Array.isArray(body.restrictions) ? body.restrictions : [],
      appliances: body.appliances ?? [],
    };
    const invalid = validateConfig(config);
    if (invalid) throw new ApiError(422, body.budget_cents !== undefined && body.budget_cents < 1000 ? 'BUDGET_TOO_LOW' : 'VALIDATION_ERROR', invalid);
    const plan: PlanRecord = {
      id: randomUUID(),
      user_id: userId,
      status: 'generating',
      created_at: new Date().toISOString(),
      config,
      name: config.people > 1 ? `Plan familiar de ${config.days} días` : `Plan de ${config.days} días`,
      result: null,
      checked: [],
    };
    this.store.save(plan);
    this.run(plan);
    return { id: plan.id, status: plan.status };
  }

  /** Generación asíncrona (ADR-05): el cliente consulta el progreso con GET /plans/:id. */
  private run(plan: PlanRecord) {
    let step = 0;
    this.progress.set(plan.id, 0);
    const tick = () => {
      step++;
      if (step < STEPS.length) {
        this.progress.set(plan.id, step);
        setTimeout(tick, STEP_MS);
        return;
      }
      const result = generatePlan(plan.config, this.prices.get());
      this.progress.delete(plan.id);
      this.store.save({ ...plan, result, status: result.ok ? 'ready' : 'failed' });
    };
    setTimeout(tick, STEP_MS);
  }

  get(id: string, userId = DEMO_USER): PlanRecord {
    const p = this.store.get(id);
    if (!p || p.user_id !== userId) throw new ApiError(404, 'NOT_FOUND', 'El plan no existe.');
    return p;
  }

  ready(id: string): PlanRecord & { result: NonNullable<PlanRecord['result']> } {
    const p = this.get(id);
    if (p.status === 'generating') throw new ApiError(409, 'PLAN_NOT_READY', 'El plan todavía se está generando.');
    if (!p.result?.ok) throw new ApiError(422, p.result?.error?.code ?? 'PLAN_FAILED', p.result?.error?.message ?? 'El plan no se pudo generar.');
    return p as PlanRecord & { result: NonNullable<PlanRecord['result']> };
  }

  summary(id: string) {
    const p = this.get(id);
    const r = p.result;
    const step = this.progress.get(id) ?? 0;
    return {
      id: p.id,
      status: p.status,
      name: p.name,
      start_date: p.config.start_date,
      budget_cents: p.config.budget_cents,
      total_cents: r?.total_cents ?? 0,
      savings_cents: r?.savings_cents ?? 0,
      days: p.config.days,
      people: p.config.people,
      meals_count: p.config.days * 3,
      distinct_recipes: r?.distinct_recipes ?? 0,
      avg_kcal_per_day: r?.avg_kcal_per_day ?? 0,
      avg_cost_per_serving_cents: r?.avg_cost_per_serving_cents ?? 0,
      warnings: r?.warnings ?? [],
      error: r?.error,
      ...(p.status === 'generating'
        ? { progress: { percent: Math.round(((step + 1) / (STEPS.length + 1)) * 100), step: STEPS[step], eta_seconds: Math.ceil(((STEPS.length - step) * STEP_MS) / 1000) } }
        : {}),
    };
  }

  shoppingList(id: string) {
    const p = this.ready(id);
    const checked = new Set(p.checked);
    return {
      plan_id: p.id,
      budget_cents: p.config.budget_cents,
      total_cents: p.result.total_cents,
      stores: p.result.shopping.map((g) => ({ ...g, items: g.items.map((i) => ({ ...i, image_url: i.image_url ?? (i.url ? productImage({ store: g.store, url: i.url }) : null), checked: checked.has(i.id) })) })),
    };
  }

  toggle(id: string, itemId: string, value: boolean) {
    const p = this.ready(id);
    const item = p.result.shopping.flatMap((g) => g.items).find((i) => i.id === itemId);
    if (!item) throw new ApiError(404, 'NOT_FOUND', 'El producto no está en la lista.');
    const checked = new Set(p.checked);
    if (value) checked.add(itemId);
    else checked.delete(itemId);
    this.store.save({ ...p, checked: [...checked] });
    return { ...item, checked: value };
  }

  latest(userId = DEMO_USER) {
    return this.store.list(userId);
  }
}
