import { useId, useMemo } from 'react';
import { GRADIENTS, rng } from '../lib/food-art';
import { dishFor } from '../lib/plate-recipes';
import { paletteFor, type PlatePalette } from './plate-palettes';

interface PlateProps {
  recipeId?: string;
  palette?: Partial<PlatePalette>;
  label: string;
  ratio?: string;
  radius?: number;
  className?: string;
}

/** Plato ilustrado visto desde arriba, con la comida de cada receta. */
export function Plate({ recipeId = '', palette, label, ratio = '1 / 1', radius = 28, className = '' }: PlateProps) {
  const bg = palette?.bg ?? paletteFor(recipeId).bg;
  const uid = useId().replace(/:/g, '');
  const id = (n: string) => `${n}-${uid}`;
  const dish = dishFor(recipeId);
  const food = useMemo(
    () => dish.draw({ u: (n) => `url(#${n}-${uid})`, rnd: rng(recipeId || label) }),
    [dish, uid, recipeId, label],
  );
  const glaze = dish.glaze ?? '#7FB7E6';

  return (
    <div className={`w-full overflow-hidden ${className}`} style={{ aspectRatio: ratio, borderRadius: radius, background: bg }}>
      <svg viewBox="0 0 200 200" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" role="img" aria-label={label}>
        <defs>
          {GRADIENTS.map(([name, from, to]) => (
            <radialGradient key={name} id={id(name)} cx="0.38" cy="0.32" r="0.8">
              <stop offset="0" stopColor={from} />
              <stop offset="1" stopColor={to} />
            </radialGradient>
          ))}
          <radialGradient id={id('shadow')} cx="0.5" cy="0.5" r="0.5">
            <stop offset="0.7" stopColor="#3A2A10" stopOpacity="0.22" />
            <stop offset="1" stopColor="#3A2A10" stopOpacity="0" />
          </radialGradient>
          <linearGradient id={id('rim')} x1="0.15" y1="0.1" x2="0.85" y2="0.95">
            <stop offset="0" stopColor="#FFFFFF" />
            <stop offset="0.6" stopColor="#F3F2EF" />
            <stop offset="1" stopColor="#DEDCD6" />
          </linearGradient>
          <radialGradient id={id('well')} cx="0.5" cy="0.5" r="0.5">
            <stop offset="0.88" stopColor="#FCFBF8" />
            <stop offset="1" stopColor="#E7E4DD" />
          </radialGradient>
          <linearGradient id={id('glaze')} x1="0.1" y1="0.1" x2="0.9" y2="0.95">
            <stop offset="0" stopColor={glaze} stopOpacity="0.75" />
            <stop offset="1" stopColor={glaze} />
          </linearGradient>
          <radialGradient id={id('inner')} cx="0.5" cy="0.5" r="0.5">
            <stop offset="0.82" stopColor="#000000" stopOpacity="0" />
            <stop offset="1" stopColor="#000000" stopOpacity="0.22" />
          </radialGradient>
          <clipPath id={id('clip')}>
            <circle cx="100" cy="100" r={dish.vessel === 'bowl' ? 64 : 84} />
          </clipPath>
        </defs>

        <ellipse cx="106" cy="110" rx="96" ry="94" fill={`url(#${id('shadow')})`} />

        {dish.vessel === 'plate' ? (
          <>
            <circle cx="100" cy="100" r="88" fill={`url(#${id('rim')})`} />
            <circle cx="100" cy="100" r="88" fill="none" stroke="#D6D3CB" strokeWidth="0.8" />
            <circle cx="100" cy="100" r="68" fill={`url(#${id('well')})`} />
            <circle cx="100" cy="100" r="68" fill="none" stroke="#E2DFD7" strokeWidth="1" />
          </>
        ) : (
          <>
            <circle cx="100" cy="100" r="86" fill={`url(#${id('glaze')})`} />
            <circle cx="100" cy="100" r="78" fill="none" stroke="#FFFFFF" strokeWidth="1.2" opacity="0.45" />
            <circle cx="100" cy="100" r="66" fill="#FFFFFF" />
          </>
        )}

        <g clipPath={`url(#${id('clip')})`}>{food}</g>

        {dish.vessel === 'bowl' && <circle cx="100" cy="100" r="64" fill={`url(#${id('inner')})`} />}
        <path d="M38 74 A66 66 0 0 1 86 32" stroke="#FFFFFF" strokeWidth="5" strokeLinecap="round" fill="none" opacity="0.7" />
      </svg>
    </div>
  );
}
