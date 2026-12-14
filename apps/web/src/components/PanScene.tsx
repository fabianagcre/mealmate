import type { CSSProperties } from 'react';

/** Ingredientes que el sartén lanza al aire, cada uno con su trayectoria. */
const TOSSED: { dx: number; h: number; delay: number; draw: React.ReactNode }[] = [
  {
    dx: -46,
    h: 150,
    delay: 0,
    draw: (
      <g>
        <circle r="12" fill="#E8432F" />
        <circle r="9.4" fill="#F47C5E" />
        {[0, 1, 2, 3].map((i) => (
          <ellipse key={i} cx={Math.cos(i * 1.57 + 0.4) * 4.6} cy={Math.sin(i * 1.57 + 0.4) * 4.6} rx="2.6" ry="1.8" fill="#E8432F" />
        ))}
      </g>
    ),
  },
  {
    dx: 34,
    h: 172,
    delay: 0.18,
    draw: (
      <g>
        <path d="M-10 -14 Q0 -22 10 -14 Q14 2 0 16 Q-14 2 -10 -14 Z" fill="#4CAF50" />
        <path d="M0 -16 L0 14" stroke="#B5E3A0" strokeWidth="1.4" />
      </g>
    ),
  },
  {
    dx: -10,
    h: 190,
    delay: 0.32,
    draw: (
      <g>
        <circle r="9" fill="#F28A24" />
        <circle r="4.2" fill="#F9B260" />
      </g>
    ),
  },
  {
    dx: 62,
    h: 130,
    delay: 0.5,
    draw: (
      <g>
        <path d="M-11 0 Q-11 -12 0 -12 Q11 -12 11 0 Q11 11 0 12 Q-11 11 -11 0 Z" fill="#FFFFFF" stroke="#EADBC0" strokeWidth="1.2" />
        <circle cx="1" cy="0" r="5.2" fill="#FFB31A" />
      </g>
    ),
  },
  {
    dx: -70,
    h: 120,
    delay: 0.62,
    draw: (
      <g>
        <path d="M-14 0 Q-6 -8 8 -6 Q16 -4 15 2 Q6 6 -14 0 Z" fill="#D8352A" />
        <path d="M14 -2 Q19 -8 22 -6" stroke="#3E8E2F" strokeWidth="2.4" fill="none" strokeLinecap="round" />
      </g>
    ),
  },
];

/** Sartén de cobre salteando: la animación mientras se arma el plan. */
export function PanScene({ cooking = true, className = '' }: { cooking?: boolean; className?: string }) {
  return (
    <svg
      viewBox="0 -40 360 290"
      className={`${cooking ? 'pan-cooking' : ''} ${className}`}
      role="img"
      aria-label={cooking ? 'Un sartén salteando ingredientes' : 'Un sartén en reposo'}
    >
      <defs>
        <linearGradient id="pan-copper" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#E99A5C" />
          <stop offset="0.55" stopColor="#C8682C" />
          <stop offset="1" stopColor="#9C4A1C" />
        </linearGradient>
        <radialGradient id="pan-inside" cx="0.45" cy="0.4" r="0.7">
          <stop offset="0" stopColor="#A9693F" />
          <stop offset="1" stopColor="#7A4224" />
        </radialGradient>
        <linearGradient id="pan-handle" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#9A6440" />
          <stop offset="1" stopColor="#6A3F22" />
        </linearGradient>
        <linearGradient id="flame-o" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="#FF9F0A" />
          <stop offset="1" stopColor="#FFD60A" stopOpacity="0.2" />
        </linearGradient>
        <linearGradient id="flame-b" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="#3D8BFF" />
          <stop offset="1" stopColor="#7DB6FF" stopOpacity="0.3" />
        </linearGradient>
      </defs>

      {/* Vapor */}
      <g fill="none" stroke="#9FC9AE" strokeWidth="5" strokeLinecap="round" opacity="0.8">
        {[120, 170, 220].map((x, i) => (
          <path
            key={x}
            className="pan-steam"
            style={{ '--d': `${i * 0.7}s` } as CSSProperties}
            d={`M${x} 118 C${x - 12} 98 ${x + 12} 86 ${x} 66 C${x - 10} 52 ${x + 8} 42 ${x} 28`}
          />
        ))}
      </g>

      {/* Hornilla y llamas */}
      <rect x="70" y="226" width="220" height="10" rx="5" fill="#C9CDD2" />
      <g>
        {[110, 140, 170, 200, 230].map((x, i) => (
          <g key={x} className="pan-flame" style={{ '--d': `${i * 0.13}s` } as CSSProperties}>
            <path d={`M${x - 9} 226 Q${x - 10} 208 ${x} 194 Q${x + 10} 208 ${x + 9} 226 Z`} fill="url(#flame-o)" />
            <path d={`M${x - 5} 226 Q${x - 5} 214 ${x} 206 Q${x + 5} 214 ${x + 5} 226 Z`} fill="url(#flame-b)" />
          </g>
        ))}
      </g>

      {/* Sartén con lo que se lanza */}
      <g className="pan-body">
        <g>
          {TOSSED.map((t, i) => (
            <g key={i} transform={`translate(${170 + t.dx * 0.25} 160)`}>
              <g className="pan-food" style={{ '--dx': `${t.dx}px`, '--h': `-${t.h}px`, '--d': `${t.delay}s` } as CSSProperties}>
                {t.draw}
              </g>
            </g>
          ))}
        </g>
        <rect x="268" y="150" width="84" height="15" rx="7.5" fill="url(#pan-handle)" transform="rotate(-6 268 157)" />
        <circle cx="338" cy="152" r="3" fill="#F3E3CF" />
        <path d="M58 160 Q62 206 120 208 L220 208 Q278 206 282 160 Z" fill="url(#pan-copper)" />
        <ellipse cx="170" cy="160" rx="112" ry="22" fill="#B5571F" />
        <ellipse cx="170" cy="161" rx="102" ry="17" fill="url(#pan-inside)" />
        {/* Lo que se saltea dentro */}
        <g className="pan-sizzle">
          {[
            [130, 162, '#F7D77E'],
            [150, 158, '#7BC043'],
            [172, 164, '#F28A24'],
            [192, 158, '#F7D77E'],
            [210, 163, '#E8432F'],
            [160, 166, '#F7D77E'],
            [186, 168, '#7BC043'],
            [142, 168, '#F28A24'],
            [224, 158, '#F7D77E'],
            [118, 158, '#7BC043'],
          ].map(([x, y, c], i) => (
            <ellipse key={i} cx={x as number} cy={y as number} rx="6" ry="3.2" fill={c as string} />
          ))}
        </g>
        <path d="M78 160 Q170 146 262 160" stroke="#F4B07A" strokeWidth="2" fill="none" opacity="0.6" />
        <path d="M84 186 Q120 200 168 200" stroke="#F6C08E" strokeWidth="4" fill="none" strokeLinecap="round" opacity="0.45" />
      </g>
    </svg>
  );
}
