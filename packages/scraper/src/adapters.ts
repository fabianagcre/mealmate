/**
 * Adaptadores por supermercado. Cada uno dice dónde empezar, qué URL es un
 * producto y qué enlaces seguir (subcategorías y páginas siguientes).
 * Para agregar o reparar uno, sigue la skill `new-store-adapter`.
 */

export interface StoreAdapter {
  id: string;
  name: string;
  origin: string;
  /** Categorías de alimentos de partida, con su nombre para la lista de compras. */
  start: { url: string; category: string }[];
  isProductUrl: (u: URL) => boolean;
  shouldFollow: (u: URL, from: URL) => boolean;
  maxPages: number;
  /**
   * Si la tienda arma sus listados con JavaScript, se usa su sitemap: se toman
   * las URL de productos cuyo nombre coincide con algún ingrediente de las recetas.
   */
  sitemap?: { url: string; keywords: string[]; perKeyword: number };
}

/** Palabras de los ingredientes del catálogo de la API, tal como aparecen en las URL. */
export const INGREDIENT_KEYWORDS = [
  'arroz', 'lenteja', 'frijol', 'poroto', 'garbanzo', 'avena', 'spaghetti', 'pasta', 'coditos', 'harina-de-maiz', 'harina-maiz',
  'pan-molde', 'pan-blanco', 'pan-integral', 'huevo', 'pollo', 'muslo', 'pechuga', 'carne-molida', 'molida', 'atun', 'tuna', 'leche',
  'queso', 'aceite', 'cebolla', 'tomate', 'papa', 'platano', 'guineo', 'banano', 'name', 'yuca', 'zanahoria', 'repollo', 'pimenton',
  'ajo', 'culantro', 'limon', 'sal-', 'azucar', 'pepino', 'maiz', 'guisante', 'arveja', 'espinaca', 'mantequilla',
];

const FOOD_SECTIONS = /(despensa|lacteos|huevos|carnes|embutidos|frutas|verduras|productos-frescos|panes|panaderia|congelado|refrigerado|granos|maiz|mariscos|pescado)/;

export const super99: StoreAdapter = {
  id: 'super-99',
  name: 'Super 99',
  origin: 'https://www.super99.com',
  start: [
    // Primero las subcategorías que usan las recetas; luego las secciones completas.
    { url: 'https://www.super99.com/despensa/arroz', category: 'Granos' },
    { url: 'https://www.super99.com/despensa/frijoles-y-otros-granos', category: 'Granos' },
    { url: 'https://www.super99.com/despensa/pastas', category: 'Granos' },
    { url: 'https://www.super99.com/despensa/aceites-y-vinagres/aceites', category: 'Despensa' },
    { url: 'https://www.super99.com/despensa/enlatados-y-conservas/tuna-pescados-y-mariscos-en-conserva', category: 'Despensa' },
    { url: 'https://www.super99.com/despensa/enlatados-y-conservas/vegetales-en-conserva', category: 'Despensa' },
    { url: 'https://www.super99.com/despensa/cereales/avenas-y-cremas', category: 'Granos' },
    { url: 'https://www.super99.com/despensa/azucar-y-endulzantes', category: 'Despensa' },
    { url: 'https://www.super99.com/despensa', category: 'Despensa' },
    { url: 'https://www.super99.com/lacteos-y-huevos', category: 'Lácteos y huevos' },
    { url: 'https://www.super99.com/productos-frescos', category: 'Frescos' },
    { url: 'https://www.super99.com/panes-dulces', category: 'Panadería' },
  ],
  // Magento: los productos cuelgan de la raíz y empiezan con su código, p. ej. /20041610-dm-guandu-lata
  isProductUrl: (u) => u.hostname.endsWith('super99.com') && /^\/\d{5,}-[a-z0-9-]+(\.html)?$/.test(u.pathname),
  // Los listados de Super 99 se cargan con JavaScript; su sitemap (publicado en robots.txt) sí trae los productos.
  sitemap: { url: 'https://www.super99.com/media/sitemap/sitemap.xml', keywords: INGREDIENT_KEYWORDS, perKeyword: 3 },
  shouldFollow: (u, from) => {
    if (!u.hostname.endsWith('super99.com')) return false;
    if (/^\/(catalog|customer|checkout|index\.php|review|sendfriend)/.test(u.pathname) || u.search.includes('SID=')) return false;
    const fromRoot = from.pathname.split('/')[1] ?? '';
    const sameSection = u.pathname.startsWith(`/${fromRoot}`) && FOOD_SECTIONS.test(u.pathname);
    const onlyPaging = [...u.searchParams.keys()].every((k) => k === 'p' || k === 'product_list_limit');
    return sameSection && onlyPaging;
  },
  maxPages: 120,
};

export const ribaSmith: StoreAdapter = {
  id: 'riba-smith',
  name: 'Riba Smith',
  origin: 'https://www.ribasmith.com',
  start: [
    { url: 'https://www.ribasmith.com/dep_product/despensa-2?bodega=114100500', category: 'Despensa' },
    { url: 'https://www.ribasmith.com/dep_product/lacteos-12?bodega=114100500', category: 'Lácteos y huevos' },
    { url: 'https://www.ribasmith.com/dep_product/carnes-y-embutidos-7?bodega=114100500', category: 'Carnes' },
    { url: 'https://www.ribasmith.com/dep_product/frutas-y-verduras-16?bodega=114100500', category: 'Frutas y verduras' },
    { url: 'https://www.ribasmith.com/dep_product/panes-y-dulces-19?bodega=114100500', category: 'Panadería' },
    { url: 'https://www.ribasmith.com/dep_product/productos-de-maiz-y-otros-14?bodega=114100500', category: 'Despensa' },
  ],
  isProductUrl: (u) => u.hostname.endsWith('ribasmith.com') && u.pathname.startsWith('/producto/'),
  // robots.txt de Riba Smith prohíbe /search, /checkout, /carrito, /account y /ordenes.
  shouldFollow: (u, from) =>
    u.hostname.endsWith('ribasmith.com') &&
    !/^\/(search|checkout|carrito|account|ordenes)/.test(u.pathname) &&
    u.pathname === from.pathname &&
    (u.searchParams.has('page') || u.searchParams.has('idcat') || u.searchParams.has('idgrupo')) &&
    !u.searchParams.has('marca'),
  maxPages: 48,
};

export const adapters: StoreAdapter[] = [super99, ribaSmith];
