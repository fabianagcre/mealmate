import { describe, expect, it } from 'vitest';
import { ribaSmith, super99 } from './adapters';
import { extractItems, extractProductPage, pickByKeywords, sitemapLocs, toProduct } from './extract';
import { normalizeText, parsePriceCents, parseSize } from './normalize';
import { checkQuality } from './quality';
import { parseRobots } from './robots';

describe('normalizador', () => {
  it('quita acentos y mayúsculas', () => {
    expect(normalizeText('ÑAME  Fresco, Libra')).toBe('name fresco, libra');
  });

  it('lee precios en dólares', () => {
    expect(parsePriceCents('$2.43')).toBe(243);
    expect(parsePriceCents('B/. 1,234.50')).toBe(123450);
    expect(parsePriceCents('gratis')).toBeNull();
  });

  it.each([
    ['ARROZ ESPECIAL 5 LBS PELIN 5 LBS', { amount: 2267.96, unit: 'g' }],
    ['Guandú Del Monte Lata 425g', { amount: 425, unit: 'g' }],
    ['Melo Huevos Medianos 12 Unidades', { amount: 12, unit: 'unit' }],
    ['Borges Aceite de Oliva Extra Virgen 1L', { amount: 1000, unit: 'ml' }],
    ['POROTOS ROJOS 16 OZ', { amount: 453.59, unit: 'g' }],
    ['Bebida de almendra 3 x 1 L', { amount: 3000, unit: 'ml' }],
    ['HARINA MAIZ BLANCA 1KG', { amount: 1000, unit: 'g' }],
    ['Huevos blancos docena', { amount: 12, unit: 'unit' }],
    ['Papa Importada por Kilo', { amount: 1000, unit: 'g' }],
    ['NAME DIAMANTE KILO', { amount: 1000, unit: 'g' }],
    ['Ñame Baboso por libra', { amount: 453.59, unit: 'g' }],
  ])('presentación de "%s"', (name, size) => {
    expect(parseSize(name)).toEqual(size);
  });

  it('devuelve null si no hay presentación', () => {
    expect(parseSize('Culantro fresco')).toBeNull();
  });
});

