/**
 * Normalizador de productos (issue #7).
 * Convierte el texto de cada supermercado en una forma común:
 * nombre en minúsculas sin acentos, presentación en unidades base (g, ml o unidades)
 * y precio en centavos.
 */

export type BaseUnit = 'g' | 'ml' | 'unit';

export interface Size {
  amount: number;
  unit: BaseUnit;
}

export function normalizeText(s: string): string {
  return s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9.,/ ]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/** "$1,234.50" o "1.234,50" → 123450 */
export function parsePriceCents(text: string): number | null {
  const m = text.replace(/\s/g, '').match(/(\d{1,3}(?:[.,]\d{3})*|\d+)(?:[.,](\d{1,2}))?/);
  if (!m) return null;
  const whole = Number(m[1]!.replace(/[.,]/g, ''));
  const frac = m[2] ? Number(m[2].padEnd(2, '0')) : 0;
  const cents = whole * 100 + frac;
  return Number.isFinite(cents) && cents > 0 ? cents : null;
}

const UNIT_FACTORS: [RegExp, BaseUnit, number][] = [
  [/^(kg|kgs|kilo|kilos|kilogramos?)$/, 'g', 1000],
  [/^(g|gr|grs|gramos?)$/, 'g', 1],
  [/^(lb|lbs|libras?)$/, 'g', 453.592],
  [/^(oz|onzas?)$/, 'g', 28.3495],
  [/^(l|lt|lts|litros?)$/, 'ml', 1000],
  [/^(ml|mls|mililitros?)$/, 'ml', 1],
  [/^(gal|galon|galones)$/, 'ml', 3785.41],
  [/^(fl ?oz)$/, 'ml', 29.5735],
  [/^(u|un|und|unds|unid|unidad|unidades|pza|piezas?|uds?)$/, 'unit', 1],
];

function unitOf(token: string): [BaseUnit, number] | null {
  for (const [re, unit, f] of UNIT_FACTORS) if (re.test(token)) return [unit, f];
  return null;
}

/**
 * Extrae la presentación del nombre del producto.
 * Ejemplos: "ARROZ ESPECIAL 5 LBS" → 2268 g · "Guandú Lata 425g" → 425 g ·
 * "Huevos Medianos 12 Unidades" → 12 unit · "Bebida 3 x 1 L" → 3000 ml · "docena" → 12 unit
 */
export function parseSize(name: string): Size | null {
  const n = normalizeText(name).replace(/(\d),(\d)/g, '$1.$2');
  const multi = n.match(/(\d+)\s*(?:x|pack de|paquete de)\s*(\d+(?:\.\d+)?)\s*(fl oz|[a-z]+)\b/);
  if (multi) {
    const u = unitOf(multi[3]!);
    if (u) return { amount: round(Number(multi[1]) * Number(multi[2]) * u[1]), unit: u[0] };
  }
  const re = /(\d+(?:\.\d+)?)\s*(fl oz|[a-z]+)\b/g;
  let found: Size | null = null;
  for (const m of n.matchAll(re)) {
    const u = unitOf(m[2]!);
    if (u) found = { amount: round(Number(m[1]) * u[1]), unit: u[0] };
  }
  if (found) return found;
  // Frutas, verduras y carnes a granel: "Papa Importada por Kilo", "Ñame por libra".
  if (/\bpor (kilo|kg|kilogramo)\b/.test(n)) return { amount: 1000, unit: 'g' };
  if (/\bpor (libra|lb)\b/.test(n)) return { amount: 453.59, unit: 'g' };
  if (/\bkilo\b/.test(n)) return { amount: 1000, unit: 'g' };
  if (/\bdocena\b/.test(n)) return { amount: 12, unit: 'unit' };
  if (/\bmedia docena\b/.test(n)) return { amount: 6, unit: 'unit' };
  return null;
}

function round(x: number) {
  return Math.round(x * 100) / 100;
}

/** Centavos por unidad base (por gramo, ml o unidad). */
export function unitPrice(priceCents: number, size: Size): number {
  return priceCents / size.amount;
}

export interface ScrapedProduct {
  store: string;
  external_id: string;
  name: string;
  normalized_name: string;
  url: string;
  image_url: string | null;
  price_cents: number;
  regular_price_cents: number | null;
  on_sale: boolean;
  size: Size | null;
  category: string;
  scraped_at: string;
}
