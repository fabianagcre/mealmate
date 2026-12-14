import type { ScrapedProduct } from './normalize';

export const MAX_CHANGE = 0.4; // BR-10

export interface QualityResult {
  accepted: ScrapedProduct[];
  quarantined: (ScrapedProduct & { previous_price_cents: number })[];
}

/**
 * Control de calidad de precios (BR-10): un cambio mayor a 40 % frente al
 * último precio válido queda en cuarentena y se sigue usando el anterior.
 */
export function checkQuality(fresh: ScrapedProduct[], previous: ScrapedProduct[]): QualityResult {
  const prev = new Map(previous.map((p) => [`${p.store}:${p.external_id}`, p]));
  const accepted: ScrapedProduct[] = [];
  const quarantined: QualityResult['quarantined'] = [];
  for (const p of fresh) {
    const old = prev.get(`${p.store}:${p.external_id}`);
    if (old && Math.abs(p.price_cents - old.price_cents) / old.price_cents > MAX_CHANGE) {
      quarantined.push({ ...p, previous_price_cents: old.price_cents });
      accepted.push(old);
    } else {
      accepted.push(p);
    }
  }
  return { accepted, quarantined };
}

/** Quita duplicados por tienda y código, quedándose con la última lectura. */
export function dedupe(products: ScrapedProduct[]): ScrapedProduct[] {
  const m = new Map<string, ScrapedProduct>();
  for (const p of products) m.set(`${p.store}:${p.external_id}`, p);
  return [...m.values()];
}
