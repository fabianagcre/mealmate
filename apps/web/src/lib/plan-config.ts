import type { PlanConfig } from '../services/types';

/**
 * Validaciones de la pantalla "Nuevo plan".
 * Son solo una ayuda para el usuario: la API vuelve a validar y es la única
 * que garantiza el límite del presupuesto (BR-01).
 */

export const MIN_BUDGET_CENTS = 1000; // BR-02
export const MIN_DAYS = 1;
export const MAX_DAYS = 30;
export const MIN_PEOPLE = 1;
export const MAX_PEOPLE = 10;
export const LIMITED_PER_PERSON_DAY_CENTS = 300; // BR-03

export interface ConfigCheck {
  errors: string[];
  /** BR-03: menos de $3.00 por persona por día. */
  limited: boolean;
  perPersonPerDayCents: number;
}

export function perPersonPerDay(budgetCents: number, days: number, people: number): number {
  if (days <= 0 || people <= 0) return 0;
  return Math.floor(budgetCents / (days * people));
}

export function checkPlanConfig(c: Pick<PlanConfig, 'budget_cents' | 'days' | 'people'>): ConfigCheck {
  const errors: string[] = [];
  if (!Number.isInteger(c.budget_cents) || c.budget_cents < MIN_BUDGET_CENTS) {
    errors.push('El presupuesto mínimo es $10.00.');
  }
  if (!Number.isInteger(c.days) || c.days < MIN_DAYS || c.days > MAX_DAYS) {
    errors.push('La duración debe estar entre 1 y 30 días.');
  }
  if (!Number.isInteger(c.people) || c.people < MIN_PEOPLE || c.people > MAX_PEOPLE) {
    errors.push('Las personas deben estar entre 1 y 10.');
  }
  const perPersonPerDayCents = perPersonPerDay(c.budget_cents, c.days, c.people);
  return {
    errors,
    limited: errors.length === 0 && perPersonPerDayCents < LIMITED_PER_PERSON_DAY_CENTS,
    perPersonPerDayCents,
  };
}

export function clamp(n: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, n));
}

/** BR-04: tres comidas por día. */
export function mealsFor(days: number): number {
  return days * 3;
}

/** 15000 → "150"; 8750 → "87.50" */
export function formatBudget(cents: number) {
  return cents % 100 === 0 ? String(cents / 100) : (cents / 100).toFixed(2);
}

/** "87.5" o "87,50" → 8750; texto inválido → null */
export function parseBudget(text: string): number | null {
  const t = text.replace(/[$\s]/g, '').replace(',', '.');
  if (!/^\d{1,5}(\.\d{0,2})?$/.test(t)) return null;
  return Math.round(Number(t) * 100);
}

