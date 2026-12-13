import * as cheerio from 'cheerio';
import type { AnyNode } from 'domhandler';
import { normalizeText, parsePriceCents, parseSize, type ScrapedProduct } from './normalize';

export interface RawItem {
  name: string;
  url: string;
  price_cents: number;
  regular_price_cents: number | null;
  image_url?: string | null;
}

function absolute(src: string | undefined, base: string): string | null {
  if (!src || src.startsWith('data:')) return null;
  try {
    return new URL(src, base).toString();
  } catch {
    return null;
  }
}

const PRICE_RE = /(?:B\/\.|\$|USD)\s?\d{1,3}(?:[.,]\d{3})*[.,]\d{2}/g;

function pricesIn(text: string): number[] {
  return [...text.replace(/\s+/g, ' ').matchAll(PRICE_RE)].map((m) => parsePriceCents(m[0])).filter((p): p is number => p !== null);
}

const BADGES = /^(oferta|nuevo|agotado|promo(cion)?|descuento|-?\d+ ?%)$/i;

/**
 * Estrategia 1: listados de Magento 2 (Super 99).
 * Cada producto es un `.product-item` con el enlace `.product-item-link`
 * y el precio en `data-price-amount`.
 */
function fromMagento($: cheerio.CheerioAPI, base: string): RawItem[] {
  const out: RawItem[] = [];
  $('.product-item').each((_, el) => {
    const item = $(el);
    const link = item.find('a.product-item-link').first();
    const name = (link.text() || item.find('.product-item-name').text()).trim();
    const href = link.attr('href') ?? item.find('a').first().attr('href');
    const finalAmount = item.find('[data-price-type="finalPrice"]').first().attr('data-price-amount');
    const oldAmount = item.find('[data-price-type="oldPrice"]').first().attr('data-price-amount');
    // Super 99 no usa data-price-amount: el precio va como texto ("Precio/Unidad $1.65").
    const textPrices = pricesIn(item.find('.product-item-details').text() || item.text());
    const price = finalAmount
      ? Math.round(Number(finalAmount) * 100)
      : (parsePriceCents(item.find('.price').first().text()) ?? (textPrices.length ? Math.min(...textPrices) : null));
    if (!name || !href || !price) return;
    const textMax = textPrices.length ? Math.max(...textPrices) : null;
    const regular = oldAmount ? Math.round(Number(oldAmount) * 100) : textMax && textMax > price ? textMax : null;
    const img = item.find('img.product-image-photo, img').first();
    out.push({
      name,
      url: new URL(href, base).toString(),
      price_cents: price,
      regular_price_cents: regular && regular > price ? regular : null,
      image_url: absolute(img.attr('data-src') ?? img.attr('src'), base),
    });
  });
  return out;
}

/** Estrategia 2: datos estructurados JSON-LD (`Product` o `ItemList`). */
function fromJsonLd($: cheerio.CheerioAPI, base: string): RawItem[] {
  const out: RawItem[] = [];
  const visit = (node: unknown): void => {
    if (!node || typeof node !== 'object') return;
    if (Array.isArray(node)) return node.forEach(visit);
    const o = node as Record<string, unknown>;
    if (o['@type'] === 'Product' && typeof o.name === 'string') {
      const offers = (Array.isArray(o.offers) ? o.offers[0] : o.offers) as Record<string, unknown> | undefined;
      const price = offers?.price ?? offers?.lowPrice;
      const cents = price !== undefined ? Math.round(Number(price) * 100) : null;
      const url = typeof o.url === 'string' ? o.url : typeof offers?.url === 'string' ? (offers.url as string) : null;
      const image = Array.isArray(o.image) ? o.image[0] : o.image;
      if (cents && url)
        out.push({ name: o.name, url: new URL(url, base).toString(), price_cents: cents, regular_price_cents: null, image_url: absolute(typeof image === 'string' ? image : undefined, base) });
    }
    Object.values(o).forEach(visit);
  };
  $('script[type="application/ld+json"]').each((_, el) => {
    try {
      visit(JSON.parse($(el).text()));
    } catch {
      // JSON-LD mal formado: se ignora.
    }
  });
  return out;
}

/**
 * Estrategia 3 (genérica, Riba Smith y otras): cada enlace a un producto
 * se asocia al contenedor más cercano que tenga un precio.
 */
function fromHeuristic($: cheerio.CheerioAPI, base: string, isProductUrl: (u: URL) => boolean): RawItem[] {
  const seen = new Map<string, RawItem>();
  $('a[href]').each((_, a) => {
    let url: URL;
    try {
      url = new URL($(a).attr('href')!, base);
    } catch {
      return;
    }
    if (!isProductUrl(url)) return;
    const key = url.origin + url.pathname;
    if (seen.has(key)) return;
    let node: cheerio.Cheerio<AnyNode> = $(a);
    for (let depth = 0; depth < 6 && node.length; depth++) {
      const prices = pricesIn(node.text());
      const productLinks = new Set(
        node
          .find('a[href]')
          .toArray()
          .map((x) => {
            try {
              const u = new URL($(x).attr('href')!, base);
              return isProductUrl(u) ? u.pathname : null;
            } catch {
              return null;
            }
          })
          .filter(Boolean),
      );
      if (productLinks.size > 1) break; // subimos demasiado: ya es la grilla
      if (prices.length) {
        // El nombre completo (con la presentación) suele estar en el título de la tarjeta,
        // no en el enlace de la imagen, que a veces solo trae una etiqueta como "OFERTA".
        const candidates = [
          node.find('h2, h3, h4, [class*="name"], [class*="nombre"]').first().text(),
          $(a).attr('title'),
          $(a).text(),
          node.find('img[alt]').first().attr('alt'),
        ].map((s) => (s ?? '').replace(/\s+/g, ' ').trim());
        const name = candidates.find((s) => s && !BADGES.test(s) && pricesIn(s).length === 0);
        if (!name) break;
        const current = Math.min(...prices);
        const max = Math.max(...prices);
        const img = node.find('img').first();
        seen.set(key, { name, url: key, price_cents: current, regular_price_cents: max > current ? max : null, image_url: absolute(img.attr('src'), base) });
        break;
      }
      node = node.parent();
    }
  });
  return [...seen.values()];
}