describe('extracción', () => {
  it('lee un listado de Magento (Super 99)', () => {
    const html = `
      <ol class="products list items product-items">
        <li class="item product product-item">
          <a class="product-item-photo" href="https://www.super99.com/20041610-melo-huevos-medianos-12-unidades"></a>
          <strong class="product-item-name"><a class="product-item-link" href="https://www.super99.com/20041610-melo-huevos-medianos-12-unidades">Melo Huevos Medianos 12 Unidades</a></strong>
          <span data-price-type="finalPrice" data-price-amount="2.43"><span class="price">$2.43</span></span>
        </li>
        <li class="item product product-item">
          <strong class="product-item-name"><a class="product-item-link" href="/20011111-arroz-10-lb">Arroz 10 lb</a></strong>
          <span data-price-type="finalPrice" data-price-amount="6.49"></span>
          <span data-price-type="oldPrice" data-price-amount="7.25"></span>
        </li>
      </ol>`;
    const items = extractItems(html, 'https://www.super99.com/despensa', super99.isProductUrl);
    expect(items).toHaveLength(2);
    expect(items[0]).toMatchObject({ name: 'Melo Huevos Medianos 12 Unidades', price_cents: 243, regular_price_cents: null });
    expect(items[1]).toMatchObject({ url: 'https://www.super99.com/20011111-arroz-10-lb', price_cents: 649, regular_price_cents: 725 });
  });

  it('lee la estructura real de Super 99 (precio como texto)', () => {
    const html = `<ol class="product-items widget-product-grid"><li class="product-item"><div class="product-item-info">
      <a href="https://www.super99.com/20041610-dm-guandu-c-coco-lata-15-oz" class="product-item-photo"><img alt="DM GUANDU C COCO LATA 15 OZ"/>
      <style>.product-image-container-42690 { width: 180px; }</style></a>
      <div class="product-item-details"><strong class="product-item-name"><a href="https://www.super99.com/20041610-dm-guandu-c-coco-lata-15-oz" class="product-item-link">DM GUANDU C COCO LATA 15 OZ</a></strong>
      <span class="unit-measure">Precio/Unidad</span> $1.65 </div></div></li></ol>`;
    const items = extractItems(html, 'https://www.super99.com/despensa', super99.isProductUrl);
    expect(items).toEqual([
      { name: 'DM GUANDU C COCO LATA 15 OZ', url: 'https://www.super99.com/20041610-dm-guandu-c-coco-lata-15-oz', price_cents: 165, regular_price_cents: null, image_url: null },
    ]);
  });

  it('lee la estructura real de Riba Smith (nombre en el h3, etiqueta OFERTA en la imagen)', () => {
    const html = `<div class="grid">
      <div class="group"><div><a class="block" href="/producto/lentejas-23278"><img alt="LENTEJAS" src="https://imgrs.eresmasrs.com/imgrs/23278.jpg"/></a>
        <div><p>CAMELLIA</p><a href="/producto/lentejas-23278"><h3>LENTEJAS 1 LBS</h3></a><p>$<!-- -->1.49</p></div></div>
        <button>Agregar</button></div>
      <div class="group"><div><a class="block" href="/producto/aceite-girasol-clasico-67241"><span>OFERTA</span><img alt="ACEITE GIRASOL"/></a>
        <div><a href="/producto/aceite-girasol-clasico-67241"><h3>ACEITE GIRASOL CLASICO 1 LT</h3></a><p>$4.50</p><p>$3.92</p></div></div></div>
    </div>`;
    const items = extractItems(html, 'https://www.ribasmith.com/dep_product/despensa-2', ribaSmith.isProductUrl);
    expect(items[0]!.image_url).toBe('https://imgrs.eresmasrs.com/imgrs/23278.jpg');
    expect(items.map((i) => [i.name, i.price_cents, i.regular_price_cents])).toEqual([
      ['LENTEJAS 1 LBS', 149, null],
      ['ACEITE GIRASOL CLASICO 1 LT', 392, 450],
    ]);
  });

  it('lee una grilla genérica (Riba Smith)', () => {
    const html = `
      <div class="grid">
        <div class="card"><a href="/producto/lentejas-1-lbs-123?bodega=114100500"><img alt="LENTEJAS 1 LBS"></a>
          <a href="/producto/lentejas-1-lbs-123?bodega=114100500">LENTEJAS 1 LBS</a><span>$1.49</span></div>
        <div class="card"><a href="/producto/arroz-especial-2-kg-456">ARROZ ESPECIAL 2 KG</a>
          <del>$4.10</del> <b>$3.77</b></div>
      </div>`;
    const items = extractItems(html, 'https://www.ribasmith.com/dep_product/despensa-2', ribaSmith.isProductUrl);
    expect(items).toEqual([
      { name: 'LENTEJAS 1 LBS', url: 'https://www.ribasmith.com/producto/lentejas-1-lbs-123', price_cents: 149, regular_price_cents: null, image_url: null },
      { name: 'ARROZ ESPECIAL 2 KG', url: 'https://www.ribasmith.com/producto/arroz-especial-2-kg-456', price_cents: 377, regular_price_cents: 410, image_url: null },
    ]);
    const p = toProduct('riba-smith', 'Despensa', items[1]!, '2026-12-13T00:00:00Z');
    expect(p).toMatchObject({ external_id: 'arroz-especial-2-kg-456', on_sale: true, size: { amount: 2000, unit: 'g' } });
  });

  it('solo sigue enlaces permitidos', () => {
    const from = new URL('https://www.ribasmith.com/dep_product/despensa-2?bodega=114100500');
    expect(ribaSmith.shouldFollow(new URL('https://www.ribasmith.com/dep_product/despensa-2?bodega=114100500&page=2'), from)).toBe(true);
    expect(ribaSmith.shouldFollow(new URL('https://www.ribasmith.com/search?q=arroz'), from)).toBe(false);
    const s = new URL('https://www.super99.com/despensa');
    expect(super99.shouldFollow(new URL('https://www.super99.com/despensa/granos?p=2'), s)).toBe(true);
    expect(super99.shouldFollow(new URL('https://www.super99.com/catalogsearch/result/?q=arroz'), s)).toBe(false);
  });
});

