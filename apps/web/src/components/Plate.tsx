import { useId } from 'react';
import { paletteFor, type PlatePalette } from './plate-palettes';

interface PlateProps {
  recipeId?: string;
  palette?: Partial<PlatePalette>;
  label: string;
  ratio?: string;
  radius?: number;
  className?: string;
}

/** Plato ilustrado: el motivo de marca que reemplaza a las fotos de comida. */
export function Plate({ recipeId = '', palette, label, ratio = '1 / 1', radius = 28, className = '' }: PlateProps) {
  const p = { ...paletteFor(recipeId), ...palette };
  const uid = useId().replace(/:/g, '');
  const id = (n: string) => `${n}-${uid}`;
  return (
    <div className={`w-full overflow-hidden ${className}`} style={{ aspectRatio: ratio, borderRadius: radius, background: p.bg }}>
      <svg viewBox="0 0 200 200" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" role="img" aria-label={label}>
        <defs>
          <radialGradient id={id('plate')} cx="0.42" cy="0.36" r="0.7">
            <stop offset="0" stopColor="#FFFFFF" />
            <stop offset="0.82" stopColor="#F1F1F4" />
            <stop offset="1" stopColor="#D9D9DE" />
          </radialGradient>
          <radialGradient id={id('well')} cx="0.5" cy="0.5" r="0.5">
            <stop offset="0.86" stopColor="#FAFAFB" />
            <stop offset="1" stopColor="#E4E4E8" />
          </radialGradient>
          <radialGradient id={id('shine')} cx="0.35" cy="0.3" r="0.6">
            <stop offset="0" stopColor="#FFFFFF" stopOpacity="0.55" />
            <stop offset="1" stopColor="#FFFFFF" stopOpacity="0" />
          </radialGradient>
          <radialGradient id={id('shade')} cx="0.5" cy="0.5" r="0.5">
            <stop offset="0.6" stopColor="#000000" stopOpacity="0.28" />
            <stop offset="1" stopColor="#000000" stopOpacity="0" />
          </radialGradient>
        </defs>
        <ellipse cx="108" cy="116" rx="96" ry="92" fill={`url(#${id('shade')})`} />
        <circle cx="100" cy="100" r="86" fill={`url(#${id('plate')})`} />
        <circle cx="100" cy="100" r="66" fill={`url(#${id('well')})`} />
        <g transform={`rotate(${p.rot} 100 100)`}>
          <path d="M58 82 C54 50 98 42 115 60 C131 76 122 106 98 110 C76 114 61 102 58 82 Z" fill={p.a} />
          <path d="M58 82 C54 50 98 42 115 60 C131 76 122 106 98 110 C76 114 61 102 58 82 Z" fill={`url(#${id('shine')})`} />
          {[
            [76, 70, 2.8],
            [92, 85, 2.4],
            [72, 93, 2.6],
            [103, 69, 2.2],
            [86, 62, 2],
          ].map(([cx, cy, r]) => (
            <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={r} fill="#FFFFFF" opacity="0.7" />
          ))}
          <path d="M107 113 C124 97 153 104 153 127 C153 149 127 157 111 146 C98 137 96 121 107 113 Z" fill={p.b} />
          <path d="M107 113 C124 97 153 104 153 127 C153 149 127 157 111 146 C98 137 96 121 107 113 Z" fill={`url(#${id('shine')})`} />
          <path d="M115 121 C127 113 141 118 144 129" fill="none" stroke="#FFFFFF" strokeWidth="3.2" strokeLinecap="round" opacity="0.45" />
          <circle cx="69" cy="129" r="13" fill={p.c} />
          <circle cx="88" cy="142" r="10" fill={p.c} />
          <circle cx="66" cy="151" r="8" fill={p.c} />
          <circle cx="65" cy="125" r="4" fill="#FFFFFF" opacity="0.35" />
          <circle cx="85" cy="139" r="3" fill="#FFFFFF" opacity="0.35" />
          <path d="M127 63 Q144 53 154 70 Q137 79 127 63 Z" fill={p.c} />
          <path d="M129 65 L151 69" stroke="#FFFFFF" strokeWidth="1.6" opacity="0.55" />
        </g>
        <ellipse cx="72" cy="58" rx="34" ry="14" fill="#FFFFFF" opacity="0.35" transform="rotate(-30 72 58)" />
      </svg>
    </div>
  );
}
