import type { ReactNode } from 'react';
import * as f from './food-art';
import type { Ctx } from './food-art';

export interface Dish {
  /** Plato llano o tazón (sopas y avena). */
  vessel: 'plate' | 'bowl';
  /** Color del esmalte del tazón. */
  glaze?: string;
  draw: (c: Ctx) => ReactNode;
}

/** Cómo se sirve cada receta. Las coordenadas son del lienzo de 200 × 200; el plato está en (100, 100). */
export const DISHES: Record<string, Dish> = {
  'avena-guineo': { vessel: 'bowl', glaze: '#7FB7E6', draw: (c) => f.oatmeal(c, 100, 100, 62) },
  'avena-agua-canela': { vessel: 'bowl', glaze: '#E8A06E', draw: (c) => f.oatmeal(c, 100, 100, 62, true) },
  'tortilla-maiz-huevo': {
    vessel: 'plate',
    draw: (c) => (
      <>
        {f.tortillaMaiz(c, 78, 84, 25)}
        {f.tortillaMaiz(c, 80, 126, 21)}
        {f.friedEgg(c, 128, 106, 1.1)}
        {f.cilantro(c, 126, 72)}
      </>
    ),
  },
  'huevos-tostadas': {
    vessel: 'plate',
    draw: (c) => (
      <>
        {f.toast(c, 72, 92, -14)}
        {f.toast(c, 84, 124, 10)}
        {f.scrambled(c, 126, 92, 28)}
        {f.tomatoSlice(c, 128, 134, 10)}
        {f.tomatoSlice(c, 108, 146, 9)}
      </>
    ),
  },
  'carimanolas-horno': {
    vessel: 'plate',
    draw: (c) => (
      <>
        {f.carimanolas(c, 92, 100)}
        {f.lime(c, 138, 132, 20)}
        {f.cilantro(c, 136, 74)}
      </>
    ),
  },
  'huevos-rancheros': {
    vessel: 'plate',
    draw: (c) => (
      <>
        {f.stewedEggs(c, 100, 100, 52)}
        {f.cilantro(c, 122, 78)}
      </>
    ),
  },
  'platano-huevo-queso': {
    vessel: 'plate',
    draw: (c) => (
      <>
        {f.plantains(c, 82, 82, 4, 10)}
        {f.friedEgg(c, 128, 110)}
        {f.cheese(c, 82, 128, -12)}
        {f.cheese(c, 96, 140, 8)}
      </>
    ),
  },
  'yuca-frita-huevo': {
    vessel: 'plate',
    draw: (c) => (
      <>
        {f.yucaFries(c, 80, 100, 5, -10)}
        {f.friedEgg(c, 130, 96, 1.05)}
        {f.tomatoSlice(c, 132, 136, 9)}
      </>
    ),
  },
  'emparedado-huevo': {
    vessel: 'plate',
    draw: (c) => (
      <>
        {f.sandwich(c, 90, 96, 'egg')}
        {f.tomatoSlice(c, 140, 132, 10)}
        {f.lettuce(c, 136, 70, 16)}
      </>
    ),
  },
  'frijoles-tortilla': {
    vessel: 'plate',
    draw: (c) => (
      <>
        {f.tortillaMaiz(c, 72, 92, 24)}
        {f.tortillaMaiz(c, 82, 130, 19)}
        {f.beans(c, 126, 100, 32)}
        {f.cilantro(c, 130, 82)}
      </>
    ),
  },
  'arroz-con-pollo': {
    vessel: 'plate',
    draw: (c) => (
      <>
        {f.friedRice(c, 98, 102, 52)}
        {f.chicken(c, 116, 86, 0.75, 20)}
        {f.chicken(c, 84, 120, 0.6, -30)}
        {f.lime(c, 140, 132, 30)}
        {f.cilantro(c, 92, 80)}
      </>
    ),
  },
  'lentejas-arroz-maduro': {
    vessel: 'plate',
    draw: (c) => (
      <>
        {f.rice(c, 78, 84, 30)}
        {f.lentils(c, 128, 98, 30)}
        {f.plantains(c, 92, 136, 3, 8)}
      </>
    ),
  },
  sancocho: { vessel: 'bowl', glaze: '#D9734E', draw: (c) => f.soup(c, 100, 100, 62, 'sancocho') },
  'sopa-lentejas': { vessel: 'bowl', glaze: '#5D8F6B', draw: (c) => f.soup(c, 100, 100, 62, 'lentejas') },
  'carne-guisada': {
    vessel: 'plate',
    draw: (c) => (
      <>
        {f.rice(c, 76, 92, 32)}
        {f.stew(c, 124, 108, 34, 'beef')}
      </>
    ),
  },
  'frijoles-arroz-pollo': {
    vessel: 'plate',
    draw: (c) => (
      <>
        {f.rice(c, 78, 82, 28)}
        {f.beans(c, 126, 86, 26)}
        {f.chicken(c, 100, 130, 1, -12)}
        {f.cilantro(c, 124, 128)}
      </>
    ),
  },
  'pasta-carne': { vessel: 'plate', draw: (c) => f.pasta(c, 100, 100, 54) },
  'pollo-guisado-papas': {
    vessel: 'plate',
    draw: (c) => (
      <>
        {f.stew(c, 108, 104, 44)}
        {f.chicken(c, 92, 90, 0.8, 30)}
        {f.rice(c, 66, 130, 18)}
      </>
    ),
  },
  'tortilla-vegetales': {
    vessel: 'plate',
    draw: (c) => (
      <>
        {f.spanishOmelette(c, 92, 100, 44)}
        {f.lettuce(c, 140, 134, 14)}
        {f.tomatoSlice(c, 144, 72, 9)}
      </>
    ),
  },
  'ensalada-garbanzos': {
    vessel: 'plate',
    draw: (c) => (
      <>
        {f.lettuce(c, 100, 100, 52)}
        {f.chickpeas(c, 96, 104, 34)}
        {f.tuna(c, 116, 86, 18)}
        {f.cucumber(c, 74, 80)}
        {f.cucumber(c, 132, 124)}
        {f.tomatoSlice(c, 80, 130, 9)}
        {f.tomatoSlice(c, 124, 70, 8)}
        {f.onionRings(c, 100, 120)}
        {f.lime(c, 146, 96, -70)}
      </>
    ),
  },
  'arroz-huevo-vegetales': {
    vessel: 'plate',
    draw: (c) => (
      <>
        {f.friedRice(c, 100, 104, 54)}
        {f.friedEgg(c, 112, 86, 0.8)}
        {f.cilantro(c, 80, 124)}
      </>
    ),
  },
  'emparedado-atun': {
    vessel: 'plate',
    draw: (c) => (
      <>
        {f.sandwich(c, 88, 94, 'tuna')}
        {f.slaw(c, 136, 128, 20)}
        {f.lime(c, 140, 76, 200)}
      </>
    ),
  },
  'yuca-huevo-ensalada': {
    vessel: 'plate',
    draw: (c) => (
      <>
        {f.yucaBoiled(c, 80, 96, 3, 0)}
        {f.friedEgg(c, 130, 80, 0.95)}
        {f.slaw(c, 126, 130, 20)}
        {f.tomatoSlice(c, 104, 146, 8)}
      </>
    ),
  },
  'ropa-vieja': {
    vessel: 'plate',
    draw: (c) => (
      <>
        {f.rice(c, 76, 92, 30)}
        {f.stew(c, 124, 104, 34, 'beef')}
        {f.plantains(c, 96, 140, 3, 0)}
      </>
    ),
  },
};

const FALLBACK_KEYS = ['arroz-con-pollo', 'lentejas-arroz-maduro', 'pollo-guisado-papas', 'frijoles-arroz-pollo', 'ensalada-garbanzos', 'pasta-carne'];

/** Plato de una receta; las que no tienen dibujo propio reciben uno estable según su id. */
export function dishFor(recipeId: string): Dish {
  const known = DISHES[recipeId];
  if (known) return known;
  let h = 0;
  for (const ch of recipeId) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return DISHES[FALLBACK_KEYS[h % FALLBACK_KEYS.length]!]!;
}
