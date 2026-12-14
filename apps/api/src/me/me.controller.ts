import { Controller, Get } from '@nestjs/common';
import { PlansService } from '../plans/plans.service';
import { PricesService } from '../prices/prices.service';

const MONTHS = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
const SHORT = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const KCAL_GOAL = 2000;

function daysBetween(a: string, b: string) {
  return Math.floor((new Date(`${b}T12:00:00Z`).getTime() - new Date(`${a}T12:00:00Z`).getTime()) / 86400000);
}

function when(iso: string) {
  return new Date(iso).toLocaleString('es-PA', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', timeZone: 'America/Panama' });
}

/**
 * Resumen del dashboard (HU-08). Mientras no exista el login (#8) todo
 * pertenece a un usuario de demostración.
 */
@Controller('me')
export class MeController {
  constructor(
    private readonly plans: PlansService,
    private readonly prices: PricesService,
  ) {}

  @Get('summary')
  summary() {
    const ready = this.plans.latest().filter((p) => p.status === 'ready' && p.result?.ok);
    const current = ready[0];
    const today = new Date().toLocaleDateString('en-CA', { timeZone: 'America/Panama' });
    const items = current?.result?.shopping.flatMap((g) => g.items) ?? [];
    const checked = new Set(current?.checked ?? []);
    const spent = items.filter((i) => checked.has(i.id)).reduce((a, i) => a + i.price_cents, 0);
    const budget = current?.config.budget_cents ?? 0;
    const month = today.slice(0, 7);
    const monthPlans = ready.filter((p) => p.config.start_date.slice(0, 7) === month);
    const cats = new Map<string, number>();
    for (const i of items) cats.set(i.category, (cats.get(i.category) ?? 0) + i.price_cents);
    const dayIndex = current ? Math.max(0, Math.min(current.config.days - 1, daysBetween(current.config.start_date, today))) : 0;
    const priceFile = this.prices.get().file;

    return {
      user: { name: 'Fabiana González', email: 'demo@mealmate.local', plan_label: current ? `${current.name} · ${current.config.people} ${current.config.people === 1 ? 'persona' : 'personas'}` : 'Sin plan activo' },
      week: {
        budget_cents: budget,
        spent_cents: spent,
        nutrition_pct: current ? Math.min(100, Math.round((current.result!.avg_kcal_per_day / KCAL_GOAL) * 100)) : 0,
        savings_cents: current?.result?.savings_cents ?? 0,
        savings_possible_cents: current?.result?.savings_cents ?? 0,
      },
      month: {
        label: MONTHS[Number(month.slice(5, 7)) - 1]!,
        spent_cents: monthPlans.reduce((a, p) => a + p.result!.total_cents, 0),
        budget_cents: monthPlans.reduce((a, p) => a + p.config.budget_cents, 0),
        savings_cents: monthPlans.reduce((a, p) => a + p.result!.savings_cents, 0),
      },
      meals_planned: current ? current.config.days * 3 : 0,
      meals_total: current ? current.config.days * 3 : 0,
      weekly_spend: ready
        .slice(0, 6)
        .reverse()
        .map((p) => ({ label: `${Number(p.config.start_date.slice(8, 10))} ${SHORT[Number(p.config.start_date.slice(5, 7)) - 1]}`, cents: p.result!.total_cents })),
      weekly_limit_cents: budget,
      categories: [...cats.entries()].sort((a, b) => b[1] - a[1]).map(([label, cents]) => ({ label, cents })),
      today: current ? { day_index: dayIndex, days: current.config.days, meals: current.result!.menu[dayIndex]!.meals } : null,
      current_plan_id: current?.id ?? null,
      activity: [
        ...ready.slice(0, 3).map((p) => ({ kind: 'plan' as const, title: `${p.name} generado`, when: when(p.created_at) })),
        ...(priceFile ? [{ kind: 'price' as const, title: `Precios actualizados de ${priceFile.stores.filter((s) => s.products > 0).map((s) => s.name).join(' y ')}`, when: when(priceFile.generated_at) }] : []),
      ],
    };
  }
}
