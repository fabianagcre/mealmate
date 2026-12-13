/**
 * Tipos del contrato REST (docs/specs/api.md).
 * Los montos siempre van en centavos (`*_cents`) y en snake_case, igual que la API.
 */

/** Tiendas conocidas; `referencia` agrupa productos sin precio en línea hoy. */
export type StoreId = 'super-99' | 'riba-smith' | 'el-rey' | 'xtra' | 'referencia';
export type MealType = 'breakfast' | 'lunch' | 'dinner';
export type PlanStatus = 'generating' | 'ready' | 'failed';

export interface Store {
  id: StoreId;
  name: string;
  prices_updated_at: string | null;
}

export interface Appliance {
  id: string;
  name: string;
}

export interface PlanConfig {
  budget_cents: number;
  days: number;
  people: number;
  start_date: string;
  preferences: string[];
  restrictions: string[];
  appliances: string[];
}

export interface PlanCreated {
  id: string;
  status: PlanStatus;
}

export interface PlanSummary {
  id: string;
  status: PlanStatus;
  name: string;
  start_date: string;
  budget_cents: number;
  total_cents: number;
  savings_cents: number;
  days: number;
  people: number;
  meals_count: number;
  distinct_recipes: number;
  avg_kcal_per_day: number;
  avg_cost_per_serving_cents: number;
  warnings: string[];
  /** Solo mientras `status` es `generating`. */
  progress?: PlanProgress;
  /** Solo si `status` es `failed`. */
  error?: { code: string; message: string; details?: Record<string, unknown> };
}

export interface PlanProgress {
  percent: number;
  step: 'prices' | 'filter' | 'menu' | 'budget' | 'shopping';
  eta_seconds: number;
}

export interface RecipeIngredient {
  name: string;
  quantity: string;
}

export interface Recipe {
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
  ingredients: RecipeIngredient[];
  steps: string[];
  /** Costo por porción con precios vigentes (BR-14). */
  cost_per_serving_cents: number;
}

export interface MenuMeal {
  meal_type: MealType;
  servings: number;
  recipe: Recipe;
}

export interface MenuDay {
  day_index: number;
  date: string;
  meals: MenuMeal[];
}

export interface PlanMenu {
  plan_id: string;
  days: MenuDay[];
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
  /** BR-09: precio con más de 48 h. */
  stale: boolean;
  /** Enlace al producto en la tienda. */
  url?: string | null;
  /** Foto del producto en la tienda. */
  image_url?: string | null;
  /** Sin precio en línea: se usa un precio de referencia. */
  reference?: boolean;
}

export interface ShoppingStoreGroup {
  store: StoreId;
  subtotal_cents: number;
  items: ShoppingItem[];
}

export interface ShoppingList {
  plan_id: string;
  budget_cents: number;
  total_cents: number;
  stores: ShoppingStoreGroup[];
}

export interface ComparisonItem {
  ingredient: string;
  quantity: string;
  category: string;
  prices: Partial<Record<StoreId, number>>;
  best: StoreId;
}

export interface Comparison {
  budget_cents: number;
  recommended: { total_cents: number; stores: StoreId[] };
  single_store: { store: StoreId; total_cents: number; complete: boolean; missing?: number }[];
  items: ComparisonItem[];
  prices_updated_at: string | null;
}

export interface MeSummary {
  user: { name: string; email: string; plan_label: string };
  week: { budget_cents: number; spent_cents: number; nutrition_pct: number; savings_cents: number; savings_possible_cents: number };
  month: { label: string; spent_cents: number; budget_cents: number; savings_cents: number };
  meals_planned: number;
  meals_total: number;
  weekly_spend: { label: string; cents: number }[];
  weekly_limit_cents: number;
  categories: { label: string; cents: number }[];
  today: { day_index: number; days: number; meals: MenuMeal[] } | null;
  activity: { kind: 'plan' | 'price' | 'list' | 'prefs'; title: string; when: string }[];
  current_plan_id?: string | null;
}

export interface ApiErrorBody {
  error: { code: string; message: string; details?: Record<string, unknown> };
}
