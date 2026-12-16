import { readFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export interface Product {
  store: string;
  name: string;
  normalized_name?: string;
  url: string;
  price_cents: number;
  regular_price_cents?: number | null;
  on_sale?: boolean;
  size?: { amount: number; unit: string } | null;
  category?: string;
  scraped_at: string;
}

const here = dirname(fileURLToPath(import.meta.url));
export const DEFAULT_PRICES_FILE = resolve(here, '../../scraper/data/prices.json');

/** Lee los precios que dejó el scraper. No inventa precios (BR-16): si no hay archivo, lo dice. */
export async function loadProducts(file = process.env.PRICES_FILE ?? DEFAULT_PRICES_FILE): Promise<{ generated_at?: string; products: Product[] }> {
  let raw: string;
  try {
    raw = await readFile(file, 'utf8');
  } catch {
    throw new Error(`No hay precios todavía (${file}). Corre "npm run scrape" para traerlos de Super 99 y Riba Smith.`);
  }
  const data = JSON.parse(raw) as { generated_at?: string; products?: Product[] };
  return { generated_at: data.generated_at, products: data.products ?? [] };
}

const fold = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '');

/** Busca productos cuyo nombre contenga todas las palabras, del más barato al más caro. */
export function searchProducts(products: Product[], text: string, store?: string, limit = 10): Product[] {
  const words = fold(text).split(/\s+/).filter(Boolean);
  return products
    .filter((p) => !store || p.store === store)
    .filter((p) => {
      const name = fold(`${p.name} ${p.normalized_name ?? ''}`);
      return words.every((w) => name.includes(w));
    })
    .sort((a, b) => a.price_cents - b.price_cents)
    .slice(0, limit);
}
