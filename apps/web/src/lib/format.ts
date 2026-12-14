const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
const usdShort = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });

/** 13240 → "$132.40". Panamá usa el dólar estadounidense. */
export function money(cents: number): string {
  return usd.format(cents / 100);
}

/** 15000 → "$150"; redondea a dólares enteros. */
export function moneyShort(cents: number): string {
  return usdShort.format(Math.round(cents / 100));
}

const MONTHS = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const DOW = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];

function parseDate(iso: string): Date {
  return new Date(`${iso.slice(0, 10)}T12:00:00Z`);
}

/** "2026-11-30" → { dow: "Lun", day: 30 } */
export function dayChip(iso: string): { dow: string; day: number } {
  const d = parseDate(iso);
  return { dow: DOW[d.getUTCDay()]!, day: d.getUTCDate() };
}

/** "2026-11-30", 7 → "30 nov – 6 dic" */
export function dateRange(startIso: string, days: number): string {
  const a = parseDate(startIso);
  const b = parseDate(startIso);
  b.setUTCDate(b.getUTCDate() + days - 1);
  return `${a.getUTCDate()} ${MONTHS[a.getUTCMonth()]} – ${b.getUTCDate()} ${MONTHS[b.getUTCMonth()]}`;
}

/** Fecha y hora local de Panamá para "precios de hoy". */
export function priceTimestamp(iso: string): string {
  const d = new Date(iso);
  const date = d.toLocaleDateString('es-PA', { day: 'numeric', month: 'short', timeZone: 'America/Panama' });
  const time = d.toLocaleTimeString('es-PA', { hour: 'numeric', minute: '2-digit', timeZone: 'America/Panama' });
  return `${date.replace('.', '')} · ${time}`;
}

export function pct(part: number, whole: number): number {
  if (whole <= 0) return 0;
  return Math.max(0, Math.min(100, Math.round((part / whole) * 100)));
}

/** Las tiendas escriben muchos nombres en mayúsculas; se muestran como oración ("Huevo mediano 6un"). */
export function prettyName(name: string): string {
  const letters = name.replace(/[^A-Za-zÁÉÍÓÚÑáéíóúñ]/g, '');
  if (!letters || letters !== letters.toUpperCase()) return name;
  const lower = name.toLowerCase();
  return lower.charAt(0).toUpperCase() + lower.slice(1);
}
