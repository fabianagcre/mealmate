import { describe, expect, it } from 'vitest';
import { INGREDIENTS } from './ingredients';
import { allowedRecipes, generatePlan, validateConfig, type PlanConfig } from './planner';
import { costFor, isStale, packsFor, PriceIndex, productImage, type PricesFile, type ScrapedProduct } from './pricing';
import { RECIPES } from './recipes';
import { matchesPhrase, tokens } from './text';

const NOW = new Date().toISOString();

function product(store: string, name: string, cents: number, amount: number, unit: 'g' | 'ml' | 'unit'): ScrapedProduct {
  return { store, external_id: `${store}-${name}`, name, url: `https://x/${name}`, price_cents: cents, regular_price_cents: null, on_sale: false, size: { amount, unit }, category: 'x', scraped_at: NOW };
}

/** Canasta de prueba: cada ingrediente en ambas tiendas, Riba Smith 15 % más cara. */
function fixture(): PricesFile {
  const products: ScrapedProduct[] = [];
  for (const ing of INGREDIENTS) {
    const name = `${ing.match[0]} ${ing.ref.label}`;
    products.push(product('super-99', name, ing.ref.price_cents, ing.ref.amount, ing.unit));
    products.push(product('riba-smith', name, Math.round(ing.ref.price_cents * 1.15), ing.ref.amount, ing.unit));
  }
  // Un arroz más barato por libra en Riba Smith, en presentación grande.
  products.push(product('riba-smith', 'ARROZ ESPECIAL 10 LBS', 600, 4535.92, 'g'));
  // Productos que no deben coincidir.
  products.push(product('super-99', 'Galletas de arroz 100 g', 50, 100, 'g'));
  return {
    generated_at: NOW,
    stores: [
      { id: 'super-99', name: 'Super 99', prices_updated_at: NOW, products: 10 },
      { id: 'riba-smith', name: 'Riba Smith', prices_updated_at: NOW, products: 10 },
    ],
    products,
  };
}

const ALL_APPLIANCES = ['estufa', 'horno', 'microondas', 'freidora', 'arrocera', 'licuadora', 'presion', 'tostadora'];
const base: PlanConfig = { budget_cents: 15000, days: 7, people: 3, start_date: '2026-12-14', preferences: [], restrictions: [], appliances: ALL_APPLIANCES };

describe('coincidencia de productos', () => {
  it('reconoce plurales y frases', () => {
    expect(matchesPhrase(tokens('Melo Huevos Medianos'), 'huevo')).toBe(true);
    expect(matchesPhrase(tokens('Pechuga de Pollo'), 'pechuga pollo')).toBe(true);
    expect(matchesPhrase(tokens('Caldo de pollo'), 'pechuga pollo')).toBe(false);
  });

  it('descarta productos excluidos', () => {
    const idx = new PriceIndex(fixture());
    const arroz = INGREDIENTS.find((i) => i.key === 'arroz')!;
    const names = [...(idx.offers.get('arroz')?.values() ?? [])].flat().map((o) => o.product_name);
    expect(names.some((n) => n.includes('Galletas'))).toBe(false);
    // Para 1 kg alcanza la bolsa de 5 lb; para 4 kg conviene la de 10 lb aunque sea un solo paquete.
    expect(idx.best(arroz, 1000).product_name).toBe('arroz 5 lb');
    expect(idx.best(arroz, 4000).product_name).toBe('ARROZ ESPECIAL 10 LBS');
  });
});

describe('precios', () => {
  it('BR-11: redondea a la presentación de la tienda', () => {
    const offer = { store: 's', product_name: 'Arroz 1 lb', url: null, pack_amount: 453.592, pack_label: '1 lb', price_cents: 100, on_sale: false, scraped_at: NOW, reference: false };
    expect(packsFor(1.3 * 453.592, offer)).toBe(2);
    expect(costFor(453.592, offer)).toBe(100);
  });

  it('a granel cobra el peso pedido, redondeado al cuarto de kilo', () => {
    const offer = { store: 's', product_name: 'Pimentón por kilo', url: null, pack_amount: 1000, pack_label: '1 kg', price_cents: 648, on_sale: false, scraped_at: NOW, reference: false, bulk: true };
    expect(packsFor(225, offer)).toBe(0.25);
    expect(costFor(225, offer)).toBe(162);
    expect(costFor(1100, offer)).toBe(810);
  });

  it('arma la foto del producto con su código', () => {
    expect(productImage({ store: 'riba-smith', url: 'https://www.ribasmith.com/producto/lentejas-23278', image_url: null })).toBe('https://imgrs.eresmasrs.com/imgrs/23278.jpg');
    expect(productImage({ store: 'super-99', url: 'https://www.super99.com/20041610-dm-guandu', image_url: null })).toMatch(/\/media\/catalog\/product\/2\/0\/20041610\.png/);
    expect(productImage({ store: 'super-99', url: 'https://x/y', image_url: 'https://img/1.jpg' })).toBe('https://img/1.jpg');
  });

  it('BR-09: marca precios de más de 48 horas', () => {
    expect(isStale(new Date(Date.now() - 49 * 3600e3).toISOString())).toBe(true);
    expect(isStale(new Date(Date.now() - 47 * 3600e3).toISOString())).toBe(false);
  });

  it('sin precios en línea usa el precio de referencia', () => {
    const idx = new PriceIndex(null);
    const offer = idx.best(INGREDIENTS[0]!, 500);
    expect(offer.reference).toBe(true);
    expect(offer.store).toBe('referencia');
  });
});

