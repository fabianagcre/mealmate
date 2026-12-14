import type { Comparison, ShoppingList, StoreId } from '../services/types';

export function shoppingProgress(list: ShoppingList): { done: number; total: number } {
  const items = list.stores.flatMap((s) => s.items);
  return { done: items.filter((i) => i.checked).length, total: items.length };
}

export function filterStores(list: ShoppingList, store: StoreId | 'all'): ShoppingList['stores'] {
  return store === 'all' ? list.stores : list.stores.filter((s) => s.store === store);
}

/** BR-13: ahorro frente a la tienda más cara que tiene todos los productos. */
export function savingsVsMostExpensive(c: Comparison): number {
  const complete = c.single_store.filter((s) => s.complete);
  if (complete.length === 0) return 0;
  const max = Math.max(...complete.map((s) => s.total_cents));
  return Math.max(0, max - c.recommended.total_cents);
}

/** Ahorro frente a la tienda individual más barata (titular del comparador). */
export function savingsVsCheapestSingle(c: Comparison): number {
  const complete = c.single_store.filter((s) => s.complete);
  if (complete.length === 0) return 0;
  const min = Math.min(...complete.map((s) => s.total_cents));
  return Math.max(0, min - c.recommended.total_cents);
}

/** Cuántos productos gana cada tienda (mejor precio por unidad, BR-12). */
export function winsByStore(c: Comparison): Record<StoreId, number> {
  const wins = { 'el-rey': 0, 'super-99': 0, xtra: 0, 'riba-smith': 0 } as Record<StoreId, number>;
  for (const it of c.items) wins[it.best] += 1;
  return wins;
}

export function itemSpread(prices: Partial<Record<StoreId, number>>): number {
  const vals = Object.values(prices).filter((v): v is number => typeof v === 'number');
  if (vals.length < 2) return 0;
  return Math.max(...vals) - Math.min(...vals);
}
