import type {
  Appliance,
  Comparison,
  ComparisonItem,
  MeSummary,
  PlanMenu,
  PlanSummary,
  ShoppingList,
  Store,
  StoreId,
} from '../services/types';
import { recipes } from './recipes';

/**
 * Datos de demostración con la misma forma que docs/specs/api.md.
 * Todo se deriva de una sola canasta de precios para que los totales de la
 * lista, el comparador y el plan cuadren entre sí (BR-12, BR-13).
 */

export const PRICES_UPDATED_AT = '2026-12-08T11:00:00Z';
export const MOCK_PLAN_ID = 'demo-plan-7d';

export const stores: Store[] = [
  { id: 'el-rey', name: 'El Rey', prices_updated_at: PRICES_UPDATED_AT },
  { id: 'super-99', name: 'Super 99', prices_updated_at: PRICES_UPDATED_AT },
  { id: 'xtra', name: 'Xtra', prices_updated_at: PRICES_UPDATED_AT },
  { id: 'riba-smith', name: 'Riba Smith', prices_updated_at: PRICES_UPDATED_AT },
];

export const appliances: Appliance[] = [
  { id: 'estufa', name: 'Estufa' },
  { id: 'horno', name: 'Horno' },
  { id: 'microondas', name: 'Microondas' },
  { id: 'freidora', name: 'Freidora de aire' },
  { id: 'arrocera', name: 'Olla arrocera' },
  { id: 'licuadora', name: 'Licuadora' },
  { id: 'presion', name: 'Olla de presión' },
  { id: 'tostadora', name: 'Tostadora' },
];

type Row = [store: StoreId, name: string, qty: string, category: string, cents: number, onSale?: boolean];

/** Producto más barato de cada ingrediente y la tienda donde se encontró. */
const basket: Row[] = [
  ['el-rey', 'Falda de res', '3 lb', 'Carnes', 1485],
  ['el-rey', 'Gallina en presas', '4 lb', 'Carnes', 996, true],
  ['el-rey', 'Atún en agua', '4 latas', 'Despensa', 596],
  ['el-rey', 'Huevos', '30 unidades', 'Huevos', 575],
  ['el-rey', 'Muslos de pollo', '3 lb', 'Carnes', 537, true],
  ['el-rey', 'Garbanzos', '4 latas', 'Despensa', 356],
  ['el-rey', 'Lentejas', '2 lb', 'Granos', 238],
  ['super-99', 'Bebida de almendra', '3 × 1 L', 'Bebidas', 1047],
  ['super-99', 'Arroz', '10 lb', 'Granos', 649],
  ['super-99', 'Pan de molde integral', '2 unidades', 'Panadería', 518],
  ['super-99', 'Miel', '1 frasco', 'Despensa', 425],
  ['super-99', 'Aceite vegetal', '1 L', 'Despensa', 395],
  ['super-99', 'Avena en hojuelas', '2 lb', 'Granos', 389, true],
  ['super-99', 'Sal y pimienta', '2 unidades', 'Especias', 330],
  ['super-99', 'Sofrito preparado', '1 frasco', 'Despensa', 290],
  ['super-99', 'Masa de maíz', '2 lb', 'Granos', 240],
  ['xtra', 'Ñame', '3 lb', 'Verduras', 387],
  ['xtra', 'Tomate', '3 lb', 'Verduras', 357, true],
  ['xtra', 'Espinaca', '2 manojos', 'Verduras', 300],
  ['xtra', 'Guineo', '2 manos', 'Frutas', 280],
  ['xtra', 'Ají dulce, culantro y cebollina', '1 paquete', 'Verduras', 275],
  ['xtra', 'Papa', '3 lb', 'Verduras', 267],
  ['xtra', 'Mazorca', '4 unidades', 'Verduras', 260],
  ['xtra', 'Zanahoria y guisantes', '1 lb c/u', 'Verduras', 250],
  ['xtra', 'Pimentón', '4 unidades', 'Verduras', 240],
  ['xtra', 'Plátano maduro', '4 unidades', 'Frutas', 200],
  ['xtra', 'Cebolla', '2 lb', 'Verduras', 198],
  ['xtra', 'Limón', '6 unidades', 'Frutas', 120],
  ['xtra', 'Pepino', '2 unidades', 'Verduras', 100],
  ['riba-smith', 'Canela, achiote y especias', '3 frascos', 'Especias', 360],
];

const STORE_ORDER: Exclude<StoreId, 'referencia'>[] = ['el-rey', 'super-99', 'xtra', 'riba-smith'];

/** Recargo determinista de las otras tiendas sobre el mejor precio. */
const markup: Record<Exclude<StoreId, 'referencia'>, number[]> = {
  'el-rey': [0.04, 0.06, 0.08, 0.03],
  'super-99': [0.05, 0.07, 0.04, 0.09],
  xtra: [0.06, 0.03, 0.09, 0.05],
  'riba-smith': [0.16, 0.2, 0.18, 0.22],
};

const comparisonItems: ComparisonItem[] = basket.map(([best, name, qty, category, cents], i) => {
  const prices: Partial<Record<StoreId, number>> = {};
  for (const s of STORE_ORDER) {
    const m = markup[s][i % 4] ?? 0;
    prices[s] = s === best ? cents : Math.round(cents * (1 + m));
  }
  return { ingredient: name, quantity: qty, category, prices, best };
});

