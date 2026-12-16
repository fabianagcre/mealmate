/**
 * Scraping de precios (HU-07). Uso:
 *
 *   npm run scrape                     # todas las tiendas
 *   npm run scrape -- --store super-99 # una tienda
 *   npm run scrape -- --max-pages 5    # prueba corta
 *   npm run scrape -- --renormalize    # recalcula presentaciones sin consultar las tiendas
 *
 * Escribe packages/scraper/data/prices.json, que la API lee al arrancar.
 * Guarda además el HTML de la primera página de cada categoría en
 * data/html/ para depurar los adaptadores.
 */
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { adapters, type StoreAdapter } from './adapters';
import { extractItems, extractLinks, extractProductPage, pickByKeywords, sitemapLocs, toProduct } from './extract';
import { normalizeText, parseSize, type ScrapedProduct } from './normalize';
import { checkQuality, dedupe } from './quality';
import { parseRobots, type Robots } from './robots';

const USER_AGENT = 'MealMateBot/0.1 (+https://github.com/fabianagcre/mealmate; proyecto academico UTP)';
const DELAY_MS = 2500; // BR-08: al menos 2 s entre peticiones a una misma tienda
const DATA_DIR = join(dirname(fileURLToPath(import.meta.url)), '..', 'data');
const PRICES_FILE = join(DATA_DIR, 'prices.json');

