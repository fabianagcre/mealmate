import { INGREDIENT_BY_KEY, type Allergen } from './ingredients';
import { costFor, formatAmount, isStale, packsFor, PriceIndex, REFERENCE_STORE, type Offer } from './pricing';
import { RECIPES, type MealType, type RecipeSeed } from './recipes';

/**
 * Motor de planificación (HU-03). Arma el menú más barato que respete las
 * restricciones, los electrodomésticos y la variedad, y garantiza que el
 * total de la compra no supere el presupuesto (BR-01).
 */

export interface PlanConfig {
  budget_cents: number;
  days: number;
  people: number;
  start_date: string;
  preferences: string[];
  restrictions: string[];
  appliances: string[];
}

export interface RecipeOut {
  id: string;
  name: string;
  prep_minutes: number;
  base_servings: number;
  appliances: string[];
  tags: string[];
  kcal: number;
  protein_g: number;
  carbs_g: number;
  fat_g: number;
  ingredients: { name: string; quantity: string }[];
  steps: string[];
  cost_per_serving_cents: number;
}

export interface ShoppingItem {
  id: string;
  ingredient: string;
  product_name: string;
  quantity: string;
  category: string;
  price_cents: number;
  on_sale: boolean;
  checked: boolean;
  stale: boolean;
  url: string | null;
  image_url: string | null;
  reference: boolean;
}

export interface PlanResult {
  ok: boolean;
  warnings: string[];
  error?: { code: string; message: string; details?: Record<string, unknown> };
  total_cents: number;
  savings_cents: number;
  distinct_recipes: number;
  avg_kcal_per_day: number;
  avg_cost_per_serving_cents: number;
  menu: { day_index: number; date: string; meals: { meal_type: MealType; servings: number; recipe: RecipeOut }[] }[];
  shopping: { store: string; subtotal_cents: number; items: ShoppingItem[] }[];
  comparison: {
    budget_cents: number;
    recommended: { total_cents: number; stores: string[] };
    single_store: { store: string; total_cents: number; complete: boolean; missing: number }[];
    items: { ingredient: string; quantity: string; category: string; prices: Record<string, number>; best: string }[];
    prices_updated_at: string | null;
  };
}

const RESTRICTION_ALLERGEN: Record<string, Allergen> = {
  'sin-gluten': 'gluten',
  'sin-lacteos': 'lacteos',
  'sin-mariscos': 'mariscos',
  'sin-mani': 'mani',
  'sin-cerdo': 'cerdo',
};
export const MEAL_TYPES: MealType[] = ['breakfast', 'lunch', 'dinner']; // BR-04
export const LIMITED_PER_PERSON_DAY = 300; // BR-03
export const MAX_REPEATS_PER_WEEK = 2; // BR-05

export function validateConfig(c: Partial<PlanConfig>): string | null {
  if (!Number.isInteger(c.budget_cents) || (c.budget_cents ?? 0) < 1000) return 'El presupuesto mínimo es $10.00.';
  if (!Number.isInteger(c.days) || c.days! < 1 || c.days! > 30) return 'La duración debe estar entre 1 y 30 días.';
  if (!Number.isInteger(c.people) || c.people! < 1 || c.people! > 10) return 'Las personas deben estar entre 1 y 10.';
  if (!Array.isArray(c.appliances)) return 'Indica los electrodomésticos disponibles.';
  if (c.start_date !== undefined && !/^\d{4}-\d{2}-\d{2}$/.test(c.start_date)) return 'La fecha de inicio debe tener formato AAAA-MM-DD.';
  return null;
}

/** BR-06 y BR-07: restricciones obligatorias y electrodomésticos disponibles. */
export function allowedRecipes(c: PlanConfig): RecipeSeed[] {
  const banned = c.restrictions.map((r) => RESTRICTION_ALLERGEN[r]).filter(Boolean);
  const have = new Set(c.appliances);
  return RECIPES.filter((r) => {
    if (!r.appliances.every((a) => have.has(a))) return false;
    if (c.restrictions.includes('bajo-en-sodio') && r.tags.includes('alto-en-sodio')) return false;
    return r.ingredients.every(([key]) => !(INGREDIENT_BY_KEY.get(key)?.allergens ?? []).some((a) => banned.includes(a)));
  });
}

/** BR-14: costo de los ingredientes usados dividido entre las porciones. */
export function costPerServing(r: RecipeSeed, idx: PriceIndex): number {
  const total = r.ingredients.reduce((sum, [key, amount]) => sum + amount * idx.unitCost(INGREDIENT_BY_KEY.get(key)!), 0);
  return Math.round(total / r.base_servings);
}

