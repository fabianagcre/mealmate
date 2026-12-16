export const RING_COLORS = ['#30D158', '#FF9F0A', '#FF375F'] as const;

export function ringDash(radius: number, value: number): string {
  const c = 2 * Math.PI * radius;
  const v = Math.max(0, Math.min(1, value));
  return `${(c * v).toFixed(1)} ${c.toFixed(1)}`;
}

