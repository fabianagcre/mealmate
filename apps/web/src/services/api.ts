import * as mock from '../mocks/data';
import type {
  ApiErrorBody,
  Appliance,
  Comparison,
  MeSummary,
  PlanConfig,
  PlanCreated,
  PlanMenu,
  PlanSummary,
  ShoppingItem,
  ShoppingList,
  Store,
} from './types';

/**
 * Cliente tipado de la API REST (docs/specs/api.md).
 *
 * Por defecto habla con `apps/api` (en desarrollo, Vite reenvía `/api` al
 * puerto 3000). Con `VITE_USE_MOCKS=true` usa los datos de `src/mocks/`;
 * así corren las pruebas.
 */

const BASE = `${import.meta.env.VITE_API_URL ?? ''}/api/v1`;
export const USE_MOCKS = import.meta.env.VITE_USE_MOCKS === 'true';

export class ApiError extends Error {
  constructor(
    public status: number,
    public code: string,
    message: string,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

let token: string | null = null;
export function setAccessToken(t: string | null) {
  token = t;
}

async function request<T>(method: string, path: string, body?: unknown): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  if (!res.ok) {
    const err = (await res.json().catch(() => null)) as ApiErrorBody | null;
    throw new ApiError(res.status, err?.error.code ?? 'HTTP_ERROR', err?.error.message ?? res.statusText);
  }
  return (await res.json()) as T;
}

// ---------- Adaptador de datos de demostración ----------

const GENERATION_MS = 6000;
const created = new Map<string, { at: number; config: PlanConfig }>();
const checked = new Set(mock.initialChecked);

const delay = <T>(value: T, ms = 250) => new Promise<T>((r) => setTimeout(() => r(structuredClone(value)), ms));

const STEPS = ['prices', 'filter', 'menu', 'budget', 'shopping'] as const;

const mockApi = {
  me: () => delay<MeSummary>({ ...mock.meSummary, current_plan_id: mock.MOCK_PLAN_ID }),
  stores: () => delay<Store[]>(mock.stores),
  appliances: () => delay<Appliance[]>(mock.appliances),
  createPlan: (config: PlanConfig): Promise<PlanCreated> => {
    if (config.budget_cents < 1000) {
      return Promise.reject(new ApiError(422, 'BUDGET_TOO_LOW', 'El presupuesto mínimo es $10.00'));
    }
    const id = `plan-${Date.now().toString(36)}`;
    created.set(id, { at: Date.now(), config });
    return delay({ id, status: 'generating' as const });
  },
  plan: (id: string): Promise<PlanSummary> => {
    const c = created.get(id);
    if (!c) return delay(mock.planSummary);
    const elapsed = Date.now() - c.at;
    const base: PlanSummary = {
      ...mock.planSummary,
      id,
      budget_cents: c.config.budget_cents,
      days: c.config.days,
      people: c.config.people,
      meals_count: c.config.days * 3,
    };
    if (elapsed >= GENERATION_MS) return delay({ ...base, status: 'ready' });
    const percent = Math.round((elapsed / GENERATION_MS) * 100);
    return delay({
      ...base,
      status: 'generating',
      progress: {
        percent,
        step: STEPS[Math.min(STEPS.length - 1, Math.floor(percent / 20))]!,
        eta_seconds: Math.ceil((GENERATION_MS - elapsed) / 1000),
      },
    });
  },
  menu: (id: string) => delay<PlanMenu>({ ...mock.menu, plan_id: id }),
  shoppingList: (_id: string) => delay<ShoppingList>(mock.buildShoppingList(checked)),
  toggleItem: (_id: string, item: ShoppingItem, value: boolean) => {
    if (value) checked.add(item.ingredient);
    else checked.delete(item.ingredient);
    return delay({ ...item, checked: value }, 80);
  },
  comparison: (_id: string) => delay<Comparison>(mock.comparison),
};

const httpApi: typeof mockApi = {
  me: () => request('GET', '/me/summary'),
  stores: () => request('GET', '/stores'),
  appliances: () => request('GET', '/appliances'),
  createPlan: (config) => request('POST', '/plans', config),
  plan: (id) => request('GET', `/plans/${id}`),
  menu: (id) => request('GET', `/plans/${id}/menu`),
  shoppingList: (id) => request('GET', `/plans/${id}/shopping-list`),
  toggleItem: (id, item, value) =>
    request('PATCH', `/plans/${id}/shopping-list/${encodeURIComponent(item.id)}`, { checked: value }),
  comparison: (id) => request('GET', `/plans/${id}/comparison`),
};

export const api = USE_MOCKS ? mockApi : httpApi;
export const DEMO_PLAN_ID = USE_MOCKS ? mock.MOCK_PLAN_ID : null;
