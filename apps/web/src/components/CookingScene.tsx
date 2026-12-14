/**
 * Escena animada de la pantalla "Generando": una olla al fuego con vapor, una
 * cuchara que revuelve, un salero que condimenta e ingredientes que caen a la
 * olla. Todo en SVG y CSS; con "reducir movimiento" queda quieta.
 */
export function CookingScene({ cooking = true, size = 260 }: { cooking?: boolean; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 260 260"
      role="img"
      aria-label={cooking ? 'Cocinando tu menú' : 'Cocina en pausa'}
      className={`mm-cook ${cooking ? '' : 'mm-cook--paused'}`}
    >
      <style>{`
        .mm-cook * { transform-box: fill-box; }
        .mm-cook .flame { transform-origin: 50% 100%; animation: mm-flicker .5s ease-in-out infinite alternate; }
        .mm-cook .flame:nth-of-type(2) { animation-delay: .15s; }
        .mm-cook .flame:nth-of-type(3) { animation-delay: .3s; }
        .mm-cook .steam { opacity: 0; animation: mm-steam 2.4s ease-out infinite; }
        .mm-cook .steam:nth-of-type(2) { animation-delay: .8s; }
        .mm-cook .steam:nth-of-type(3) { animation-delay: 1.6s; }
        .mm-cook .spoon { transform-origin: 50% 90%; animation: mm-stir 1.6s ease-in-out infinite; }
        .mm-cook .shaker { transform-origin: 50% 0%; animation: mm-shake 1.2s ease-in-out infinite; }
        .mm-cook .grain { opacity: 0; animation: mm-sprinkle 1.2s ease-in infinite; }
        .mm-cook .grain:nth-of-type(2) { animation-delay: .2s; }
        .mm-cook .grain:nth-of-type(3) { animation-delay: .4s; }
        .mm-cook .grain:nth-of-type(4) { animation-delay: .6s; }
        .mm-cook .drop { animation: mm-drop 3s cubic-bezier(.5,0,.8,.6) infinite; opacity: 0; }
        .mm-cook .drop.d2 { animation-delay: 1s; }
        .mm-cook .drop.d3 { animation-delay: 2s; }
        .mm-cook .bubble { animation: mm-bubble 1.4s ease-in-out infinite; transform-origin: 50% 50%; }
        .mm-cook .bubble:nth-of-type(2) { animation-delay: .5s; }
        .mm-cook .bubble:nth-of-type(3) { animation-delay: .9s; }
        .mm-cook--paused *, .mm-cook--paused { animation-play-state: paused !important; }
        @keyframes mm-flicker { from { transform: scaleY(.85) scaleX(1.05); } to { transform: scaleY(1.15) scaleX(.92); } }
        @keyframes mm-steam { 0% { opacity: 0; transform: translateY(8px) scale(.8); } 30% { opacity: .7; } 100% { opacity: 0; transform: translateY(-46px) scale(1.25); } }
        @keyframes mm-stir { 0%,100% { transform: rotate(-14deg); } 50% { transform: rotate(14deg); } }
        @keyframes mm-shake { 0%,100% { transform: rotate(118deg); } 50% { transform: rotate(132deg); } }
        @keyframes mm-sprinkle { 0% { opacity: 0; transform: translate(0,0); } 15% { opacity: 1; } 100% { opacity: 0; transform: translate(-6px, 46px); } }
        @keyframes mm-drop { 0% { opacity: 0; transform: translateY(-40px) rotate(0); } 10% { opacity: 1; } 55% { opacity: 1; transform: translateY(58px) rotate(200deg); } 62%,100% { opacity: 0; transform: translateY(66px) rotate(220deg); } }
        @keyframes mm-bubble { 0%,100% { transform: scale(.6); opacity: .5; } 50% { transform: scale(1.1); opacity: 1; } }
        @media (prefers-reduced-motion: reduce) { .mm-cook * { animation: none !important; } .mm-cook .steam, .mm-cook .drop { opacity: .6; } }
      `}</style>

      {/* Hornilla y llamas */}
      <rect x="62" y="214" width="136" height="10" rx="5" fill="#13251C" />
      <g>
        <path className="flame" d="M96 214c-6-10 2-16 4-24 4 8 10 14 4 24z" fill="#E5A100" />
        <path className="flame" d="M126 214c-7-12 3-19 5-29 5 10 12 17 5 29z" fill="#D9481C" />
        <path className="flame" d="M156 214c-6-10 2-16 4-24 4 8 10 14 4 24z" fill="#E5A100" />
      </g>

      {/* Vapor */}
      <g fill="none" stroke="#9FB8A8" strokeWidth="6" strokeLinecap="round">
        <path className="steam" d="M104 104c-8-10 8-16 0-28" />
        <path className="steam" d="M130 100c-8-10 8-16 0-28" />
        <path className="steam" d="M156 104c-8-10 8-16 0-28" />
      </g>

      {/* Ingredientes que caen */}
      <g>
        <g className="drop">
          <circle cx="112" cy="70" r="9" fill="#FF8A3D" />
          <circle cx="112" cy="70" r="4" fill="#FFB27A" />
        </g>
        <g className="drop d2">
          <path d="M138 60c10-4 18 4 14 12-6 6-18 2-14-12z" fill="#30D158" />
        </g>
        <g className="drop d3">
          <circle cx="150" cy="66" r="7" fill="#FF375F" />
          <path d="M150 58v-4" stroke="#1A7F37" strokeWidth="3" strokeLinecap="round" />
        </g>
      </g>

      {/* Olla */}
      <path d="M58 132h144v50a32 32 0 0 1-32 32H90a32 32 0 0 1-32-32z" fill="#FFFFFF" stroke="#13251C" strokeWidth="3" />
      <path d="M60 134h140v12H60z" fill="#E3F1E8" />
      <rect x="46" y="124" width="168" height="14" rx="7" fill="#1F7A4D" />
      <rect x="34" y="146" width="26" height="10" rx="5" fill="#13251C" />
      <rect x="200" y="146" width="26" height="10" rx="5" fill="#13251C" />
      <ellipse cx="130" cy="131" rx="76" ry="7" fill="#C26A00" />
      <g fill="#FFB340">
        <circle className="bubble" cx="104" cy="130" r="4" />
        <circle className="bubble" cx="138" cy="131" r="5" />
        <circle className="bubble" cx="166" cy="129" r="3.5" />
      </g>
      <path d="M78 162h104" stroke="#E3F1E8" strokeWidth="5" strokeLinecap="round" />

      {/* Cuchara de madera */}
      <g className="spoon">
        <rect x="150" y="40" width="9" height="92" rx="4.5" fill="#AC8E68" />
        <ellipse cx="154.5" cy="128" rx="11" ry="7" fill="#8B6B45" />
      </g>

      {/* Salero que condimenta */}
      <g transform="translate(196 40)">
        <g className="shaker">
          <rect x="-12" y="0" width="24" height="36" rx="8" fill="#FFFFFF" stroke="#13251C" strokeWidth="2.5" />
          <rect x="-12" y="0" width="24" height="10" rx="5" fill="#13251C" />
          <circle cx="-4" cy="5" r="1.6" fill="#FFFFFF" />
          <circle cx="4" cy="5" r="1.6" fill="#FFFFFF" />
        </g>
      </g>
      <g fill="#62736A">
        <circle className="grain" cx="176" cy="52" r="2" />
        <circle className="grain" cx="180" cy="50" r="1.6" />
        <circle className="grain" cx="173" cy="55" r="1.8" />
        <circle className="grain" cx="178" cy="57" r="1.5" />
      </g>
    </svg>
  );
}
