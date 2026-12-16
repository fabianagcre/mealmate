/** Escala "300 g" o "2 unidades" a otro número de porciones. */
export function scaleQuantity(quantity: string, factor: number): string {
  const m = quantity.match(/^(\d+(?:[.,]\d+)?)(.*)$/);
  if (!m || factor === 1) return quantity;
  const n = Number(m[1]!.replace(',', '.')) * factor;
  const unit = m[2]!;
  const metric = /^\s*(g|ml|kg|l)\b/i.test(unit);
  const rounded = metric ? (n >= 50 ? Math.round(n / 5) * 5 : Math.round(n)) : Math.round(n * 2) / 2;
  return `${String(rounded).replace('.5', '½').replace(/^0½/, '½')}${unit}`;
}

/** Minutos que menciona un paso ("durante 30 minutos"), para ofrecer un temporizador. */
export function stepMinutes(step: string): number | null {
  const m = step.match(/(\d+)\s*(?:min|minutos)\b/i);
  return m ? Number(m[1]) : null;
}
