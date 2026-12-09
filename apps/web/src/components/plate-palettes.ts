/** Paleta de cada plato ilustrado: base (a), acompañante (b), guarnición (c), fondo y giro. */
export interface PlatePalette {
  a: string;
  b: string;
  c: string;
  bg: string;
  rot: number;
}

const PALETTES: Record<string, PlatePalette> = {
  'avena-guineo': { a: '#F7EFDF', b: '#FFD60A', c: '#FF9F0A', bg: '#FFF4E0', rot: 300 },
  'tortilla-maiz-huevo': { a: '#F2C14E', b: '#FFD60A', c: '#30D158', bg: '#FFF4E0', rot: 40 },
  'huevos-tostadas': { a: '#FFD60A', b: '#D9A066', c: '#FF375F', bg: '#FFF4E0', rot: 200 },
  'arroz-con-pollo': { a: '#F6E7C1', b: '#FF8A3D', c: '#30D158', bg: '#E8F9EC', rot: 0 },
  'lentejas-arroz-maduro': { a: '#7A4E2D', b: '#F6E7C1', c: '#FF9F0A', bg: '#FFF4E0', rot: 180 },
  sancocho: { a: '#F2C14E', b: '#9A5B34', c: '#30D158', bg: '#FFF4E0', rot: 120 },
  'ropa-vieja': { a: '#C2553A', b: '#F6E7C1', c: '#30D158', bg: '#FFEBEF', rot: 60 },
  'tortilla-vegetales': { a: '#FFD60A', b: '#30D158', c: '#FF375F', bg: '#FFEBEF', rot: 140 },
  'ensalada-garbanzos': { a: '#B7E27A', b: '#FF375F', c: '#1F9D55', bg: '#E8F9EC', rot: 220 },
};

const FALLBACKS: PlatePalette[] = Object.values(PALETTES);

/** Paleta estable por receta: las recetas nuevas reciben una de las existentes según su id. */
export function paletteFor(recipeId: string): PlatePalette {
  const known = PALETTES[recipeId];
  if (known) return known;
  let h = 0;
  for (const ch of recipeId) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return FALLBACKS[h % FALLBACKS.length]!;
}

