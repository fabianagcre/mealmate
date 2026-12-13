import { describe, expect, it } from 'vitest';
import { buildShoppingList, comparison } from '../mocks/data';
import { dateRange, dayChip, money, moneyShort, pct } from './format';
import { checkPlanConfig, formatBudget, mealsFor, parseBudget, perPersonPerDay } from './plan-config';
import { filterStores, itemSpread, savingsVsCheapestSingle, savingsVsMostExpensive, shoppingProgress, winsByStore } from './shopping';

describe('formato de montos', () => {
  it('convierte centavos a dólares', () => {
    expect(money(13240)).toBe('$132.40');
    expect(money(5)).toBe('$0.05');
    expect(moneyShort(15000)).toBe('$150');
  });

  it('limita el porcentaje entre 0 y 100', () => {
    expect(pct(50, 200)).toBe(25);
    expect(pct(300, 200)).toBe(100);
    expect(pct(1, 0)).toBe(0);
  });

  it('formatea días y rangos de fechas', () => {
    expect(dayChip('2026-11-30')).toEqual({ dow: 'Lun', day: 30 });
    expect(dateRange('2026-11-30', 7)).toBe('30 nov – 6 dic');
  });
});

describe('configuración del plan', () => {
  it('calcula el presupuesto por persona por día', () => {
    expect(perPersonPerDay(15000, 7, 3)).toBe(714);
    expect(perPersonPerDay(15000, 0, 3)).toBe(0);
  });

  it('BR-02: rechaza presupuestos menores a $10.00', () => {
    expect(checkPlanConfig({ budget_cents: 999, days: 7, people: 1 }).errors).toContain('El presupuesto mínimo es $10.00.');
    expect(checkPlanConfig({ budget_cents: 1000, days: 1, people: 1 }).errors).toHaveLength(0);
  });

  it('BR-02: limita días a 1–30 y personas a 1–10', () => {
    expect(checkPlanConfig({ budget_cents: 5000, days: 31, people: 1 }).errors).toHaveLength(1);
    expect(checkPlanConfig({ budget_cents: 5000, days: 7, people: 11 }).errors).toHaveLength(1);
    expect(checkPlanConfig({ budget_cents: 5000, days: 0, people: 0 }).errors).toHaveLength(2);
  });

  it('BR-03: marca como limitado si hay menos de $3.00 por persona por día', () => {
    expect(checkPlanConfig({ budget_cents: 6000, days: 7, people: 3 }).limited).toBe(true); // $2.85
    expect(checkPlanConfig({ budget_cents: 6300, days: 7, people: 3 }).limited).toBe(false); // $3.00
  });

  it('lee el presupuesto escrito a mano', () => {
    expect(parseBudget('87.50')).toBe(8750);
    expect(parseBudget('$ 120')).toBe(12000);
    expect(parseBudget('45,5')).toBe(4550);
    expect(parseBudget('abc')).toBeNull();
    expect(parseBudget('10.999')).toBeNull();
    expect(formatBudget(8750)).toBe('87.50');
    expect(formatBudget(15000)).toBe('150');
  });

  it('BR-04: tres comidas por día', () => {
    expect(mealsFor(7)).toBe(21);
  });
});

describe('lista de compras y comparador', () => {
  const list = buildShoppingList(new Set(['Arroz', 'Huevos']));

  it('cuenta el progreso de compra', () => {
    expect(shoppingProgress(list)).toEqual({ done: 2, total: 30 });
  });

  it('filtra por supermercado', () => {
    expect(filterStores(list, 'all')).toHaveLength(4);
    expect(filterStores(list, 'xtra').map((s) => s.store)).toEqual(['xtra']);
  });

  it('el total de la lista coincide con la combinación recomendada', () => {
    const sum = list.stores.reduce((a, s) => a + s.subtotal_cents, 0);
    expect(sum).toBe(list.total_cents);
    expect(list.total_cents).toBe(comparison.recommended.total_cents);
  });

  it('BR-12: el mejor precio de cada producto es el mínimo entre tiendas', () => {
    for (const it of comparison.items) {
      const min = Math.min(...Object.values(it.prices).filter((v): v is number => v !== undefined));
      expect(it.prices[it.best]).toBe(min);
    }
  });

  it('BR-13: el ahorro se mide contra la tienda completa más cara', () => {
    const max = Math.max(...comparison.single_store.map((s) => s.total_cents));
    expect(savingsVsMostExpensive(comparison)).toBe(max - comparison.recommended.total_cents);
    expect(savingsVsCheapestSingle(comparison)).toBeGreaterThan(0);
  });

  it('ignora tiendas incompletas al calcular el ahorro', () => {
    const c = { ...comparison, single_store: comparison.single_store.map((s) => ({ ...s, complete: false })) };
    expect(savingsVsMostExpensive(c)).toBe(0);
  });

  it('cuenta los productos que gana cada tienda', () => {
    const wins = winsByStore(comparison);
    expect(Object.values(wins).reduce((a, b) => a + b, 0)).toBe(comparison.items.length);
  });

  it('calcula la diferencia entre el precio más alto y el más bajo', () => {
    expect(itemSpread({ 'el-rey': 500, xtra: 650 })).toBe(150);
    expect(itemSpread({ xtra: 650 })).toBe(0);
  });
});