const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
const totalRecommended = sum(basket.map((r) => r[4]));
const singleStore = STORE_ORDER.map((store) => ({
  store,
  total_cents: sum(comparisonItems.map((it) => it.prices[store] ?? 0)),
  complete: true,
})).sort((a, b) => a.total_cents - b.total_cents);

const BUDGET = 15000;
const mostExpensive = Math.max(...singleStore.map((s) => s.total_cents));

export const comparison: Comparison = {
  budget_cents: BUDGET,
  recommended: { total_cents: totalRecommended, stores: STORE_ORDER },
  single_store: singleStore,
  items: comparisonItems,
  prices_updated_at: PRICES_UPDATED_AT,
};

export const initialChecked = new Set(['Arroz', 'Avena en hojuelas', 'Huevos']);

export function buildShoppingList(checked: Set<string>): ShoppingList {
  return {
    plan_id: MOCK_PLAN_ID,
    budget_cents: BUDGET,
    total_cents: totalRecommended,
    stores: STORE_ORDER.map((store) => {
      const items = basket
        .filter((r) => r[0] === store)
        .map(([, name, qty, category, cents, onSale]) => ({
          id: `${store}:${name}`,
          ingredient: name,
          product_name: name,
          quantity: qty,
          category,
          price_cents: cents,
          on_sale: Boolean(onSale),
          checked: checked.has(name),
          stale: false,
        }));
      return { store, subtotal_cents: sum(items.map((i) => i.price_cents)), items };
    }),
  };
}

const weekPlan: [string, string, string][] = [
  ['avena-guineo', 'arroz-con-pollo', 'tortilla-vegetales'],
  ['tortilla-maiz-huevo', 'lentejas-arroz-maduro', 'ensalada-garbanzos'],
  ['avena-guineo', 'sancocho', 'tortilla-vegetales'],
  ['huevos-tostadas', 'ropa-vieja', 'ensalada-garbanzos'],
  ['tortilla-maiz-huevo', 'arroz-con-pollo', 'tortilla-vegetales'],
  ['avena-guineo', 'sancocho', 'ensalada-garbanzos'],
  ['huevos-tostadas', 'ropa-vieja', 'tortilla-vegetales'],
];

function addDays(iso: string, n: number): string {
  const d = new Date(`${iso}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

const START = '2026-11-30';
const MEAL_TYPES = ['breakfast', 'lunch', 'dinner'] as const;

export const menu: PlanMenu = {
  plan_id: MOCK_PLAN_ID,
  days: weekPlan.map((ids, day) => ({
    day_index: day,
    date: addDays(START, day),
    meals: ids.map((id, i) => ({ meal_type: MEAL_TYPES[i]!, servings: 3, recipe: recipes[id]! })),
  })),
};

const allMeals = menu.days.flatMap((d) => d.meals);

export const planSummary: PlanSummary = {
  id: MOCK_PLAN_ID,
  status: 'ready',
  name: 'Plan familiar',
  start_date: START,
  budget_cents: BUDGET,
  total_cents: totalRecommended,
  savings_cents: mostExpensive - totalRecommended,
  days: 7,
  people: 3,
  meals_count: allMeals.length,
  distinct_recipes: new Set(allMeals.map((m) => m.recipe.id)).size,
  avg_kcal_per_day: 1840,
  avg_cost_per_serving_cents: Math.round(sum(allMeals.map((m) => m.recipe.cost_per_serving_cents)) / allMeals.length),
  warnings: [],
};

export const meSummary: MeSummary = {
  user: { name: 'María Castillo', email: 'maria.castillo@correo.com', plan_label: 'Plan familiar · 3 personas' },
  week: {
    budget_cents: BUDGET,
    spent_cents: 9310,
    nutrition_pct: 74,
    savings_cents: 970,
    savings_possible_cents: mostExpensive - totalRecommended,
  },
  month: { label: 'Noviembre', spent_cents: 41280, budget_cents: 60000, savings_cents: 4620 },
  meals_planned: 21,
  meals_total: 21,
  weekly_spend: [
    { label: '26 oct', cents: 14490 },
    { label: '2 nov', cents: 12950 },
    { label: '9 nov', cents: 14730 },
    { label: '16 nov', cents: 13580 },
    { label: '23 nov', cents: 13240 },
    { label: '30 nov', cents: totalRecommended },
  ],
  weekly_limit_cents: BUDGET,
  categories: [
    { label: 'Proteínas', cents: 14035 },
    { label: 'Frutas y verduras', cents: 9082 },
    { label: 'Granos y cereales', cents: 7430 },
    { label: 'Lácteos y huevos', cents: 5366 },
    { label: 'Despensa y otros', cents: 5367 },
  ],
  today: { day_index: 4, days: 7, meals: menu.days[4]!.meals },
  activity: [
    { kind: 'plan', title: 'Plan familiar de 7 días generado', when: 'Hoy, 9:12 a. m.' },
    { kind: 'price', title: 'El pollo bajó $0.30 en El Rey', when: 'Hoy, 6:00 a. m.' },
    { kind: 'list', title: 'Lista de compras completada', when: 'Ayer, 7:45 p. m.' },
    { kind: 'prefs', title: 'Agregaste “Sin lácteos”', when: '24 nov' },
  ],
};
