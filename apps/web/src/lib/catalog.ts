import type { MealType, StoreId } from '../services/types';

/** Identidad visual por tienda (lista de compras y comparador). */
interface StoreInfo {
  name: string;
  initials: string;
  /** Color de la tienda (barras y leyendas). */
  color: string;
  note: string;
  logo?: string;
}

export const STORE_META: Record<StoreId, StoreInfo> = {
  'el-rey': { name: 'El Rey', initials: 'ER', color: '#E30613', note: 'Carnes, huevos y enlatados', logo: '/stores/el-rey.png' },
  'super-99': { name: 'Super 99', initials: '99', color: '#E1001A', note: 'Granos, panadería y despensa', logo: '/stores/super-99.png' },
  xtra: { name: 'Xtra', initials: 'XT', color: '#C26A00', note: 'Frutas y verduras', logo: '/stores/xtra.png' },
  'riba-smith': { name: 'Riba Smith', initials: 'RS', color: '#0D47A1', note: 'Especias', logo: '/stores/riba-smith.png' },
  referencia: { name: 'Precio de referencia', initials: '≈', color: '#6E6E73', note: 'Sin precio en línea hoy' },
};

export function storeMeta(id: string): StoreInfo {
  return STORE_META[id as StoreId] ?? { name: id, initials: id.slice(0, 2).toUpperCase(), color: '#6E6E73', note: '' };
}

export const MEAL_META: Record<MealType, { label: string; tone: string }> = {
  breakfast: { label: 'Desayuno', tone: '#C26A00' },
  lunch: { label: 'Almuerzo', tone: '#1A7F37' },
  dinner: { label: 'Cena', tone: '#C4153C' },
};

export const PREFERENCES = [
  { id: 'cocina-panamena', label: 'Cocina panameña' },
  { id: 'vegetariano', label: 'Vegetariano' },
  { id: 'alto-en-proteina', label: 'Alto en proteína' },
  { id: 'bajo-en-carbohidratos', label: 'Bajo en carbohidratos' },
  { id: 'rapido-entre-semana', label: 'Rápido entre semana' },
  { id: 'para-ninos', label: 'Para niños' },
  { id: 'mediterraneo', label: 'Mediterráneo' },
];

export const RESTRICTIONS = [
  { id: 'sin-gluten', label: 'Sin gluten' },
  { id: 'sin-lacteos', label: 'Sin lácteos' },
  { id: 'sin-mariscos', label: 'Sin mariscos' },
  { id: 'sin-mani', label: 'Sin maní' },
  { id: 'sin-cerdo', label: 'Sin cerdo' },
  { id: 'bajo-en-sodio', label: 'Bajo en sodio' },
];

/** Icono (trazo de 24×24) y color de mosaico por electrodoméstico. */
export const APPLIANCE_META: Record<string, { tile: string; d: string }> = {
  estufa: { tile: '#FF6B35', d: 'M4 9h16v11H4zM8 5.5h.01M12 5.5h.01M16 5.5h.01M8 14h8' },
  horno: { tile: '#8E8E93', d: 'M3 4h18v16H3zM3 9h18M7 6.5h.01M11 6.5h.01M7 12.5h10v4.5H7z' },
  microondas: { tile: '#5E5CE6', d: 'M2 6h20v12H2zM16 6v12M5 9h8v6H5zM19 10h.01M19 14h.01' },
  freidora: {
    tile: '#40C8E0',
    d: 'M8 3h8l2.5 6v10a2 2 0 0 1-2 2h-9a2 2 0 0 1-2-2V9zM5.5 9h13M12 13a2.5 2.5 0 1 0 0 5a2.5 2.5 0 1 0 0-5',
  },
  arrocera: { tile: '#34C759', d: 'M5 10h14v6a5 5 0 0 1-5 5h-4a5 5 0 0 1-5-5zM3 10h18M9 6.5a3 3 0 0 1 6 0V10' },
  licuadora: { tile: '#FF9F0A', d: 'M8 3h8l-1 10H9zM7 13h10l1 8H6zM12 17h.01' },
  presion: { tile: '#FF375F', d: 'M4 11h16v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5zM2 11h20M12 4v4M9 4h6' },
  tostadora: { tile: '#AC8E68', d: 'M4 10a4 4 0 0 1 4-4h8a4 4 0 0 1 4 4v10H4zM9 6V3M15 6V3M8 15h8' },
};

export function applianceLabel(ids: string[], names: Record<string, string>): string {
  if (ids.length === 0) return 'Sin cocción';
  return ids.map((id) => names[id] ?? id).join(' + ');
}