describe('robots.txt (BR-08)', () => {
  const robots = parseRobots(
    'User-agent: *\nDisallow: /search\nDisallow: /catalog\nAllow: /catalog/public\n\nUser-agent: GPTBot\nDisallow: /',
    'MealMateBot/0.1',
  );
  it('respeta Disallow y la regla más específica', () => {
    expect(robots.allowed('/search?q=x')).toBe(false);
    expect(robots.allowed('/catalogsearch/result')).toBe(false);
    expect(robots.allowed('/catalog/public/x')).toBe(true);
    expect(robots.allowed('/despensa')).toBe(true);
  });
});

describe('control de calidad (BR-10)', () => {
  const base = toProduct('super-99', 'Despensa', { name: 'Arroz 5 lb', url: 'https://www.super99.com/1-arroz', price_cents: 400, regular_price_cents: null }, 'x');
  it('acepta cambios de hasta 40 %', () => {
    const r = checkQuality([{ ...base, price_cents: 520 }], [base]);
    expect(r.quarantined).toHaveLength(0);
    expect(r.accepted[0]!.price_cents).toBe(520);
  });
  it('pone en cuarentena cambios mayores y conserva el precio anterior', () => {
    const r = checkQuality([{ ...base, price_cents: 900 }], [base]);
    expect(r.quarantined[0]!.previous_price_cents).toBe(400);
    expect(r.accepted[0]!.price_cents).toBe(400);
  });
});

describe('sitemap (Super 99)', () => {
  it('lee índices y URL', () => {
    const idx = sitemapLocs('<?xml version="1.0"?><sitemapindex><sitemap><loc>https://x/s1.xml</loc></sitemap></sitemapindex>');
    expect(idx.sitemaps).toEqual(['https://x/s1.xml']);
    const set = sitemapLocs('<urlset><url><loc>https://www.super99.com/20041610-arroz-10-lb</loc></url></urlset>');
    expect(set.urls).toEqual(['https://www.super99.com/20041610-arroz-10-lb']);
  });

  it('elige productos por ingrediente, los de nombre más corto primero', () => {
    const urls = [
      'https://www.super99.com/1001-arroz-especial-super-99-10-lb',
      'https://www.super99.com/1002-arroz-5-lb',
      'https://www.super99.com/1003-galletas-de-arroz-chocolate',
      'https://www.super99.com/1004-sal-refinada-1-kg',
      'https://www.super99.com/1005-salsa-de-tomate',
    ];
    expect(pickByKeywords(urls, ['arroz'], 2)).toEqual([urls[1], urls[0]]);
    expect(pickByKeywords(urls, ['sal-'], 5)).toEqual([urls[3]]);
  });

  it('lee la página de un producto', () => {
    const html = `<html><head><meta property="og:image" content="https://www.super99.com/media/catalog/product/1/0/1002.png"><meta property="og:title" content="Arroz 5 lb"><meta property="product:price:amount" content="3.49"></head>
      <body><h1 class="page-title"><span>Arroz Especial 5 lb</span></h1><div class="product-info-main"><span class="price">$3.49</span></div></body></html>`;
    expect(extractProductPage(html, 'https://www.super99.com/1002-arroz-5-lb')).toEqual({
      name: 'Arroz Especial 5 lb', url: 'https://www.super99.com/1002-arroz-5-lb', price_cents: 349, regular_price_cents: null,
      image_url: 'https://www.super99.com/media/catalog/product/1/0/1002.png',
    });
  });
});