interface PricesFile {
  generated_at: string;
  stores: { id: string; name: string; prices_updated_at: string | null; products: number; pages: number; error?: string }[];
  products: ScrapedProduct[];
  quarantined: unknown[];
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

function arg(name: string): string | undefined {
  const i = process.argv.indexOf(`--${name}`);
  return i >= 0 ? process.argv[i + 1] : undefined;
}

async function fetchText(url: string): Promise<{ status: number; text: string }> {
  const res = await fetch(url, {
    headers: { 'User-Agent': USER_AGENT, Accept: 'text/html,application/xhtml+xml', 'Accept-Language': 'es-PA,es;q=0.9' },
    signal: AbortSignal.timeout(30000),
  });
  return { status: res.status, text: await res.text() };
}

async function loadRobots(a: StoreAdapter): Promise<Robots> {
  try {
    const r = await fetchText(`${a.origin}/robots.txt`);
    return parseRobots(r.status === 200 ? r.text : '', USER_AGENT);
  } catch {
    return parseRobots('', USER_AGENT);
  }
}

async function scrapeFromSitemap(a: StoreAdapter, robots: Robots, maxPages: number) {
  const now = new Date().toISOString();
  const cfg = a.sitemap!;
  const urls: string[] = [];
  const queue = [cfg.url];
  for (let i = 0; queue.length && i < 12; i++) {
    const { status, text } = await fetchText(queue.shift()!);
    if (status !== 200) continue;
    const locs = sitemapLocs(text);
    queue.push(...locs.sitemaps);
    urls.push(...locs.urls.filter((u) => a.isProductUrl(new URL(u))));
    await sleep(DELAY_MS);
  }
  const picked = pickByKeywords(urls, cfg.keywords, cfg.perKeyword).slice(0, maxPages);
  console.log(`  sitemap: ${urls.length} productos, se consultan ${picked.length} relacionados con las recetas`);
  const products: ScrapedProduct[] = [];
  await mkdir(join(DATA_DIR, 'html', a.id), { recursive: true });
  let pages = 0;
  for (const u of picked) {
    const url = new URL(u);
    if (!robots.allowed(url.pathname)) continue;
    try {
      const { status, text } = await fetchText(u);
      pages++;
      const item = status === 200 ? extractProductPage(text, u) : null;
      if (pages === 1) await writeFile(join(DATA_DIR, 'html', a.id, 'producto_ejemplo.html'), text);
      if (item) {
        products.push(toProduct(a.id, 'Supermercado', item, now));
        console.log(`  ✓ ${item.name} · $${(item.price_cents / 100).toFixed(2)}`);
      } else console.log(`  ✗ ${status} sin precio · ${url.pathname}`);
    } catch (e) {
      console.log(`  ✗ error en ${url.pathname}: ${(e as Error).message}`);
    }
    await sleep(DELAY_MS);
  }
  return { products: dedupe(products), pages, scrapedAt: now };
}

async function scrapeStore(a: StoreAdapter, maxPages: number) {
  const robots = await loadRobots(a);
  if (a.sitemap) return scrapeFromSitemap(a, robots, maxPages);
  const now = new Date().toISOString();
  const products: ScrapedProduct[] = [];
  const visited = new Set<string>();
  let pages = 0;
  let emptySaved = 0;
  await mkdir(join(DATA_DIR, 'html', a.id), { recursive: true });

  // El límite se reparte entre las categorías para que ninguna se quede sin visitar.
  const perStart = Math.max(1, Math.floor(maxPages / a.start.length));
  for (const start of a.start) {
    const queue: URL[] = [new URL(start.url)];
    let savedSample = false;
    const startPages = pages;
    while (queue.length && pages - startPages < perStart) {
      const url = queue.shift()!;
      const key = url.toString();
      if (visited.has(key)) continue;
      visited.add(key);
      if (!robots.allowed(url.pathname + url.search)) {
        console.log(`  · robots.txt no permite ${url.pathname}`);
        continue;
      }
      try {
        const { status, text } = await fetchText(key);
        pages++;
        if (status !== 200) {
          console.log(`  ✗ ${status} ${url.pathname}${url.search}`);
        } else {
          const items = extractItems(text, key, a.isProductUrl);
          products.push(...items.map((it) => toProduct(a.id, start.category, it, now)));
          console.log(`  ✓ ${items.length.toString().padStart(3)} productos · ${url.pathname}${url.search}`);
          if (!savedSample || (items.length === 0 && emptySaved < 3)) {
            if (items.length === 0 && savedSample) emptySaved++;
            const file = key.replace(/^https?:\/\/[^/]+\//, '').replace(/[^a-z0-9]+/gi, '_').slice(0, 60);
            await writeFile(join(DATA_DIR, 'html', a.id, `${file}.html`), text);
            savedSample = true;
          }
          for (const link of extractLinks(text, key)) {
            if (!visited.has(link.toString()) && a.shouldFollow(link, url)) queue.push(link);
          }
        }
      } catch (e) {
        console.log(`  ✗ error en ${url.pathname}: ${(e as Error).message}`);
      }
      await sleep(DELAY_MS);
    }
  }
  return { products: dedupe(products), pages, scrapedAt: now };
}

/** Recalcula nombre normalizado y presentación sin volver a consultar las tiendas. */
async function renormalize() {
  const file = JSON.parse(await readFile(PRICES_FILE, 'utf8')) as PricesFile;
  let fixed = 0;
  for (const p of file.products) {
    const size = parseSize(p.name);
    if (size && !p.size) fixed++;
    p.size = size;
    p.normalized_name = normalizeText(p.name);
  }
  await writeFile(PRICES_FILE, JSON.stringify(file, null, 2));
  console.log(`Presentaciones recalculadas: ${fixed} productos nuevos con presentación.`);
}

async function main() {
  if (process.argv.includes('--renormalize')) return renormalize();
  const only = arg('store');
  const maxPages = Number(arg('max-pages') ?? 0) || undefined;
  await mkdir(DATA_DIR, { recursive: true });

  let previous: PricesFile | null = null;
  try {
    previous = JSON.parse(await readFile(PRICES_FILE, 'utf8')) as PricesFile;
  } catch {
    previous = null;
  }

  const result: PricesFile = { generated_at: new Date().toISOString(), stores: [], products: [], quarantined: [] };
  for (const a of adapters) {
    const prevStore = previous?.stores.find((s) => s.id === a.id);
    const prevProducts = previous?.products.filter((p) => p.store === a.id) ?? [];
    if (only && only !== a.id) {
      if (prevStore) result.stores.push(prevStore);
      result.products.push(...prevProducts);
      continue;
    }
    console.log(`\n${a.name} (${a.origin})`);
    try {
      const { products, pages, scrapedAt } = await scrapeStore(a, a.sitemap ? a.maxPages : (maxPages ?? a.maxPages));
      if (products.length === 0) throw new Error('no se encontraron productos; revisa data/html/ y el adaptador');
      const q = checkQuality(products, prevProducts);
      result.products.push(...q.accepted);
      result.quarantined.push(...q.quarantined);
      result.stores.push({ id: a.id, name: a.name, prices_updated_at: scrapedAt, products: q.accepted.length, pages });
      const sized = q.accepted.filter((p) => p.size).length;
      console.log(`  = ${q.accepted.length} productos (${sized} con presentación), ${q.quarantined.length} en cuarentena`);
    } catch (e) {
      console.log(`  ✗ ${a.name}: ${(e as Error).message}`);
      // Se conservan los últimos precios válidos; la API los marcará desactualizados (BR-09).
      result.stores.push({ ...(prevStore ?? { id: a.id, name: a.name, prices_updated_at: null, products: 0, pages: 0 }), error: (e as Error).message });
      result.products.push(...prevProducts);
    }
  }
  await writeFile(PRICES_FILE, JSON.stringify(result, null, 2));
  console.log(`\nListo: ${result.products.length} productos en ${PRICES_FILE}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