function addDays(iso: string, n: number): string {
  const d = new Date(`${iso}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

/** Elige la receta de cada día: la mejor puntuada que no supere el límite de repeticiones de la semana. */
function pickMenu(c: PlanConfig, pools: Record<MealType, { r: RecipeSeed; score: number }[]>, maxPerWeek: number) {
  const warnings = new Set<string>();
  const plan: Record<MealType, RecipeSeed[]> = { breakfast: [], lunch: [], dinner: [] };
  for (const mt of MEAL_TYPES) {
    const pool = pools[mt];
    for (let d = 0; d < c.days; d++) {
      const weekStart = d - (d % 7);
      const used = (r: RecipeSeed) => plan[mt].slice(weekStart, d).filter((x) => x.id === r.id).length;
      const prev = plan[mt][d - 1]?.id;
      const choice =
        pool.find((p) => used(p.r) < maxPerWeek && p.r.id !== prev) ??
        pool.find((p) => used(p.r) < MAX_REPEATS_PER_WEEK && p.r.id !== prev) ??
        pool.find((p) => used(p.r) < MAX_REPEATS_PER_WEEK);
      if (choice) plan[mt].push(choice.r);
      else {
        warnings.add('Hay pocas recetas compatibles con tus restricciones: alguna se repite más de 2 veces por semana.');
        plan[mt].push(pool[d % pool.length]!.r);
      }
    }
  }
  return { plan, warnings };
}

interface Need {
  key: string;
  amount: number;
}

function needsOf(c: PlanConfig, plan: Record<MealType, RecipeSeed[]>): Need[] {
  const m = new Map<string, number>();
  for (const mt of MEAL_TYPES)
    for (const r of plan[mt])
      for (const [key, amount] of r.ingredients) m.set(key, (m.get(key) ?? 0) + (amount * c.people) / r.base_servings);
  return [...m.entries()].map(([key, amount]) => ({ key, amount }));
}

function shoppingFor(needs: Need[], idx: PriceIndex) {
  return needs.map((n) => {
    const ing = INGREDIENT_BY_KEY.get(n.key)!;
    const offer = idx.best(ing, n.amount);
    return { need: n, ing, offer, cost: costFor(n.amount, offer), packs: packsFor(n.amount, offer) };
  });
}

function totalOf(lines: { cost: number }[]): number {
  return lines.reduce((a, l) => a + l.cost, 0);
}

export function generatePlan(c: PlanConfig, idx: PriceIndex, checked: Set<string> = new Set()): PlanResult {
  const warnings: string[] = [];
  const perPersonDay = Math.floor(c.budget_cents / (c.days * c.people));
  const limited = perPersonDay < LIMITED_PER_PERSON_DAY;
  if (limited) warnings.push('Presupuesto ajustado: se priorizan granos, huevos y vegetales de bajo costo.'); // BR-03

  const recipes = allowedRecipes(c);
  const pref = new Set(c.preferences);
  const pools = {} as Record<MealType, { r: RecipeSeed; score: number }[]>;
  for (const mt of MEAL_TYPES) {
    pools[mt] = recipes
      .filter((r) => r.meal.includes(mt))
      .map((r) => {
        const cost = costPerServing(r, idx);
        const bonus = r.tags.some((t) => pref.has(t)) ? 0.8 : 1;
        return { r, score: cost * bonus };
      })
      .sort((a, b) => a.score - b.score || a.r.id.localeCompare(b.r.id));
    if (!pools[mt].length) {
      return failed(c, idx, warnings, 'NO_RECIPES', 'No hay recetas que cumplan tus restricciones y electrodomésticos para todas las comidas. Agrega un electrodoméstico o quita una restricción.');
    }
  }

  // Primero se intenta con más variedad; si no cabe en el presupuesto, se permite repetir (hasta 2 por semana).
  const tiers = limited ? [MAX_REPEATS_PER_WEEK] : [1, MAX_REPEATS_PER_WEEK];
  let chosen: ReturnType<typeof pickMenu> | null = null;
  let lines: ReturnType<typeof shoppingFor> = [];
  for (const tier of tiers) {
    const attempt = pickMenu(c, pools, tier);
    const l = shoppingFor(needsOf(c, attempt.plan), idx);
    chosen = attempt;
    lines = l;
    if (totalOf(l) <= c.budget_cents) break;
  }
  const total = totalOf(lines);
  if (total > c.budget_cents) {
    // BR-01: nunca se entrega un plan por encima del presupuesto.
    return failed(c, idx, warnings, 'BUDGET_INSUFFICIENT', `Con los precios de hoy el plan más barato cuesta ${(total / 100).toFixed(2)} dólares. Sube el presupuesto o reduce días o personas.`, { minimum_cents: total });
  }
  chosen!.warnings.forEach((w) => warnings.push(w));
  if (lines.some((l) => l.offer.reference)) {
    warnings.push('Algunos productos no se encontraron en línea hoy y usan un precio de referencia.');
  }
  if (lines.some((l) => isStale(l.offer.scraped_at))) warnings.push('Algunos precios tienen más de 48 horas.'); // BR-09

  return build(c, idx, chosen!.plan, lines, warnings, checked);
}

function recipeOut(r: RecipeSeed, idx: PriceIndex, servings: number): RecipeOut {
  return {
    id: r.id,
    name: r.name,
    prep_minutes: r.prep_minutes,
    base_servings: servings,
    appliances: r.appliances,
    tags: r.tags,
    kcal: r.kcal,
    protein_g: r.protein_g,
    carbs_g: r.carbs_g,
    fat_g: r.fat_g,
    ingredients: r.ingredients.map(([key, amount]) => {
      const ing = INGREDIENT_BY_KEY.get(key)!;
      return { name: ing.name, quantity: formatAmount((amount * servings) / r.base_servings, ing.unit) };
    }),
    steps: r.steps,
    cost_per_serving_cents: costPerServing(r, idx),
  };
}

function build(
  c: PlanConfig,
  idx: PriceIndex,
  plan: Record<MealType, RecipeSeed[]>,
  lines: ReturnType<typeof shoppingFor>,
  warnings: string[],
  checked: Set<string>,
): PlanResult {
  const menu = Array.from({ length: c.days }, (_, d) => ({
    day_index: d,
    date: addDays(c.start_date, d),
    meals: MEAL_TYPES.map((mt) => ({ meal_type: mt, servings: c.people, recipe: recipeOut(plan[mt][d]!, idx, c.people) })),
  }));
  const meals = menu.flatMap((d) => d.meals);

  // Lista de compras agrupada por tienda.
  const groups = new Map<string, ShoppingItem[]>();
  for (const l of lines) {
    const id = `${l.offer.store}:${l.ing.key}`;
    const item: ShoppingItem = {
      id,
      ingredient: l.ing.name,
      product_name: l.offer.product_name,
      quantity: l.offer.bulk
        ? formatAmount(l.packs * l.offer.pack_amount, l.ing.unit)
        : l.packs > 1
          ? `${l.packs} × ${l.offer.pack_label}`
          : l.offer.pack_label,
      category: l.ing.category,
      price_cents: l.cost,
      on_sale: l.offer.on_sale,
      checked: checked.has(id),
      stale: isStale(l.offer.scraped_at),
      url: l.offer.url,
      image_url: l.offer.image_url ?? null,
      reference: l.offer.reference,
    };
    groups.set(l.offer.store, [...(groups.get(l.offer.store) ?? []), item]);
  }
  const order = [...idx.stores, REFERENCE_STORE];
  const shopping = [...groups.entries()]
    .sort((a, b) => order.indexOf(a[0]) - order.indexOf(b[0]))
    .map(([store, items]) => ({
      store,
      subtotal_cents: items.reduce((s, i) => s + i.price_cents, 0),
      items: items.sort((a, b) => b.price_cents - a.price_cents),
    }));
  const total = totalOf(lines);

  // Comparador: la misma canasta en cada tienda.
  const items = lines.map((l) => {
    const prices: Record<string, number> = {};
    for (const s of idx.stores) {
      const o = idx.bestInStore(l.ing, s, l.need.amount);
      if (o) prices[s] = costFor(l.need.amount, o);
    }
    if (l.offer.reference) prices[REFERENCE_STORE] = l.cost;
    return { ingredient: l.ing.name, quantity: formatAmount(l.need.amount, l.ing.unit), category: l.ing.category, prices, best: l.offer.store };
  });
  const single = idx.stores
    .map((s) => {
      const have = items.filter((i) => i.prices[s] !== undefined);
      return { store: s, total_cents: have.reduce((a, i) => a + i.prices[s]!, 0), complete: have.length === items.length, missing: items.length - have.length };
    })
    .sort((a, b) => a.total_cents - b.total_cents);
  const complete = single.filter((s) => s.complete);
  const savings = complete.length ? Math.max(0, Math.max(...complete.map((s) => s.total_cents)) - total) : 0; // BR-13

  return {
    ok: true,
    warnings,
    total_cents: total,
    savings_cents: savings,
    distinct_recipes: new Set(meals.map((m) => m.recipe.id)).size,
    avg_kcal_per_day: Math.round(meals.reduce((a, m) => a + m.recipe.kcal, 0) / c.days),
    avg_cost_per_serving_cents: Math.round(meals.reduce((a, m) => a + m.recipe.cost_per_serving_cents, 0) / meals.length),
    menu,
    shopping,
    comparison: {
      budget_cents: c.budget_cents,
      recommended: { total_cents: total, stores: shopping.map((g) => g.store) },
      single_store: single,
      items,
      prices_updated_at: idx.file?.generated_at ?? null,
    },
  };
}

function failed(c: PlanConfig, idx: PriceIndex, warnings: string[], code: string, message: string, details?: Record<string, unknown>): PlanResult {
  return {
    ok: false,
    warnings,
    error: { code, message, details },
    total_cents: 0,
    savings_cents: 0,
    distinct_recipes: 0,
    avg_kcal_per_day: 0,
    avg_cost_per_serving_cents: 0,
    menu: [],
    shopping: [],
    comparison: { budget_cents: c.budget_cents, recommended: { total_cents: 0, stores: [] }, single_store: [], items: [], prices_updated_at: idx.file?.generated_at ?? null },
  };
}

export type { Offer };
