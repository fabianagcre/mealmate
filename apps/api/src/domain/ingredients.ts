/**
 * Catálogo de ingredientes. Cada uno sabe cómo encontrarse en los productos
 * de los supermercados (`match`, `exclude`) y trae un precio de referencia
 * por si ninguna tienda lo tiene hoy. Ese precio se muestra siempre como
 * "precio de referencia", nunca como precio de una tienda (BR-16).
 */

export type BaseUnit = 'g' | 'ml' | 'unit';
export type Allergen = 'gluten' | 'lacteos' | 'mariscos' | 'mani' | 'cerdo';

export interface Ingredient {
  key: string;
  name: string;
  unit: BaseUnit;
  category: string;
  match: string[];
  exclude?: string[];
  allergens?: Allergen[];
  animal?: boolean;
  /** Presentación mínima para no confundir, por ejemplo, pimentón en polvo de 51 g con pimentón fresco. */
  minAmount?: number;
  /** Presentación y precio de referencia en Panamá (centavos). */
  ref: { amount: number; price_cents: number; label: string };
}

const LB = 453.592;

export const INGREDIENTS: Ingredient[] = [
  { key: 'arroz', name: 'Arroz', unit: 'g', category: 'Granos', match: ['arroz'], exclude: ['harina', 'galleta', 'cereal', 'leche', 'pudin', 'bebida', 'vinagre', 'crema', 'tortita', 'snack'], ref: { amount: 5 * LB, price_cents: 349, label: '5 lb' } },
  { key: 'lentejas', name: 'Lentejas', unit: 'g', category: 'Granos', match: ['lenteja'], exclude: ['sopa', 'pasta', 'snack'], ref: { amount: LB, price_cents: 129, label: '1 lb' } },
  { key: 'frijoles', name: 'Frijoles o porotos', unit: 'g', category: 'Granos', match: ['frijol', 'poroto'], exclude: ['refrito', 'sopa', 'snack', 'salsa'], ref: { amount: LB, price_cents: 159, label: '1 lb' } },
  { key: 'garbanzos', name: 'Garbanzos', unit: 'g', category: 'Granos', match: ['garbanzo'], exclude: ['hummus', 'snack', 'harina'], ref: { amount: 425, price_cents: 119, label: 'lata 425 g' } },
  { key: 'avena', name: 'Avena en hojuelas', unit: 'g', category: 'Granos', match: ['avena'], exclude: ['galleta', 'leche', 'bebida', 'barra', 'cereal', 'jabon', 'crema', 'shampoo', 'granola'], ref: { amount: 800, price_cents: 329, label: '800 g' } },
  { key: 'pasta', name: 'Pasta', unit: 'g', category: 'Granos', match: ['spaghetti', 'espagueti', 'spaghettini', 'macarron', 'codito', 'pasta corta', 'tornillo', 'penne', 'fideo'], exclude: ['salsa', 'sopa', 'instantan', 'ramen', 'dental', 'dientes'], allergens: ['gluten'], ref: { amount: 500, price_cents: 165, label: '500 g' } },
  { key: 'harina_maiz', name: 'Harina o masa de maíz', unit: 'g', category: 'Granos', match: ['harina maiz', 'harina de maiz', 'masa de maiz', 'masa maiz'], ref: { amount: 1000, price_cents: 239, label: '1 kg' } },
  { key: 'pan', name: 'Pan de molde', unit: 'g', category: 'Panadería', match: ['pan molde', 'pan blanco', 'pan integral', 'pan de caja'], exclude: ['rallado', 'molido', 'tostado', 'hamburguesa', 'hot dog'], allergens: ['gluten'], ref: { amount: 500, price_cents: 259, label: '500 g' } },
  { key: 'huevos', name: 'Huevos', unit: 'unit', category: 'Huevos', match: ['huevo'], exclude: ['pasta', 'fideo', 'chocolate', 'pascua', 'polvo', 'galleta'], animal: true, ref: { amount: 30, price_cents: 575, label: '30 unidades' } },
  { key: 'pollo', name: 'Pollo', unit: 'g', category: 'Carnes', match: ['muslo pollo', 'pechuga pollo', 'pollo entero', 'presas pollo', 'pollo trozado', 'cuarto pollo', 'pierna pollo'], exclude: ['caldo', 'sazon', 'nugget', 'salchicha', 'consome', 'sopa', 'empanizado', 'jamon', 'deditos', 'apanado'], animal: true, ref: { amount: LB, price_cents: 179, label: '1 lb' } },
  { key: 'carne_molida', name: 'Carne molida de res', unit: 'g', category: 'Carnes', match: ['carne molida', 'molida res', 'molida especial'], exclude: ['cerdo', 'pavo', 'pollo', 'soya'], animal: true, ref: { amount: LB, price_cents: 399, label: '1 lb' } },
  { key: 'atun', name: 'Atún en lata', unit: 'g', category: 'Despensa', match: ['atun'], exclude: ['comida gato', 'gato', 'perro', 'ensalada', 'carimanola', 'empanada', 'pastel'], animal: true, ref: { amount: 140, price_cents: 145, label: 'lata 140 g' } },
  { key: 'leche', name: 'Leche', unit: 'ml', category: 'Lácteos', match: ['leche'], exclude: ['condensada', 'evaporada', 'polvo', 'coco', 'almendra', 'chocolate', 'fresa', 'soya', 'avena', 'arroz', 'crema', 'dulce', 'formula', 'infantil', 'galleta', 'magnesia', 'corporal', 'jabon'], allergens: ['lacteos'], animal: true, ref: { amount: 1000, price_cents: 159, label: '1 L' } },
  { key: 'queso', name: 'Queso blanco', unit: 'g', category: 'Lácteos', match: ['queso blanco', 'queso fresco', 'queso prensado', 'queso amarillo', 'queso mozzarella'], exclude: ['crema', 'rallado', 'galleta', 'snack', 'dip', 'bollo', 'maiz', 'pan', 'empanada', 'pastel', 'pizza', 'nacho', 'salsa'], allergens: ['lacteos'], animal: true, ref: { amount: LB, price_cents: 399, label: '1 lb' } },
  { key: 'aceite', name: 'Aceite vegetal', unit: 'ml', category: 'Despensa', match: ['aceite vegetal', 'aceite de soya', 'aceite soya', 'aceite canola', 'aceite girasol', 'aceite maiz'], exclude: ['spray', 'motor', 'bebe', 'oliva', 'corporal'], ref: { amount: 1000, price_cents: 349, label: '1 L' } },
  { key: 'cebolla', name: 'Cebolla', unit: 'g', category: 'Verduras', match: ['cebolla'], exclude: ['polvo', 'sopa', 'encurtida', 'aros', 'sal', 'deshidratada', 'crema'], ref: { amount: LB, price_cents: 99, label: '1 lb' } },
  { key: 'tomate', name: 'Tomate', unit: 'g', category: 'Verduras', match: ['tomate'], exclude: ['salsa', 'pasta', 'pure', 'jugo', 'ketchup', 'sopa', 'seco', 'enlatado', 'triturado', 'pelado', 'cubos'], ref: { amount: LB, price_cents: 119, label: '1 lb' } },
  { key: 'salsa_tomate', name: 'Pasta de tomate', unit: 'g', category: 'Despensa', match: ['pasta tomate', 'pasta de tomate', 'salsa de tomate', 'salsa tomate', 'pure tomate'], exclude: ['ketchup'], ref: { amount: 170, price_cents: 85, label: 'lata 170 g' } },
  { key: 'papa', name: 'Papa', unit: 'g', category: 'Verduras', match: ['papa'], exclude: ['frita', 'chip', 'pure', 'congelada', 'papaya', 'hash', 'snack'], ref: { amount: LB, price_cents: 89, label: '1 lb' } },
  { key: 'platano', name: 'Plátano', unit: 'g', category: 'Frutas', match: ['platano'], exclude: ['chip', 'tajada', 'harina', 'patacon', 'congelado', 'snack', 'frito', 'limon', 'salado'], minAmount: 400, ref: { amount: LB, price_cents: 69, label: '1 lb' } },
  { key: 'guineo', name: 'Guineo', unit: 'g', category: 'Frutas', match: ['guineo', 'banano'], exclude: ['chip', 'pan', 'snack', 'colada', 'bebida', 'jugo', 'pulpa', 'cocida', 'maicena', 'bizcocho', 'levapan'], ref: { amount: LB, price_cents: 59, label: '1 lb' } },
  { key: 'name', name: 'Ñame', unit: 'g', category: 'Verduras', match: ['name'], exclude: ['chip'], ref: { amount: LB, price_cents: 109, label: '1 lb' } },
  { key: 'yuca', name: 'Yuca', unit: 'g', category: 'Verduras', match: ['yuca'], exclude: ['harina', 'chip', 'frita', 'congelada', 'snack'], ref: { amount: LB, price_cents: 79, label: '1 lb' } },
  { key: 'zanahoria', name: 'Zanahoria', unit: 'g', category: 'Verduras', match: ['zanahoria'], exclude: ['jugo', 'guisante', 'pastel', 'bebe'], ref: { amount: LB, price_cents: 79, label: '1 lb' } },
  { key: 'repollo', name: 'Repollo', unit: 'g', category: 'Verduras', match: ['repollo'], exclude: ['ensalada mixta', 'encurtido'], ref: { amount: 1000, price_cents: 129, label: '1 unidad' } },
  { key: 'pimenton', name: 'Pimentón', unit: 'g', category: 'Verduras', match: ['pimenton', 'aji dulce'], exclude: ['polvo', 'molido', 'salsa', 'paprika', 'encurtido', 'asado', 'carmencita'], minAmount: 200, ref: { amount: LB, price_cents: 199, label: '1 lb' } },
  { key: 'ajo', name: 'Ajo', unit: 'g', category: 'Verduras', match: ['ajo'], exclude: ['polvo', 'sal', 'salsa', 'pan', 'molido', 'pasta', 'aderezo', 'mayonesa', 'tostado', 'granulado', 'mantequilla', 'aceite', 'pollo', 'queso', 'pure'], ref: { amount: 100, price_cents: 99, label: '100 g' } },
  { key: 'culantro', name: 'Culantro', unit: 'g', category: 'Verduras', match: ['culantro', 'cilantro'], exclude: ['seco', 'molido', 'sazon', 'sal', 'ajo', 'salsa', 'pasta'], ref: { amount: 50, price_cents: 50, label: '1 manojo' } },
  { key: 'limon', name: 'Limón', unit: 'g', minAmount: 200, category: 'Frutas', match: ['limon'], exclude: ['jugo', 'te', 'refresco', 'galleta', 'sazon', 'jabon', 'detergente', 'bebida', 'gaseosa', 'agua', 'concentrado', 'pimienta', 'lavaplato', 'desinfectante', 'helado', 'platano', 'verde'], ref: { amount: LB, price_cents: 129, label: '1 lb' } },
  { key: 'sal', name: 'Sal', unit: 'g', category: 'Especias', match: ['sal'], exclude: ['ajo', 'apio', 'cebolla', 'sazon', 'sazonador', 'limon', 'pimienta', 'galleta', 'mani', 'parrilla', 'chile', 'baño', 'epsom', 'lavaplato'], minAmount: 300, ref: { amount: 1000, price_cents: 69, label: '1 kg' } },
  { key: 'azucar', name: 'Azúcar', unit: 'g', category: 'Despensa', match: ['azucar'], exclude: ['sin', 'galleta', 'cereal', 'bebida', 'refresco', 'jugo', 'glass', 'impalpable', 'cafe', 'te', 'chicle', 'dulce'], ref: { amount: 2 * LB, price_cents: 129, label: '2 lb' } },
  { key: 'pepino', name: 'Pepino', unit: 'g', category: 'Verduras', match: ['pepino'], exclude: ['encurtido', 'pickle', 'jabon', 'crema', 'agua'], ref: { amount: LB, price_cents: 89, label: '1 lb' } },
  { key: 'maiz_grano', name: 'Maíz en grano', unit: 'g', category: 'Despensa', match: ['maiz grano', 'maiz entero', 'maiz dulce', 'mazorca'], exclude: ['harina', 'palomita', 'cereal', 'aceite', 'snack', 'tortilla', 'crema'], ref: { amount: 425, price_cents: 115, label: 'lata 425 g' } },
  { key: 'guisantes', name: 'Guisantes', unit: 'g', category: 'Despensa', match: ['guisante', 'arveja'], exclude: ['snack', 'sopa'], ref: { amount: 425, price_cents: 109, label: 'lata 425 g' } },
  { key: 'espinaca', name: 'Espinaca', unit: 'g', category: 'Verduras', match: ['espinaca'], exclude: ['pasta', 'congelada', 'crema', 'dip'], ref: { amount: 250, price_cents: 199, label: '1 paquete' } },
  { key: 'mantequilla', name: 'Mantequilla', unit: 'g', category: 'Lácteos', match: ['mantequilla'], exclude: ['mani', 'galleta', 'palomita', 'crema corporal', 'cacao', 'poroto', 'frijol', 'ajo', 'hierba', 'finas', 'karite', 'bollo', 'maiz', 'pan', 'galleta'], allergens: ['lacteos'], animal: true, ref: { amount: 227, price_cents: 299, label: '227 g' } },
];

export const INGREDIENT_BY_KEY = new Map(INGREDIENTS.map((i) => [i.key, i]));
