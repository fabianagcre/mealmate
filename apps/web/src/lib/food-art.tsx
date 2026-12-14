import type { ReactNode } from 'react';

/**
 * Ilustraciones de comida vistas desde arriba, en un lienzo de 200 × 200.
 * Cada alimento es una función que dibuja en (x, y); las recetas combinan varios.
 * Los detalles "al azar" (granos, manchas) salen de un generador con semilla,
 * así el mismo plato se ve siempre igual.
 */

export type Rnd = () => number;

export function rng(seed: string): Rnd {
  let h = 1779033703 ^ seed.length;
  for (let i = 0; i < seed.length; i++) {
    h = Math.imul(h ^ seed.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  let a = h >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Contorno orgánico (salsas, montones, claras de huevo). */
export function blob(cx: number, cy: number, r: number, rnd: Rnd, n = 10, jitter = 0.12, squash = 1): string {
  const pts = Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2;
    const rr = r * (1 + (rnd() * 2 - 1) * jitter);
    return [cx + Math.cos(a) * rr, cy + Math.sin(a) * rr * squash] as const;
  });
  const mid = (p: readonly [number, number], q: readonly [number, number]) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  const start = mid(pts[n - 1]!, pts[0]!);
  let d = `M${start[0]!.toFixed(1)} ${start[1]!.toFixed(1)}`;
  for (let i = 0; i < n; i++) {
    const p = pts[i]!;
    const m = mid(p, pts[(i + 1) % n]!);
    d += ` Q${p[0].toFixed(1)} ${p[1].toFixed(1)} ${m[0]!.toFixed(1)} ${m[1]!.toFixed(1)}`;
  }
  return `${d} Z`;
}

/** Punto al azar dentro de un círculo. */
function inside(cx: number, cy: number, r: number, rnd: Rnd, squash = 1): [number, number] {
  const a = rnd() * Math.PI * 2;
  const d = Math.sqrt(rnd()) * r;
  return [cx + Math.cos(a) * d, cy + Math.sin(a) * d * squash];
}

export interface Ctx {
  /** url(#…) de un degradado definido en el plato. */
  u: (name: string) => string;
  rnd: Rnd;
}

/** Degradados que usan los alimentos; se definen una vez por plato. */
export const GRADIENTS: [string, string, string, number?][] = [
  ['rice', '#FFFDF6', '#E9DEC4'],
  ['ricey', '#F9D77E', '#E3A93F'],
  ['lentil', '#94603A', '#5E3A20'],
  ['bean', '#6A2A22', '#3B1410'],
  ['plantain', '#F8B84A', '#C8601C'],
  ['chicken', '#EFB062', '#B15E25'],
  ['yolk', '#FFC928', '#F08A0B'],
  ['white', '#FFFFFF', '#EFE9DC'],
  ['tortilla', '#F4CE78', '#D69538'],
  ['crumb', '#F7E3B3', '#E7C47E'],
  ['crust', '#D6924A', '#A85F24'],
  ['sauce', '#DA5632', '#A8321A'],
  ['brown', '#B4502F', '#7E2C17'],
  ['broth', '#F7CF5E', '#DDA232'],
  ['brothb', '#A2683D', '#6E4122'],
  ['oat', '#F2E3C6', '#DCC49A'],
  ['oatd', '#E7D2AC', '#C8AC7E'],
  ['yuca', '#F6D683', '#DDA13E'],
  ['yucab', '#FFF9E8', '#EDE0BC'],
  ['potato', '#F7DC86', '#E1B24C'],
  ['espa', '#F8D25E', '#DE9C2E'],
  ['carima', '#EDB25A', '#B9651F'],
  ['leaf', '#9BD255', '#5E9F2A'],
  ['tomato', '#F0573C', '#C2301E'],
  ['pasta', '#F6D97A', '#E5B64A'],
  ['beef', '#9A3E24', '#5F1E10'],
  ['tuna', '#E7B99C', '#C98E6F'],
  ['chick', '#F0D59A', '#D4AE66'],
  ['cheese', '#FFFEF8', '#F1E9D2'],
];

const g = (key: string, children: ReactNode) => <g key={key}>{children}</g>;

// ---------- Granos y bases ----------

export function rice(c: Ctx, x: number, y: number, r: number, tint: 'white' | 'yellow' = 'white') {
  const grains = Array.from({ length: Math.round(r * 2.4) }, (_, i) => {
    const [gx, gy] = inside(x, y, r * 0.86, c.rnd);
    const rot = c.rnd() * 180;
    return (
      <ellipse
        key={i}
        cx={gx}
        cy={gy}
        rx={2.7}
        ry={1.15}
        transform={`rotate(${rot} ${gx} ${gy})`}
        fill={tint === 'white' ? '#FFFFFF' : '#FCE4A2'}
        stroke={tint === 'white' ? '#DCCFAF' : '#D9A748'}
        strokeWidth={0.45}
      />
    );
  });
  return g(`rice-${x}-${y}`, (
    <>
      <path d={blob(x + 2, y + 3, r, c.rnd, 11, 0.1)} fill="#000" opacity={0.08} />
      <path d={blob(x, y, r, c.rnd, 11, 0.1)} fill={c.u(tint === 'white' ? 'rice' : 'ricey')} />
      {grains}
    </>
  ));
}

export function lentils(c: Ctx, x: number, y: number, r: number) {
  const dots = Array.from({ length: Math.round(r * 2.2) }, (_, i) => {
    const [dx, dy] = inside(x, y, r * 0.82, c.rnd);
    const tone = ['#A9764A', '#6E4527', '#B98653'][i % 3];
    return <ellipse key={i} cx={dx} cy={dy} rx={1.9} ry={1.5} fill={tone} />;
  });
  const bits = Array.from({ length: 5 }, (_, i) => {
    const [bx, by] = inside(x, y, r * 0.7, c.rnd);
    return <rect key={i} x={bx} y={by} width={3.2} height={2.6} rx={0.8} fill="#D2502F" opacity={0.85} />;
  });
  return g(`lentils-${x}-${y}`, (
    <>
      <path d={blob(x, y, r, c.rnd, 10, 0.12)} fill={c.u('lentil')} />
      {dots}
      {bits}
      <ellipse cx={x - r * 0.3} cy={y - r * 0.35} rx={r * 0.35} ry={r * 0.14} fill="#FFFFFF" opacity={0.18} transform={`rotate(-25 ${x} ${y})`} />
    </>
  ));
}

export function beans(c: Ctx, x: number, y: number, r: number) {
  const items = Array.from({ length: Math.round(r * 1.1) }, (_, i) => {
    const [bx, by] = inside(x, y, r * 0.78, c.rnd);
    const rot = c.rnd() * 180;
    return (
      <g key={i} transform={`rotate(${rot} ${bx} ${by})`}>
        <ellipse cx={bx} cy={by} rx={3.6} ry={2.3} fill="#7A3027" />
        <ellipse cx={bx - 1} cy={by - 0.8} rx={1.4} ry={0.6} fill="#FFFFFF" opacity={0.35} />
      </g>
    );
  });
  return g(`beans-${x}-${y}`, (
    <>
      <path d={blob(x, y, r, c.rnd, 10, 0.12)} fill={c.u('bean')} />
      {items}
      <ellipse cx={x - r * 0.3} cy={y - r * 0.4} rx={r * 0.32} ry={r * 0.12} fill="#FFFFFF" opacity={0.16} transform={`rotate(-25 ${x} ${y})`} />
    </>
  ));
}

export function friedRice(c: Ctx, x: number, y: number, r: number) {
  const extras = Array.from({ length: Math.round(r * 0.9) }, (_, i) => {
    const [ex, ey] = inside(x, y, r * 0.8, c.rnd);
    if (i % 3 === 0) return <rect key={i} x={ex} y={ey} width={3.4} height={3.4} rx={0.8} fill="#F28C28" />;
    if (i % 3 === 1) return <circle key={i} cx={ex} cy={ey} r={2.1} fill="#7BC043" />;
    return <path key={i} d={blob(ex, ey, 3, c.rnd, 6, 0.3)} fill="#FFE27A" />;
  });
  return g(`frice-${x}-${y}`, (
    <>
      {rice(c, x, y, r, 'yellow')}
      {extras}
    </>
  ));
}

// ---------- Proteínas ----------

export function friedEgg(c: Ctx, x: number, y: number, s = 1) {
  return g(`egg-${x}-${y}`, (
    <>
      <path d={blob(x + 2, y + 3, 22 * s, c.rnd, 9, 0.2)} fill="#000" opacity={0.07} />
      <path d={blob(x, y, 22 * s, c.rnd, 9, 0.2)} fill={c.u('white')} stroke="#E9C88E" strokeWidth={1.2} strokeOpacity={0.7} />
      <circle cx={x + 2 * s} cy={y - 1 * s} r={8.6 * s} fill={c.u('yolk')} />
      <ellipse cx={x - 0.6 * s} cy={y - 4 * s} rx={3 * s} ry={1.7 * s} fill="#FFFFFF" opacity={0.6} transform={`rotate(-25 ${x} ${y})`} />
    </>
  ));
}

export function scrambled(c: Ctx, x: number, y: number, r: number) {
  const clumps = Array.from({ length: Math.round(r / 2.4) }, (_, i) => {
    const [cx, cy] = inside(x, y, r * 0.62, c.rnd);
    return <path key={i} d={blob(cx, cy, 6 + c.rnd() * 4, c.rnd, 7, 0.28)} fill={c.u('yolk')} opacity={0.9} />;
  });
  return g(`scr-${x}-${y}`, (
    <>
      <path d={blob(x, y, r, c.rnd, 10, 0.18)} fill="#FFDD66" />
      {clumps}
      {Array.from({ length: 8 }, (_, i) => {
        const [px, py] = inside(x, y, r * 0.7, c.rnd);
        return <circle key={`p${i}`} cx={px} cy={py} r={0.9} fill="#2F7A2F" />;
      })}
    </>
  ));
}

export function chicken(c: Ctx, x: number, y: number, s = 1, rot = 0) {
  return g(`chk-${x}-${y}`, (
    <g transform={`rotate(${rot} ${x} ${y})`}>
      <path d={blob(x + 2, y + 3, 21 * s, c.rnd, 9, 0.14, 0.78)} fill="#000" opacity={0.08} />
      <path d={blob(x, y, 21 * s, c.rnd, 9, 0.14, 0.78)} fill={c.u('chicken')} />
      {[-8, 0, 8].map((o) => (
        <path key={o} d={`M${x - 13 * s} ${y + o * s - 5} L${x + 13 * s} ${y + o * s + 5}`} stroke="#7A3712" strokeWidth={2.2 * s} strokeLinecap="round" opacity={0.45} />
      ))}
      <ellipse cx={x - 6 * s} cy={y - 7 * s} rx={8 * s} ry={3 * s} fill="#FFFFFF" opacity={0.28} transform={`rotate(-20 ${x} ${y})`} />
    </g>
  ));
}

export function stew(c: Ctx, x: number, y: number, r: number, kind: 'chicken' | 'beef' = 'chicken') {
  const pieces = Array.from({ length: kind === 'chicken' ? 4 : 0 }, (_, i) => {
    const [px, py] = inside(x, y, r * 0.55, c.rnd);
    return <path key={`c${i}`} d={blob(px, py, 9, c.rnd, 7, 0.22)} fill={c.u('chicken')} />;
  });
  const crumbs = Array.from({ length: kind === 'beef' ? Math.round(r * 1.3) : 0 }, (_, i) => {
    const [px, py] = inside(x, y, r * 0.8, c.rnd);
    return <path key={`b${i}`} d={blob(px, py, 2.4 + c.rnd() * 1.6, c.rnd, 6, 0.35)} fill={c.u('beef')} />;
  });
  const potatoes = Array.from({ length: 4 }, (_, i) => {
    const [px, py] = inside(x, y, r * 0.65, c.rnd);
    return <rect key={`p${i}`} x={px - 5} y={py - 5} width={10} height={9} rx={2.6} fill={c.u('potato')} transform={`rotate(${c.rnd() * 60} ${px} ${py})`} />;
  });
  const carrots = Array.from({ length: 4 }, (_, i) => {
    const [px, py] = inside(x, y, r * 0.75, c.rnd);
    return (
      <g key={`k${i}`}>
        <circle cx={px} cy={py} r={4.2} fill="#F28A24" />
        <circle cx={px} cy={py} r={2} fill="#F9B260" />
      </g>
    );
  });
  return g(`stew-${x}-${y}`, (
    <>
      <path d={blob(x, y, r, c.rnd, 11, 0.1)} fill={c.u(kind === 'beef' ? 'brown' : 'sauce')} />
      {crumbs}
      {pieces}
      {potatoes}
      {carrots}
      {cilantro(c, x + r * 0.35, y - r * 0.45, 0.8)}
    </>
  ));
}

export function tuna(c: Ctx, x: number, y: number, r: number) {
  return g(`tuna-${x}-${y}`, (
    <>
      {Array.from({ length: Math.round(r / 1.6) }, (_, i) => {
        const [px, py] = inside(x, y, r * 0.7, c.rnd);
        return <path key={i} d={blob(px, py, 4 + c.rnd() * 2.5, c.rnd, 6, 0.4)} fill={c.u('tuna')} />;
      })}
    </>
  ));
}

export function cheese(c: Ctx, x: number, y: number, rot = 0) {
  return g(`chs-${x}-${y}`, (
    <g transform={`rotate(${rot} ${x} ${y})`}>
      <rect x={x - 14} y={y - 9} width={28} height={18} rx={3} fill="#000" opacity={0.06} transform="translate(1.5 2)" />
      <rect x={x - 14} y={y - 9} width={28} height={18} rx={3} fill={c.u('cheese')} stroke="#E6DCBE" strokeWidth={0.8} />
    </g>
  ));
}

// ---------- Plátano, yuca, papa ----------

export function plantains(c: Ctx, x: number, y: number, n = 4, rot = 0) {
  const slice = (cx: number, cy: number, a: number, k: number) => {
    const d = `M${cx - 20} ${cy + 2} Q${cx - 14} ${cy - 8} ${cx} ${cy - 7} Q${cx + 16} ${cy - 6} ${cx + 21} ${cy - 1} Q${cx + 16} ${cy + 7} ${cx} ${cy + 7} Q${cx - 14} ${cy + 8} ${cx - 20} ${cy + 2} Z`;
    return (
      <g key={k} transform={`rotate(${a} ${cx} ${cy})`}>
        <path d={d} fill="#000" opacity={0.08} transform="translate(1.5 2.5)" />
        <path d={d} fill={c.u('plantain')} stroke="#9A440F" strokeWidth={2.2} strokeLinejoin="round" />
        {Array.from({ length: 4 }, (_, i) => (
          <ellipse key={i} cx={cx - 12 + i * 8 + c.rnd() * 3} cy={cy + (c.rnd() - 0.5) * 5} rx={2.4} ry={1.4} fill="#A9480F" opacity={0.45} />
        ))}
        <path d={`M${cx - 12} ${cy - 3} Q${cx} ${cy - 5.5} ${cx + 12} ${cy - 3}`} stroke="#FFE3A6" strokeWidth={1.3} fill="none" strokeLinecap="round" opacity={0.7} />
      </g>
    );
  };
  return g(`pl-${x}-${y}`, (
    <g transform={`rotate(${rot} ${x} ${y})`}>
      {Array.from({ length: n }, (_, i) => slice(x + (i - (n - 1) / 2) * 7, y + (i - (n - 1) / 2) * 7, -32 + i * 16, i))}
    </g>
  ));
}

export function yucaFries(c: Ctx, x: number, y: number, n = 5, rot = 0) {
  return g(`yf-${x}-${y}`, (
    <g transform={`rotate(${rot} ${x} ${y})`}>
      {Array.from({ length: n }, (_, i) => {
        const cx = x + (i - (n - 1) / 2) * 8;
        const cy = y + (c.rnd() - 0.5) * 8;
        return (
          <g key={i} transform={`rotate(${78 + (c.rnd() - 0.5) * 24} ${cx} ${cy})`}>
            <rect x={cx - 17} y={cy - 4.2} width={34} height={8.4} rx={4} fill={c.u('yuca')} stroke="#B9731F" strokeWidth={0.6} strokeOpacity={0.5} />
            <path d={`M${cx - 12} ${cy - 1.5} H${cx + 10}`} stroke="#FFF1C4" strokeWidth={1.2} strokeLinecap="round" opacity={0.7} />
          </g>
        );
      })}
    </g>
  ));
}

export function yucaBoiled(c: Ctx, x: number, y: number, n = 3, rot = 0) {
  return g(`yb-${x}-${y}`, (
    <g transform={`rotate(${rot} ${x} ${y})`}>
      {Array.from({ length: n }, (_, i) => {
        const cx = x + (i - (n - 1) / 2) * 17;
        const cy = y + (i % 2 ? 9 : -7);
        const a = 60 + c.rnd() * 40;
        return (
          <g key={i} transform={`rotate(${a} ${cx} ${cy})`}>
            <path d={blob(cx + 1.5, cy + 2.5, 17, c.rnd, 8, 0.12, 0.55)} fill="#000" opacity={0.07} />
            <path d={blob(cx, cy, 17, c.rnd, 8, 0.12, 0.55)} fill={c.u('yucab')} stroke="#DCCB96" strokeWidth={0.9} />
            <path d={`M${cx - 11} ${cy} Q${cx} ${cy - 1.5} ${cx + 11} ${cy}`} stroke="#D9C68E" strokeWidth={1.2} fill="none" strokeLinecap="round" />
          </g>
        );
      })}
    </g>
  ));
}

export function carimanolas(c: Ctx, x: number, y: number) {
  return g(`car-${x}-${y}`, (
    <>
      {[
        [x - 6, y - 20, -20],
        [x + 8, y + 2, -32],
        [x - 10, y + 22, -16],
      ].map(([cx, cy, rot], i) => (
        <g key={i} transform={`rotate(${rot} ${cx} ${cy})`}>
          <path d={`M${cx! - 26} ${cy! + 3} Q${cx! - 20} ${cy! - 13} ${cx} ${cy! - 13} Q${cx! + 20} ${cy! - 13} ${cx! + 26} ${cy! + 3} Q${cx! + 20} ${cy! + 15} ${cx} ${cy! + 14} Q${cx! - 20} ${cy! + 15} ${cx! - 26} ${cy! + 3} Z`} fill="#000" opacity={0.09} transform="translate(2 3)" />
          <path d={`M${cx! - 26} ${cy! + 3} Q${cx! - 20} ${cy! - 13} ${cx} ${cy! - 13} Q${cx! + 20} ${cy! - 13} ${cx! + 26} ${cy! + 3} Q${cx! + 20} ${cy! + 15} ${cx} ${cy! + 14} Q${cx! - 20} ${cy! + 15} ${cx! - 26} ${cy! + 3} Z`} fill={c.u('carima')} stroke="#9A4F16" strokeWidth={0.8} strokeOpacity={0.5} />
          {[-12, -4, 4, 12].map((o) => (
            <ellipse key={o} cx={cx! + o} cy={cy! + (c.rnd() - 0.5) * 10} rx={2.2} ry={1.3} fill="#F8CF7E" opacity={0.6} />
          ))}
          <ellipse cx={cx! - 6} cy={cy! - 6} rx={11} ry={2.6} fill="#FFFFFF" opacity={0.3} />
        </g>
      ))}
    </>
  ));
}

export function spanishOmelette(c: Ctx, x: number, y: number, r: number) {
  const flecks = Array.from({ length: 16 }, (_, i) => {
    const [px, py] = inside(x, y, r * 0.8, c.rnd);
    return <path key={i} d={blob(px, py, 2.4, c.rnd, 5, 0.4)} fill={i % 3 ? '#3F8F2F' : '#B9761F'} opacity={0.8} />;
  });
  const wedge = (a0: number, a1: number) => {
    const p = (a: number) => `${x + Math.cos(a) * r} ${y + Math.sin(a) * r}`;
    return `M${x} ${y} L${p(a0)} A${r} ${r} 0 ${a1 - a0 > Math.PI ? 1 : 0} 1 ${p(a1)} Z`;
  };
  return g(`esp-${x}-${y}`, (
    <>
      <circle cx={x + 2} cy={y + 3} r={r} fill="#000" opacity={0.08} />
      <path d={wedge(0.35, Math.PI * 2 - 0.25)} fill={c.u('espa')} />
      {flecks}
      <g transform={`translate(${Math.cos(0.05) * 7} ${Math.sin(0.05) * 7})`}>
        <path d={wedge(-0.2, 0.3)} fill="#F9E3A1" />
        <path d={`M${x + r * 0.3} ${y - 1} L${x + r * 0.95} ${y - 3}`} stroke="#F2CB66" strokeWidth={1.4} />
        <path d={`M${x + r * 0.35} ${y + 3} L${x + r * 0.95} ${y + 5}`} stroke="#F2CB66" strokeWidth={1.4} />
      </g>
    </>
  ));
}

// ---------- Panes y tortillas ----------

export function tortillaMaiz(c: Ctx, x: number, y: number, r: number) {
  const spots = Array.from({ length: 13 }, (_, i) => {
    const [px, py] = inside(x, y, r * 0.8, c.rnd);
    return <ellipse key={i} cx={px} cy={py} rx={0.9 + c.rnd() * 1.6} ry={0.7 + c.rnd()} fill="#A0561A" opacity={0.35 + c.rnd() * 0.3} />;
  });
  return g(`tor-${x}-${y}`, (
    <>
      <circle cx={x + 2} cy={y + 3} r={r} fill="#000" opacity={0.08} />
      <circle cx={x} cy={y} r={r} fill="#C9852E" />
      <circle cx={x} cy={y - 1} r={r - 2} fill={c.u('tortilla')} />
      <ellipse cx={x - r * 0.25} cy={y - r * 0.3} rx={r * 0.45} ry={r * 0.25} fill="#FBE3A2" opacity={0.45} transform={`rotate(-30 ${x} ${y})`} />
      {spots}
    </>
  ));
}

export function toast(c: Ctx, x: number, y: number, rot = 0) {
  const d = (k: number) =>
    `M${x - 16 * k} ${y + 15 * k} L${x - 16 * k} ${y - 6 * k} Q${x - 18 * k} ${y - 18 * k} ${x - 6 * k} ${y - 17 * k} Q${x} ${y - 21 * k} ${x + 6 * k} ${y - 17 * k} Q${x + 18 * k} ${y - 18 * k} ${x + 16 * k} ${y - 6 * k} L${x + 16 * k} ${y + 15 * k} Z`;
  return g(`toast-${x}-${y}`, (
    <g transform={`rotate(${rot} ${x} ${y})`}>
      <path d={d(1)} fill="#000" opacity={0.08} transform="translate(2 3)" />
      <path d={d(1)} fill={c.u('crust')} />
      <path d={d(0.8)} fill={c.u('crumb')} />
      {Array.from({ length: 6 }, (_, i) => {
        const [px, py] = inside(x, y, 9, c.rnd);
        return <ellipse key={i} cx={px} cy={py} rx={1.3} ry={0.8} fill="#D9A95C" />;
      })}
    </g>
  ));
}

export function sandwich(c: Ctx, x: number, y: number, filling: 'egg' | 'tuna') {
  void c;
  const fill = filling === 'egg' ? '#FFD23F' : '#D9A58A';
  const half = (k: number) => {
    const P1 = [x - 26, y - 26];
    const P2 = [x + 22, y - 26];
    const P3 = [x - 26, y + 22];
    const tri = `M${P1[0]} ${P1[1]} L${P2[0]} ${P2[1]} L${P3[0]} ${P3[1]} Z`;
    const inner = `M${P1[0]! + 5} ${P1[1]! + 5} L${P2[0]! - 7} ${P2[1]! + 5} L${P3[0]! + 5} ${P3[1]! - 7} Z`;
    const stripe = (d: number, color: string, w: number, wavy = false) => {
      const o = d / Math.SQRT2;
      const a = [P2[0]! + o, P2[1]! + o];
      const b = [P3[0]! + o, P3[1]! + o];
      if (!wavy) return <path d={`M${a[0]} ${a[1]} L${b[0]} ${b[1]}`} stroke={color} strokeWidth={w} strokeLinecap="round" />;
      let dd = `M${a[0]} ${a[1]}`;
      for (let t = 1; t <= 8; t++) {
        const px = a[0]! + ((b[0]! - a[0]!) * t) / 8;
        const py = a[1]! + ((b[1]! - a[1]!) * t) / 8;
        const off = t % 2 ? 2.2 : -1.2;
        dd += ` Q${px - ((b[0]! - a[0]!) / 16) + off} ${py - ((b[1]! - a[1]!) / 16) + off} ${px} ${py}`;
      }
      return <path d={dd} stroke={color} strokeWidth={w} fill="none" strokeLinecap="round" />;
    };
    return (
      <g key={k} transform={k ? `translate(9 7) rotate(180 ${x + 3} ${y + 3})` : 'translate(-4 -3)'}>
        <path d={tri} fill="#000" opacity={0.08} transform="translate(2 3)" />
        {stripe(7, '#7BC043', 4, true)}
        {stripe(4.5, '#E8432F', 3)}
        {stripe(2, fill, 3.4)}
        <path d={tri} fill={c.u('crust')} />
        <path d={inner} fill={c.u('crumb')} />
      </g>
    );
  };
  return g(`sw-${x}-${y}`, <>{[half(0), half(1)]}</>);
}

// ---------- Vegetales y guarniciones ----------

export function tomatoSlice(c: Ctx, x: number, y: number, r = 9) {
  return g(`ts-${x}-${y}`, (
    <>
      <circle cx={x} cy={y} r={r} fill={c.u('tomato')} />
      <circle cx={x} cy={y} r={r * 0.78} fill="#F47C5E" />
      {[0, 1, 2, 3].map((i) => {
        const a = (i / 4) * Math.PI * 2 + 0.4;
        return (
          <g key={i}>
            <ellipse cx={x + Math.cos(a) * r * 0.42} cy={y + Math.sin(a) * r * 0.42} rx={r * 0.24} ry={r * 0.16} fill="#E8432F" transform={`rotate(${(a * 180) / Math.PI} ${x + Math.cos(a) * r * 0.42} ${y + Math.sin(a) * r * 0.42})`} />
            <circle cx={x + Math.cos(a) * r * 0.42} cy={y + Math.sin(a) * r * 0.42} r={0.9} fill="#FFE59A" />
          </g>
        );
      })}
      <circle cx={x} cy={y} r={r * 0.16} fill="#F9A88E" />
    </>
  ));
}

export function cucumber(c: Ctx, x: number, y: number, r = 7.5) {
  void c;
  return g(`cu-${x}-${y}`, (
    <>
      <circle cx={x} cy={y} r={r} fill="#2F7D32" />
      <circle cx={x} cy={y} r={r * 0.82} fill="#DFF2C0" />
      <circle cx={x} cy={y} r={r * 0.4} fill="#C9E69A" />
      {[0, 1, 2].map((i) => (
        <ellipse key={i} cx={x + Math.cos(i * 2.1) * r * 0.25} cy={y + Math.sin(i * 2.1) * r * 0.25} rx={0.9} ry={1.6} fill="#F5FBE8" transform={`rotate(${i * 120} ${x} ${y})`} />
      ))}
    </>
  ));
}

export function lettuce(c: Ctx, x: number, y: number, r: number) {
  return g(`let-${x}-${y}`, (
    <>
      {[0, 1, 2].map((i) => {
        const a = (i / 3) * Math.PI * 2 + c.rnd();
        return <path key={i} d={blob(x + Math.cos(a) * r * 0.35, y + Math.sin(a) * r * 0.35, r * 0.7, c.rnd, 14, 0.12)} fill={c.u('leaf')} opacity={0.95} />;
      })}
      {[0, 1, 2].map((i) => (
        <path key={`v${i}`} d={`M${x} ${y} L${x + Math.cos(i * 2.1) * r * 0.8} ${y + Math.sin(i * 2.1) * r * 0.8}`} stroke="#D9F0B0" strokeWidth={1.1} opacity={0.8} />
      ))}
    </>
  ));
}

export function slaw(c: Ctx, x: number, y: number, r: number) {
  return g(`slaw-${x}-${y}`, (
    <>
      <path d={blob(x, y, r, c.rnd, 10, 0.12)} fill="#E7F4CF" />
      {Array.from({ length: Math.round(r * 1.6) }, (_, i) => {
        const [px, py] = inside(x, y, r * 0.8, c.rnd);
        const a = c.rnd() * Math.PI;
        return (
          <path
            key={i}
            d={`M${px} ${py} q${Math.cos(a) * 4} ${Math.sin(a) * 4} ${Math.cos(a) * 9} ${Math.sin(a) * 2}`}
            stroke={i % 5 === 0 ? '#F28A24' : i % 2 ? '#B7DB7A' : '#9CCB5B'}
            strokeWidth={1.6}
            fill="none"
            strokeLinecap="round"
          />
        );
      })}
    </>
  ));
}

export function chickpeas(c: Ctx, x: number, y: number, r: number) {
  return g(`chp-${x}-${y}`, (
    <>
      {Array.from({ length: Math.round(r * 0.8) }, (_, i) => {
        const [px, py] = inside(x, y, r, c.rnd);
        return (
          <g key={i}>
            <circle cx={px} cy={py} r={4.3} fill={c.u('chick')} stroke="#C09452" strokeWidth={0.5} />
            <path d={`M${px - 1.5} ${py - 3.4} Q${px + 1} ${py} ${px - 0.5} ${py + 3.6}`} stroke="#C09452" strokeWidth={0.7} fill="none" />
          </g>
        );
      })}
    </>
  ));
}

export function onionRings(c: Ctx, x: number, y: number, n = 3) {
  return g(`on-${x}-${y}`, (
    <>
      {Array.from({ length: n }, (_, i) => {
        const [px, py] = inside(x, y, 10, c.rnd);
        const a = c.rnd() * 360;
        return <path key={i} d={`M${px - 7} ${py} A7 7 0 0 1 ${px + 7} ${py}`} stroke="#B05A9A" strokeWidth={1.8} fill="none" strokeLinecap="round" transform={`rotate(${a} ${px} ${py})`} />;
      })}
    </>
  ));
}

export function lime(c: Ctx, x: number, y: number, rot = 0) {
  void c;
  return g(`lime-${x}-${y}`, (
    <g transform={`rotate(${rot} ${x} ${y})`}>
      <path d={`M${x - 11} ${y} A11 11 0 0 0 ${x + 11} ${y} Z`} fill="#4CAF2E" />
      <path d={`M${x - 9} ${y} A9 9 0 0 0 ${x + 9} ${y} Z`} fill="#D6F08A" />
      {[-55, -90, -125].map((a) => (
        <path key={a} d={`M${x} ${y} L${x + Math.cos((-a * Math.PI) / 180) * 8.5} ${y + Math.sin((-a * Math.PI) / 180) * 8.5}`} stroke="#B8DC5C" strokeWidth={0.9} />
      ))}
    </g>
  ));
}

export function cilantro(c: Ctx, x: number, y: number, s = 1) {
  return g(`cil-${x}-${y}`, (
    <>
      {[0, 1, 2].map((i) => {
        const a = c.rnd() * Math.PI * 2;
        const lx = x + Math.cos(a) * 4 * s;
        const ly = y + Math.sin(a) * 4 * s;
        return <path key={i} d={blob(lx, ly, 3.4 * s, c.rnd, 6, 0.35)} fill={i % 2 ? '#3E9B3A' : '#58B34A'} />;
      })}
    </>
  ));
}

export function pasta(c: Ctx, x: number, y: number, r: number) {
  const strands = Array.from({ length: 22 }, (_, i) => {
    const [ax, ay] = inside(x, y, r * 0.85, c.rnd);
    const [bx, by] = inside(x, y, r * 0.85, c.rnd);
    const [cx, cy] = inside(x, y, r, c.rnd);
    return <path key={i} d={`M${ax} ${ay} Q${cx} ${cy} ${bx} ${by}`} stroke={i % 2 ? '#F6D77A' : '#EBC25A'} strokeWidth={3} fill="none" strokeLinecap="round" />;
  });
  return g(`pasta-${x}-${y}`, (
    <>
      <path d={blob(x + 2, y + 3, r, c.rnd, 11, 0.08)} fill="#000" opacity={0.07} />
      <path d={blob(x, y, r, c.rnd, 11, 0.08)} fill={c.u('pasta')} />
      {strands}
      <path d={blob(x + 3, y - 2, r * 0.5, c.rnd, 9, 0.22)} fill={c.u('sauce')} />
      {Array.from({ length: 12 }, (_, i) => {
        const [px, py] = inside(x + 3, y - 2, r * 0.4, c.rnd);
        return <path key={`m${i}`} d={blob(px, py, 2.6, c.rnd, 6, 0.35)} fill={c.u('beef')} />;
      })}
      {cilantro(c, x - r * 0.1, y - r * 0.2, 0.7)}
    </>
  ));
}

// ---------- Tazones ----------

export function oatmeal(c: Ctx, x: number, y: number, r: number, dark = false) {
  return g(`oat-${x}-${y}`, (
    <>
      <circle cx={x} cy={y} r={r} fill={c.u(dark ? 'oatd' : 'oat')} />
      {Array.from({ length: 40 }, (_, i) => {
        const [px, py] = inside(x, y, r * 0.92, c.rnd);
        return <ellipse key={i} cx={px} cy={py} rx={2.4} ry={1.5} fill={dark ? '#CDB384' : '#E2CDA5'} transform={`rotate(${c.rnd() * 180} ${px} ${py})`} />;
      })}
      {[
        [-14, -10],
        [2, -16],
        [16, -4],
        [-4, 4],
        [12, 14],
      ].map(([dx, dy], i) => (
        <g key={`b${i}`}>
          <circle cx={x + dx! * (r / 50)} cy={y + dy! * (r / 50)} r={8} fill="#FFF3C2" stroke="#EFD77A" strokeWidth={1.2} />
          {[0, 1, 2].map((k) => (
            <circle key={k} cx={x + dx! * (r / 50) + Math.cos(k * 2.1) * 2.2} cy={y + dy! * (r / 50) + Math.sin(k * 2.1) * 2.2} r={0.7} fill="#B58A3A" />
          ))}
        </g>
      ))}
      {Array.from({ length: 24 }, (_, i) => {
        const [px, py] = inside(x - r * 0.2, y + r * 0.25, r * 0.35, c.rnd);
        return <circle key={`c${i}`} cx={px} cy={py} r={0.8} fill="#9A5A28" opacity={0.75} />;
      })}
    </>
  ));
}

export function soup(c: Ctx, x: number, y: number, r: number, kind: 'sancocho' | 'lentejas') {
  const broth = kind === 'sancocho' ? 'broth' : 'brothb';
  return g(`soup-${x}-${y}`, (
    <>
      <circle cx={x} cy={y} r={r} fill={c.u(broth)} />
      {kind === 'lentejas' &&
        Array.from({ length: 55 }, (_, i) => {
          const [px, py] = inside(x, y, r * 0.9, c.rnd);
          return <ellipse key={`l${i}`} cx={px} cy={py} rx={1.8} ry={1.4} fill={i % 2 ? '#7A4C2A' : '#B07A4A'} />;
        })}
      {kind === 'sancocho' &&
        [
          [-18, -12],
          [14, 16],
        ].map(([dx, dy], i) => (
          <g key={`corn${i}`}>
            <circle cx={x + dx!} cy={y + dy!} r={10} fill="#F2C531" />
            {Array.from({ length: 10 }, (_, k) => (
              <circle key={k} cx={x + dx! + Math.cos((k / 10) * Math.PI * 2) * 6.5} cy={y + dy! + Math.sin((k / 10) * Math.PI * 2) * 6.5} r={2} fill="#FFDD55" stroke="#D9A81E" strokeWidth={0.5} />
            ))}
            <circle cx={x + dx!} cy={y + dy!} r={3.2} fill="#F7E7A2" />
          </g>
        ))}
      {kind === 'sancocho' &&
        Array.from({ length: 3 }, (_, i) => {
          const [px, py] = inside(x, y, r * 0.6, c.rnd);
          return <path key={`ch${i}`} d={blob(px, py, 8, c.rnd, 7, 0.25)} fill={c.u('chicken')} />;
        })}
      {Array.from({ length: kind === 'sancocho' ? 4 : 5 }, (_, i) => {
        const [px, py] = inside(x, y, r * 0.65, c.rnd);
        return <rect key={`p${i}`} x={px - 6} y={py - 5} width={12} height={10} rx={3} fill={c.u(kind === 'sancocho' ? 'yucab' : 'potato')} transform={`rotate(${c.rnd() * 60} ${px} ${py})`} />;
      })}
      {kind === 'lentejas' &&
        Array.from({ length: 4 }, (_, i) => {
          const [px, py] = inside(x, y, r * 0.7, c.rnd);
          return (
            <g key={`k${i}`}>
              <circle cx={px} cy={py} r={4.4} fill="#F28A24" />
              <circle cx={px} cy={py} r={2} fill="#F9B260" />
            </g>
          );
        })}
      {Array.from({ length: 7 }, (_, i) => {
        const [px, py] = inside(x, y, r * 0.85, c.rnd);
        return <circle key={`o${i}`} cx={px} cy={py} r={1.6 + c.rnd() * 2} fill="none" stroke="#FFFFFF" strokeWidth={0.7} opacity={0.45} />;
      })}
      {cilantro(c, x + r * 0.15, y - r * 0.05, 1)}
      {cilantro(c, x - r * 0.45, y + r * 0.35, 0.8)}
    </>
  ));
}

export function stewedEggs(c: Ctx, x: number, y: number, r: number) {
  return g(`ran-${x}-${y}`, (
    <>
      <path d={blob(x, y, r, c.rnd, 11, 0.1)} fill={c.u('sauce')} />
      {scrambled(c, x - 4, y + 2, r * 0.62)}
      {Array.from({ length: 7 }, (_, i) => {
        const [px, py] = inside(x, y, r * 0.85, c.rnd);
        return <rect key={i} x={px} y={py} width={4} height={3} rx={1} fill={i % 2 ? '#E8432F' : '#4FA83A'} />;
      })}
      {onionRings(c, x + r * 0.3, y - r * 0.3, 3)}
    </>
  ));
}
