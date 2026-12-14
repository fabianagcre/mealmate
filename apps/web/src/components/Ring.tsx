import type React from 'react';
import { RING_COLORS, ringDash } from '../lib/rings';
/**
 * Anillos concéntricos de presupuesto (verde), nutrición (mandarina) y ahorro (frambuesa).
 * Los valores van de 0 a 1.
 */

interface RingsProps {
  values: [number, number, number];
  size?: number;
  stroke?: number;
  label: string;
  /** Anima los anillos (pantalla "Generando"). */
  spinning?: boolean;
  /** Dibuja los anillos al aparecer. */
  draw?: boolean;
  className?: string;
}

export function Rings({ values, size = 180, stroke = 15, label, spinning = false, draw = true, className }: RingsProps) {
  const gap = stroke + 2;
  const radii = [58, 58 - gap, 58 - gap * 2];
  const spin = ['animate-spin-slow', 'animate-spin-rev', 'animate-spin-fast'];
  return (
    <svg width={size} height={size} viewBox="0 0 140 140" role="img" aria-label={label} className={className}>
      {radii.map((r, i) => (
        <g key={r}>
          <circle cx="70" cy="70" r={r} fill="none" stroke={RING_COLORS[i]} strokeOpacity="0.22" strokeWidth={stroke} />
          <circle
            cx="70"
            cy="70"
            r={r}
            fill="none"
            stroke={RING_COLORS[i]}
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeDasharray={ringDash(r, values[i]!)}
            transform="rotate(-90 70 70)"
            className={spinning ? `${spin[i]} motion-safe-spin origin-center [transform-box:fill-box]` : draw ? 'ring-draw' : undefined}
            style={draw && !spinning ? ({ '--d': `${i * 180}ms` } as React.CSSProperties) : undefined}
          />
        </g>
      ))}
    </svg>
  );
}