describe('validación (BR-02)', () => {
  it('rechaza presupuesto, días y personas fuera de rango', () => {
    expect(validateConfig({ ...base, budget_cents: 999 })).toMatch(/\$10/);
    expect(validateConfig({ ...base, days: 31 })).toMatch(/30 días/);
    expect(validateConfig({ ...base, people: 0 })).toMatch(/personas/);
    expect(validateConfig(base)).toBeNull();
  });
});

describe('motor de planificación', () => {
  const idx = new PriceIndex(fixture());

  it('BR-01 y BR-04: arma 3 comidas por día sin pasarse del presupuesto', () => {
    const r = generatePlan(base, idx);
    expect(r.ok).toBe(true);
    expect(r.menu).toHaveLength(7);
    expect(r.menu.every((d) => d.meals.length === 3)).toBe(true);
    expect(r.total_cents).toBeLessThanOrEqual(base.budget_cents);
    expect(r.total_cents).toBe(r.shopping.reduce((a, g) => a + g.subtotal_cents, 0));
  });

  it('BR-01: falla en vez de pasarse del presupuesto', () => {
    const r = generatePlan({ ...base, budget_cents: 1000, people: 10 }, idx);
    expect(r.ok).toBe(false);
    expect(r.error?.code).toBe('BUDGET_INSUFFICIENT');
  });

  it('BR-03: avisa cuando el presupuesto es ajustado', () => {
    const r = generatePlan({ ...base, budget_cents: 6000, people: 3 }, idx);
    expect(r.warnings.join(' ')).toMatch(/ajustado/);
  });

  it('BR-05: ninguna receta se repite más de 2 veces por semana en la misma comida', () => {
    const r = generatePlan({ ...base, budget_cents: 8000 }, idx);
    for (const mt of ['breakfast', 'lunch', 'dinner'] as const) {
      const counts = new Map<string, number>();
      r.menu.slice(0, 7).forEach((d) => {
        const id = d.meals.find((m) => m.meal_type === mt)!.recipe.id;
        counts.set(id, (counts.get(id) ?? 0) + 1);
      });
      expect(Math.max(...counts.values())).toBeLessThanOrEqual(2);
    }
  });

  it('BR-06: ninguna receta contiene un ingrediente restringido', () => {
    const r = generatePlan({ ...base, restrictions: ['sin-lacteos', 'sin-gluten'] }, idx);
    const banned = new Set(INGREDIENTS.filter((i) => i.allergens?.some((a) => a === 'lacteos' || a === 'gluten')).map((i) => i.name));
    for (const d of r.menu) for (const m of d.meals) for (const ing of m.recipe.ingredients) expect(banned.has(ing.name)).toBe(false);
  });

  it('BR-07: solo usa recetas posibles con los electrodomésticos marcados', () => {
    const recipes = allowedRecipes({ ...base, appliances: ['estufa'] });
    expect(recipes.every((r) => r.appliances.every((a) => a === 'estufa'))).toBe(true);
    expect(recipes.some((r) => r.appliances.includes('horno'))).toBe(false);
  });

  it('avisa si faltan recetas para alguna comida', () => {
    const r = generatePlan({ ...base, appliances: [] }, idx);
    expect(r.ok).toBe(false);
    expect(r.error?.code).toBe('NO_RECIPES');
  });

  it('BR-12 y BR-13: recomienda el más barato y mide el ahorro contra la tienda más cara', () => {
    const r = generatePlan(base, idx);
    for (const it of r.comparison.items) {
      const min = Math.min(...Object.values(it.prices));
      expect(it.prices[it.best]).toBe(min);
    }
    const max = Math.max(...r.comparison.single_store.filter((s) => s.complete).map((s) => s.total_cents));
    expect(r.savings_cents).toBe(max - r.total_cents);
    expect(r.savings_cents).toBeGreaterThan(0);
  });

  it('BR-14: el costo por porción usa los precios vigentes', () => {
    const r = generatePlan(base, idx);
    expect(r.menu[0]!.meals[0]!.recipe.cost_per_serving_cents).toBeGreaterThan(0);
  });

  it('todas las recetas usan ingredientes del catálogo', () => {
    const keys = new Set(INGREDIENTS.map((i) => i.key));
    for (const r of RECIPES) for (const [k] of r.ingredients) expect(keys.has(k), `${r.id}: ${k}`).toBe(true);
  });
});