export function extractItems(html: string, pageUrl: string, isProductUrl: (u: URL) => boolean): RawItem[] {
  const $ = cheerio.load(html);
  $('style, script, noscript, svg').remove();
  for (const strategy of [() => fromMagento($, pageUrl), () => fromJsonLd($, pageUrl), () => fromHeuristic($, pageUrl, isProductUrl)]) {
    const items = strategy();
    if (items.length) return items;
  }
  return [];
}

/** Enlaces internos de la página, para seguir subcategorías y paginación. */
export function extractLinks(html: string, pageUrl: string): URL[] {
  const $ = cheerio.load(html);
  const out: URL[] = [];
  $('a[href]').each((_, a) => {
    try {
      const u = new URL($(a).attr('href')!, pageUrl);
      u.hash = '';
      out.push(u);
    } catch {
      // enlace inválido
    }
  });
  return out;
}

export function toProduct(store: string, category: string, item: RawItem, scrapedAt: string): ScrapedProduct {
  const path = new URL(item.url).pathname;
  return {
    store,
    external_id: path.split('/').filter(Boolean).pop() ?? path,
    name: item.name,
    normalized_name: normalizeText(item.name),
    url: item.url,
    image_url: item.image_url ?? null,
    price_cents: item.price_cents,
    regular_price_cents: item.regular_price_cents,
    on_sale: item.regular_price_cents !== null,
    size: parseSize(item.name),
    category,
    scraped_at: scrapedAt,
  };
}

/**
 * Página de un producto (Super 99): nombre del título o de og:title y precio de
 * los metadatos `product:price:amount`, de JSON-LD o del primer precio visible.
 */
export function extractProductPage(html: string, pageUrl: string): RawItem | null {
  const $ = cheerio.load(html);
  const ld = fromJsonLd($, pageUrl)[0];
  if (ld) return { ...ld, url: pageUrl };
  $('style, script, noscript, svg').remove();
  const name = ($('h1').first().text() || $('meta[property="og:title"]').attr('content') || '').replace(/\s+/g, ' ').trim();
  const meta = $('meta[property="product:price:amount"]').attr('content') ?? $('[itemprop="price"]').attr('content');
  const amount = $('[data-price-type="finalPrice"]').first().attr('data-price-amount');
  const main = $('.product-info-main, .product-info-price, main').first();
  const textPrices = pricesIn((main.length ? main : $('body')).text());
  const price = meta ? Math.round(Number(meta) * 100) : amount ? Math.round(Number(amount) * 100) : textPrices[0] ?? null;
  if (!name || !price) return null;
  const old = $('[data-price-type="oldPrice"]').first().attr('data-price-amount');
  const regular = old ? Math.round(Number(old) * 100) : null;
  const image = absolute($('meta[property="og:image"]').attr('content') ?? $('img.gallery-placeholder__image, .product.media img').first().attr('src'), pageUrl);
  return { name, url: pageUrl, price_cents: price, regular_price_cents: regular && regular > price ? regular : null, image_url: image };
}

/** URL de un sitemap (o de un índice de sitemaps). */
export function sitemapLocs(xml: string): { sitemaps: string[]; urls: string[] } {
  const $ = cheerio.load(xml, { xml: true });
  return {
    sitemaps: $('sitemap > loc').toArray().map((e) => $(e).text().trim()),
    urls: $('url > loc').toArray().map((e) => $(e).text().trim()),
  };
}

/** Elige hasta `perKeyword` productos por palabra clave, prefiriendo los nombres más cortos (más genéricos). */
export function pickByKeywords(urls: string[], keywords: string[], perKeyword: number): string[] {
  const chosen = new Set<string>();
  for (const k of keywords) {
    const re = new RegExp(`(^|-)${k.replace(/-$/, '')}(-|$)`);
    const slug = (u: string) => new URL(u).pathname.replace(/^\/\d+-/, '').replace(/\.html$/, '');
    // Primero los que empiezan con el ingrediente ("arroz-5-lb" antes que "galletas-de-arroz"), luego los más cortos.
    const score = (u: string) => (slug(u).search(re) <= 0 ? 0 : 1000) + u.length;
    urls
      .filter((u) => re.test(slug(u)))
      .sort((a, b) => score(a) - score(b))
      .slice(0, perKeyword)
      .forEach((u) => chosen.add(u));
  }
  return [...chosen];
}
