import { Link } from 'react-router';

export function LogoMark({ size = 34 }: { size?: number }) {
  return (
    <span
      aria-hidden="true"
      className="flex flex-none items-center justify-center"
      style={{
        width: size,
        height: size,
        borderRadius: Math.round(size * 0.26),
        background: 'linear-gradient(145deg, #5BE37D, #30D158 45%, #16B39A)',
      }}
    >
      <svg width={Math.round(size * 0.7)} height={Math.round(size * 0.7)} viewBox="0 0 40 40">
        <circle cx="20" cy="20" r="13" fill="#FFFFFF" />
        <path d="M14.5 24.5c0-6 4-9.5 11-9.5 0 6.5-4 9.5-11 9.5z" fill="#30D158" />
      </svg>
    </span>
  );
}

export function Logo({ to = '/', dark = false, size = 34 }: { to?: string; dark?: boolean; size?: number }) {
  return (
    <Link to={to} className={`flex items-center gap-2.5 no-underline ${dark ? 'text-fog' : 'text-ink'}`}>
      <LogoMark size={size} />
      <span className="text-[19px] font-bold tracking-[-0.03em]">MealMate</span>
    </Link>
  );
}
