import { INGREDIENTS, type Ingredient } from './ingredients';
import { matchesPhrase, normalizeText, tokens } from './text';

/** Producto tal como lo escribe packages/scraper en prices.json. */
export interface ScrapedProduct {
  store: string;
  external_id: string;
  name: string;
  url: string;
  image_url?: string | null;
  price_cents: number;
  regular_price_cents: number | null;
  on_sale: boolean;
  size: { amount: number; unit: 'g' | 'ml' | 'unit' } | null;
  category: string;
  scraped_at: string;
}

export interface PricesFile {
  generated_at: string;
  stores: { id: string; name: string; prices_updated_at: string | null; products: number; error?: string }[];
  products: ScrapedProduct[];
}

export const STALE_MS = 48 * 3600 * 1000; // BR-09
export const REFERENCE_STORE = 'referencia';

export interface Offer {
  store: string;
  product_name: string;
  url: string | null;
  image_url?: string | null;
  pack_amount: number;
  pack_label: string;
  price_cents: number;
  on_sale: boolean;
  scraped_at: string | null;
  reference: boolean;
  /** Se vende a granel ("por kilo"): se paga el peso que se pide, no un paquete entero. */
  bulk?: boolean;
}

/**
 * Foto del producto. Si el scraper no la guardó, se arma con el código del
 * producto, que es como la nombran las dos tiendas.
 */
export function productImage(p: Pick<ScrapedProduct, 'store' | 'url' | 'image_url'>): string | null {
  if (p.image_url) return p.image_url;
  try {
    const path = new URL(p.url).pathname;
    if (p.store === 'riba-smith') {
      const id = path.match(/-(\d+)$/)?.[1];
      return id ? `https://imgrs.eresmasrs.com/imgrs/${id}.jpg` : null;
    }
    if (p.store === 'super-99') {
      const sku = path.match(/^\/(\d{5,})-/)?.[1];
      return sku ? `https://www.super99.com/media/catalog/product/${sku[0]}/${sku[1]}/${sku}.png?quality=80&fit=bounds&height=180&width=180&canvas=180:180&format=jpeg` : null;
    }
  } catch {
    return null;
  }
  return null;
}

const BULK_RE = /\b(por|precio por) (kilo|kilogramo|kg|libra|lb)\b|\bkilo\b/;
/** A granel se pide en cuartos de kilo (o de libra). */
const BULK_STEP = 0.25;

export function isStale(scrapedAt: string | null, now = Date.now()): boolean {
  return scrapedAt !== null && now - new Date(scrapedAt).getTime() > STALE_MS;
}

export function unitPriceOf(o: Offer): number {
  return o.price_cents / o.pack_amount;
}

/** BR-11: paquetes necesarios, redondeando hacia arriba a la presentación de la tienda. */
export function packsFor(needed: number, o: Offer): number {
  if (o.bulk) return Math.max(BULK_STEP, Math.ceil(needed / o.pack_amount / BULK_STEP - 1e-9) * BULK_STEP);
  return Math.max(1, Math.ceil(needed / o.pack_amount - 1e-9));
}

export function costFor(needed: number, o: Offer): number {
  return Math.round(packsFor(needed, o) * o.price_cents);
}

export function formatAmount(amount: number, unit: Ingredient['unit']): string {
  if (unit === 'unit') return `${Math.round(amount)} ${Math.round(amount) === 1 ? 'unidad' : 'unidades'}`;
  if (unit === 'ml') return amount >= 1000 ? `${+(amount / 1000).toFixed(2)} L` : `${Math.round(amount)} ml`;
  if (amount >= 1000) return `${+(amount / 1000).toFixed(2)} kg`;
  return `${Math.round(amount)} g`;
}

function matches(ing: Ingredient, p: ScrapedProduct): boolean {
  if (!p.size || p.size.unit !== ing.unit || p.size.amount <= 0) return false;
  if (ing.minAmount && p.size.amount < ing.minAmount) return false;
  const t = tokens(p.name);
  if (!ing.match.some((m) => matchesPhrase(t, m))) return false;
  if (ing.exclude?.some((x) => matchesPhrase(t, x))) return false;
  return true;
}

/**
 * Índice de ofertas: para cada ingrediente y tienda, los productos que
 * coinciden ordenados por precio por unidad base (BR-12).
 */
export class PriceIndex {
  readonly offers = new Map<string, Map<string, Offer[]>>();
  readonly stores: string[];

  constructor(readonly file: PricesFile | null) {
    const products = file?.products ?? [];
    this.stores = (file?.stores ?? []).filter((s) => s.products > 0).map((s) => s.id);
    for (const ing of INGREDIENTS) {
      const byStore = new Map<string, Offer[]>();
      for (const p of products) {
        if (!matches(ing, p)) continue;
        const list = byStore.get(p.store) ?? [];
        list.push({
          store: p.store,
          product_name: p.name,
          url: p.url,
          image_url: productImage(p),
          pack_amount: p.size!.amount,
          pack_label: formatAmount(p.size!.amount, ing.unit),
          price_cents: p.price_cents,
          on_sale: p.on_sale,
          scraped_at: p.scraped_at,
          reference: false,
          bulk: BULK_RE.test(normalizeText(p.name)),
        });
        byStore.set(p.store, list);
      }
      for (const list of byStore.values()) list.sort((a, b) => unitPriceOf(a) - unitPriceOf(b));
      this.offers.set(ing.key, byStore);
    }
  }

  reference(ing: Ingredient): Offer {
    return {
      store: REFERENCE_STORE,
      product_name: `${ing.name} (precio de referencia)`,
      url: null,
      pack_amount: ing.ref.amount,
      pack_label: ing.ref.label,
      price_cents: ing.ref.price_cents,
      on_sale: false,
      scraped_at: null,
      reference: true,
    };
  }

  /** Mejor oferta de una tienda para la cantidad pedida (menor costo total con el redondeo de BR-11). */
  bestInStore(ing: Ingredient, store: string, needed: number): Offer | null {
    const list = this.offers.get(ing.key)?.get(store);
    if (!list?.length) return null;
    return list.slice(0, 8).reduce((best, o) => (costFor(needed, o) < costFor(needed, best) ? o : best));
  }

  /** Recomendación entre todas las tiendas (BR-12); sin precio en línea, usa la referencia. */
  best(ing: Ingredient, needed: number): Offer {
    const candidates = this.stores.map((s) => this.bestInStore(ing, s, needed)).filter((o): o is Offer => o !== null);
    if (!candidates.length) return this.reference(ing);
    return candidates.reduce((best, o) => (costFor(needed, o) < costFor(needed, best) ? o : best));
  }

  /** Costo por unidad base para estimar el costo por porción (BR-14). */
  unitCost(ing: Ingredient): number {
    const candidates = this.stores.flatMap((s) => this.offers.get(ing.key)?.get(s)?.[0] ?? []);
    const pool = candidates.length ? candidates : [this.reference(ing)];
    return Math.min(...pool.map(unitPriceOf));
  }

  coverage(): { ingredient: string; stores: string[] }[] {
    return INGREDIENTS.map((i) => ({ ingredient: i.key, stores: [...(this.offers.get(i.key)?.keys() ?? [])] }));
  }
}
