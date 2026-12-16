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
  'avena-agua-canela': { a: '#EADBC0', b: '#FFD60A', c: '#AC8E68', bg: '#FFF4E0', rot: 80 },
  'yuca-frita-huevo': { a: '#F3E3B5', b: '#FFD60A', c: '#30D158', bg: '#FFF4E0', rot: 250 },
  'emparedado-huevo': { a: '#D9A066', b: '#FFD60A', c: '#FF375F', bg: '#FFEBEF', rot: 20 },
  'frijoles-tortilla': { a: '#5B2E1F', b: '#F2C14E', c: '#30D158', bg: '#FFF4E0', rot: 330 },
  'carimanolas-horno': { a: '#E8C27A', b: '#9A5B34', c: '#30D158', bg: '#FFF4E0', rot: 100 },
  'huevos-rancheros': { a: '#FF6B35', b: '#FFD60A', c: '#30D158', bg: '#FFEBEF', rot: 160 },
  'platano-huevo-queso': { a: '#F2A93B', b: '#FFD60A', c: '#F7EFDF', bg: '#FFF4E0', rot: 280 },
  'carne-guisada': { a: '#8B3A2B', b: '#F6E7C1', c: '#FF9F0A', bg: '#FFEBEF', rot: 30 },
  'frijoles-arroz-pollo': { a: '#5B2E1F', b: '#F6E7C1', c: '#FF8A3D', bg: '#E8F9EC', rot: 190 },
  'pasta-carne': { a: '#F2C14E', b: '#C2553A', c: '#30D158', bg: '#FFEBEF', rot: 310 },
  'pollo-guisado-papas': { a: '#E89B4C', b: '#F3E3B5', c: '#FF9F0A', bg: '#FFF4E0', rot: 70 },
  'sopa-lentejas': { a: '#9A5B34', b: '#FF9F0A', c: '#30D158', bg: '#FFF4E0', rot: 230 },
  'arroz-huevo-vegetales': { a: '#F6E7C1', b: '#FFD60A', c: '#30D158', bg: '#E8F9EC', rot: 110 },
  'emparedado-atun': { a: '#D9A066', b: '#C7C7CC', c: '#30D158', bg: '#E8F9EC', rot: 350 },
  'yuca-huevo-ensalada': { a: '#F3E3B5', b: '#FFD60A', c: '#1F9D55', bg: '#E8F9EC', rot: 260 },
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

